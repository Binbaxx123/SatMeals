import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActiveSession,
  ApprovalStatus,
  DemoPaymentMethod,
  MealPackage,
  MealVoucher,
  PlatformSettings,
  SatsMealState,
  SponsorProfile,
  Sponsorship,
  StudentProfile,
  UserRole,
  VendorProfile,
  VoucherVerificationResult,
} from '../types/satsmeal';
import { calculateBtcAndSats, createInitialDemoState } from '../data/initialDemoData';

const STORAGE_KEY = 'satsmeal_demo_state_v2';
const SESSION_KEY = 'satsmeal_demo_session_v2';

export type AppView = 'entry' | 'auth' | 'landing' | 'portal';
export type PublicUserRole = 'sponsor' | 'student' | 'vendor';
export type AuthMode = 'login' | 'signup';

interface AuthIntent {
  role: PublicUserRole;
  mode: AuthMode;
}

interface CreateSponsorshipInput {
  sponsorId: string;
  mealCount: number;
  paymentMethod: DemoPaymentMethod;
  note: string;
  campusTarget?: string;
}

interface SatsMealContextValue {
  state: SatsMealState;
  view: AppView;
  session: ActiveSession;
  authIntent: AuthIntent;
  setView: (view: AppView) => void;
  loginAsRole: (role: UserRole, userId?: string) => void;
  switchSessionUser: (role: UserRole, userId: string) => void;
  openEntry: () => void;
  openLanding: () => void;
  openAuth: (role?: PublicUserRole, mode?: AuthMode) => void;
  openLogin: (preselectRole?: UserRole) => void;
  loginWithDemoCredentials: (
    role: PublicUserRole,
    identifier: string
  ) => { ok: true } | { ok: false; error: string };
  signupSponsor: (input: {
    name: string;
    organization: string;
    location: string;
    email: string;
  }) => SponsorProfile;
  signupStudent: (input: {
    fullName: string;
    university: string;
    department: string;
    matricNumber: string;
    email: string;
  }) => StudentProfile;
  signupVendor: (input: {
    businessName: string;
    ownerName: string;
    campusLocation: string;
    cuisineType: string;
    email: string;
  }) => VendorProfile;
  preselectedLoginRole: UserRole;
  // Computed aggregates
  totalMealsSponsored: number;
  totalMealsClaimed: number;
  totalMealsRedeemed: number;
  totalMealsRemaining: number;
  totalSponsorshipValueNgn: number;
  // Actions
  createSponsorship: (input: CreateSponsorshipInput) => Sponsorship;
  claimMealVoucher: (studentId: string) => { ok: true; voucher: MealVoucher } | { ok: false; error: string };
  verifyVoucher: (rawCode: string) => VoucherVerificationResult;
  redeemVoucher: (
    rawCode: string,
    vendorId: string
  ) => { ok: true; voucher: MealVoucher } | { ok: false; error: string };
  reviewStudentApplication: (studentId: string, status: ApprovalStatus) => void;
  reviewVendorApplication: (vendorId: string, status: ApprovalStatus) => void;
  addMealPackage: (pkg: Omit<MealPackage, 'id'>) => void;
  updateMealPackage: (id: string, updates: Partial<MealPackage>) => void;
  updatePlatformSettings: (updates: Partial<PlatformSettings>) => void;
  expireVoucherForDemo: (voucherId: string) => void;
  resetDemoData: () => void;
}

const SatsMealContext = createContext<SatsMealContextValue | null>(null);

function loadStateFromStorage(): SatsMealState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialDemoState();
    }
    const parsed = JSON.parse(raw) as SatsMealState;
    if (!parsed || !Array.isArray(parsed.sponsorships) || !Array.isArray(parsed.vouchers)) {
      return createInitialDemoState();
    }
    return normalizeExpiredVouchers(parsed);
  } catch {
    return createInitialDemoState();
  }
}

function normalizeExpiredVouchers(state: SatsMealState): SatsMealState {
  const nowMs = Date.now();
  let changed = false;
  const vouchers = state.vouchers.map((v) => {
    if (v.status === 'active' && new Date(v.expiresAt).getTime() <= nowMs) {
      changed = true;
      return { ...v, status: 'expired' as const };
    }
    return v;
  });
  return changed ? { ...state, vouchers } : state;
}

function loadSessionFromStorage(): { view: AppView; session: ActiveSession } {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return { view: 'entry', session: { role: 'sponsor', userId: 'sp-1' } };
    }
    const parsed = JSON.parse(raw) as { view?: string; session?: ActiveSession };
    const validViews: AppView[] = ['entry', 'auth', 'landing', 'portal'];
    const resolvedView: AppView =
      parsed.view && validViews.includes(parsed.view as AppView)
        ? (parsed.view as AppView)
        : 'entry';
    return {
      view: resolvedView,
      session: parsed.session ?? { role: 'sponsor', userId: 'sp-1' },
    };
  } catch {
    return { view: 'entry', session: { role: 'sponsor', userId: 'sp-1' } };
  }
}

function generateUniqueCode(existingCodes: Set<string>): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 25; attempt++) {
    let part1 = '';
    let part2 = '';
    for (let i = 0; i < 4; i++) {
      part1 += chars[Math.floor(Math.random() * chars.length)];
      part2 += chars[Math.floor(Math.random() * chars.length)];
    }
    const code = `SATS-${part1}-${part2}`;
    if (!existingCodes.has(code)) {
      return code;
    }
  }
  return `SATS-${Date.now().toString().slice(-4)}-DEMO`;
}

function generateUniqueSponsorshipRef(existingRefs: Set<string>): string {
  for (let attempt = 0; attempt < 25; attempt++) {
    const num = Math.floor(1200 + Math.random() * 8799);
    const ref = `SM-SP-2026-${num}`;
    if (!existingRefs.has(ref)) {
      return ref;
    }
  }
  return `SM-SP-2026-${Date.now().toString().slice(-4)}`;
}

export const SatsMealProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialSessionInfo = useMemo(() => loadSessionFromStorage(), []);
  const [state, setState] = useState<SatsMealState>(() => loadStateFromStorage());
  const [view, setView] = useState<AppView>(initialSessionInfo.view);
  const [session, setSession] = useState<ActiveSession>(initialSessionInfo.session);
  const [preselectedLoginRole, setPreselectedLoginRole] = useState<UserRole>('sponsor');
  const [authIntent, setAuthIntent] = useState<AuthIntent>({
    role: 'sponsor',
    mode: 'login',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ view, session }));
    } catch {
      // Ignore storage quota issues
    }
  }, [view, session]);

  // Periodically check active vouchers for natural expiry
  useEffect(() => {
    const interval = window.setInterval(() => {
      setState((prev) => normalizeExpiredVouchers(prev));
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const getDefaultUserIdForRole = (role: UserRole, currentState: SatsMealState): string => {
    if (role === 'sponsor') return currentState.sponsors[0]?.id ?? 'sp-1';
    if (role === 'student') {
      return (
        currentState.students.find((s) => s.status === 'approved')?.id ??
        currentState.students[0]?.id ??
        'st-1'
      );
    }
    if (role === 'vendor') {
      return (
        currentState.vendors.find((v) => v.status === 'approved')?.id ??
        currentState.vendors[0]?.id ??
        'vn-1'
      );
    }
    return 'admin-1';
  };

  const loginAsRole = (role: UserRole, userId?: string) => {
    const resolvedId = userId ?? getDefaultUserIdForRole(role, state);
    setSession({ role, userId: resolvedId });
    setView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchSessionUser = (role: UserRole, userId: string) => {
    setSession({ role, userId });
    setView('portal');
  };

  const openEntry = () => {
    setView('entry');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLanding = () => {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuth = (role: PublicUserRole = 'sponsor', mode: AuthMode = 'login') => {
    setAuthIntent({ role, mode });
    setPreselectedLoginRole(role);
    setView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLogin = (preselectRole: UserRole = 'sponsor') => {
    const publicRole: PublicUserRole =
      preselectRole === 'admin' ? 'sponsor' : preselectRole;
    openAuth(publicRole, 'login');
  };

  const loginWithDemoCredentials = (
    role: PublicUserRole,
    identifier: string
  ): { ok: true } | { ok: false; error: string } => {
    const clean = identifier.trim().toLowerCase();
    if (!clean) {
      return { ok: false, error: 'Please enter your demo email or username.' };
    }

    if (role === 'sponsor') {
      const matched =
        state.sponsors.find(
          (s) =>
            s.email.toLowerCase() === clean ||
            s.name.toLowerCase().includes(clean)
        ) ?? state.sponsors[0];
      loginAsRole('sponsor', matched.id);
      return { ok: true };
    }

    if (role === 'student') {
      const matched =
        state.students.find(
          (s) =>
            s.email.toLowerCase() === clean ||
            s.fullName.toLowerCase().includes(clean) ||
            s.matricNumber.toLowerCase() === clean
        ) ?? state.students.find((s) => s.status === 'approved') ?? state.students[0];
      loginAsRole('student', matched.id);
      return { ok: true };
    }

    const matched =
      state.vendors.find(
        (v) =>
          v.email.toLowerCase() === clean ||
          v.businessName.toLowerCase().includes(clean) ||
          v.ownerName.toLowerCase().includes(clean)
      ) ?? state.vendors.find((v) => v.status === 'approved') ?? state.vendors[0];
    loginAsRole('vendor', matched.id);
    return { ok: true };
  };

  const signupSponsor = (input: {
    name: string;
    organization: string;
    location: string;
    email: string;
  }): SponsorProfile => {
    const nowIso = new Date().toISOString();
    const tones: SponsorProfile['avatarTone'][] = ['peach', 'sage', 'butter', 'sky'];
    const newSponsor: SponsorProfile = {
      id: `sp-${Date.now()}`,
      name: input.name.trim(),
      organization: input.organization.trim() || 'Independent Sponsor',
      location: input.location.trim() || 'Global',
      email: input.email.trim(),
      avatarTone: tones[state.sponsors.length % tones.length],
      joinedAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      sponsors: [newSponsor, ...prev.sponsors],
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'approval',
          title: `New sponsor joined: ${newSponsor.name}`,
          detail: `${newSponsor.organization} (${newSponsor.location}) created a demo sponsor account.`,
          timestamp: nowIso,
          actorRole: 'sponsor',
        },
        ...prev.activities,
      ],
    }));

    setSession({ role: 'sponsor', userId: newSponsor.id });
    setView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return newSponsor;
  };

  const signupStudent = (input: {
    fullName: string;
    university: string;
    department: string;
    matricNumber: string;
    email: string;
  }): StudentProfile => {
    const nowIso = new Date().toISOString();
    const aliasNum = Math.floor(500 + Math.random() * 499);
    const tones: StudentProfile['avatarTone'][] = ['sage', 'sky', 'peach', 'butter'];
    const newStudent: StudentProfile = {
      id: `st-${Date.now()}`,
      fullName: input.fullName.trim(),
      anonymousAlias: `Scholar #ABU-${aliasNum}`,
      email: input.email.trim(),
      university: input.university.trim() || 'Ahmadu Bello University Zaria (ABU)',
      department: input.department.trim() || 'Undergraduate Studies',
      matricNumber: input.matricNumber.trim() || `240${aliasNum}01`,
      status: 'pending',
      appliedAt: nowIso,
      avatarTone: tones[state.students.length % tones.length],
    };

    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'approval',
          title: `New student application: ${newStudent.fullName}`,
          detail: `${newStudent.anonymousAlias} (${newStudent.department}) registered and awaits Admin approval.`,
          timestamp: nowIso,
          actorRole: 'student',
        },
        ...prev.activities,
      ],
    }));

    setSession({ role: 'student', userId: newStudent.id });
    setView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return newStudent;
  };

  const signupVendor = (input: {
    businessName: string;
    ownerName: string;
    campusLocation: string;
    cuisineType: string;
    email: string;
  }): VendorProfile => {
    const nowIso = new Date().toISOString();
    const tones: VendorProfile['avatarTone'][] = ['butter', 'peach', 'sage', 'sky'];
    const newVendor: VendorProfile = {
      id: `vn-${Date.now()}`,
      businessName: input.businessName.trim(),
      ownerName: input.ownerName.trim() || input.businessName.trim(),
      campusLocation: input.campusLocation.trim() || 'Main Campus Food Court',
      cuisineType: input.cuisineType.trim() || 'Hot Campus Meals',
      email: input.email.trim(),
      status: 'pending',
      appliedAt: nowIso,
      avatarTone: tones[state.vendors.length % tones.length],
    };

    setState((prev) => ({
      ...prev,
      vendors: [newVendor, ...prev.vendors],
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'approval',
          title: `New vendor application: ${newVendor.businessName}`,
          detail: `${newVendor.campusLocation} registered and awaits Admin approval.`,
          timestamp: nowIso,
          actorRole: 'vendor',
        },
        ...prev.activities,
      ],
    }));

    setSession({ role: 'vendor', userId: newVendor.id });
    setView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return newVendor;
  };

  const totals = useMemo(() => {
    const totalMealsSponsored = state.sponsorships.reduce((sum, s) => sum + s.mealCount, 0);
    const totalMealsClaimed = state.sponsorships.reduce((sum, s) => sum + s.mealsClaimed, 0);
    const totalMealsRedeemed = state.sponsorships.reduce((sum, s) => sum + s.mealsRedeemed, 0);
    const totalMealsRemaining = Math.max(0, totalMealsSponsored - totalMealsClaimed);
    const totalSponsorshipValueNgn = state.sponsorships.reduce((sum, s) => sum + s.amountNgn, 0);
    return {
      totalMealsSponsored,
      totalMealsClaimed,
      totalMealsRedeemed,
      totalMealsRemaining,
      totalSponsorshipValueNgn,
    };
  }, [state.sponsorships]);

  const createSponsorship = (input: CreateSponsorshipInput): Sponsorship => {
    const sponsor = state.sponsors.find((s) => s.id === input.sponsorId) ?? state.sponsors[0];
    const mealCount = Math.max(1, Math.floor(input.mealCount));
    const unitPriceNgn = state.settings.mealUnitPriceNgn;
    const amountNgn = mealCount * unitPriceNgn;
    const { btcEquivalent, satsEquivalent } = calculateBtcAndSats(
      amountNgn,
      state.settings.btcNgnRate
    );

    const existingRefs = new Set(state.sponsorships.map((s) => s.reference));
    const reference = generateUniqueSponsorshipRef(existingRefs);
    const id = `spon-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const nowIso = new Date().toISOString();

    const newSponsorship: Sponsorship = {
      id,
      reference,
      sponsorId: sponsor.id,
      sponsorDisplayName: sponsor.name,
      mealCount,
      mealsClaimed: 0,
      mealsRedeemed: 0,
      unitPriceNgn,
      amountNgn,
      btcEquivalent,
      satsEquivalent,
      paymentMethod: input.paymentMethod,
      paymentStatus: 'completed',
      demoInvoiceCode: `DEMO-LN-INVOICE-${reference}-${sponsor.id.toUpperCase()}`,
      note: input.note.trim() || 'Campus meal pool contribution',
      campusTarget: input.campusTarget ?? state.settings.campusName,
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      sponsorships: [newSponsorship, ...prev.sponsorships],
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'sponsorship',
          title: `Sponsored ${mealCount} ${mealCount === 1 ? 'meal' : 'meals'} (${reference})`,
          detail: `${sponsor.name} completed a demo ${input.paymentMethod} contribution of ₦${amountNgn.toLocaleString()}.`,
          timestamp: nowIso,
          actorRole: 'sponsor',
          amountNgn,
        },
        ...prev.activities,
      ],
    }));

    return newSponsorship;
  };

  const claimMealVoucher = (
    studentId: string
  ): { ok: true; voucher: MealVoucher } | { ok: false; error: string } => {
    const normalizedState = normalizeExpiredVouchers(state);
    const student = normalizedState.students.find((s) => s.id === studentId);
    if (!student) {
      return { ok: false, error: 'Student account was not found.' };
    }
    if (student.status !== 'approved') {
      return {
        ok: false,
        error:
          student.status === 'pending'
            ? 'Your student application is still pending administrator approval.'
            : 'Your student account is not currently eligible to claim meals.',
      };
    }

    const activeVoucher = normalizedState.vouchers.find(
      (v) => v.studentId === studentId && v.status === 'active'
    );
    if (activeVoucher) {
      return {
        ok: false,
        error: `You already have an active voucher (${activeVoucher.code}). Redeem or let it expire before claiming another meal.`,
      };
    }

    // Allocate from oldest sponsorship with unclaimed meals (FIFO)
    const eligibleSponsorships = [...normalizedState.sponsorships]
      .filter((s) => s.mealsClaimed < s.mealCount)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const targetSponsorship = eligibleSponsorships[0];
    if (!targetSponsorship) {
      return {
        ok: false,
        error: 'No sponsored meals are currently available in the pool. Check back soon or sponsor a meal in the Sponsor portal.',
      };
    }

    const existingCodes = new Set(normalizedState.vouchers.map((v) => v.code));
    const code = generateUniqueCode(existingCodes);
    const nowMs = Date.now();
    const claimedAt = new Date(nowMs).toISOString();
    const expiresAt = new Date(
      nowMs + normalizedState.settings.voucherExpiryHours * 60 * 60 * 1000
    ).toISOString();

    const newVoucher: MealVoucher = {
      id: `vch-${nowMs}-${Math.floor(Math.random() * 1000)}`,
      code,
      sponsorshipId: targetSponsorship.id,
      sponsorshipRef: targetSponsorship.reference,
      studentId: student.id,
      studentAlias: student.anonymousAlias,
      status: 'active',
      mealLabel: '1 Standard Campus Meal',
      valueNgn: targetSponsorship.unitPriceNgn,
      claimedAt,
      expiresAt,
    };

    setState((prev) => {
      const fresh = normalizeExpiredVouchers(prev);
      return {
        ...fresh,
        sponsorships: fresh.sponsorships.map((s) =>
          s.id === targetSponsorship.id ? { ...s, mealsClaimed: s.mealsClaimed + 1 } : s
        ),
        vouchers: [newVoucher, ...fresh.vouchers],
        activities: [
          {
            id: `act-${nowMs}`,
            type: 'claim',
            title: `Meal voucher claimed (${code})`,
            detail: `${student.anonymousAlias} generated a 1-meal QR voucher from pool ${targetSponsorship.reference}.`,
            timestamp: claimedAt,
            actorRole: 'student',
          },
          ...fresh.activities,
        ],
      };
    });

    return { ok: true, voucher: newVoucher };
  };

  const verifyVoucher = (rawCode: string): VoucherVerificationResult => {
    const cleanCode = rawCode.trim().toUpperCase();
    if (!cleanCode) {
      return { outcome: 'not_found', message: 'Enter or scan a voucher code to verify.' };
    }

    const normalized = normalizeExpiredVouchers(state);
    const voucher = normalized.vouchers.find((v) => v.code.toUpperCase() === cleanCode);
    if (!voucher) {
      return {
        outcome: 'not_found',
        message: `No meal voucher found matching "${cleanCode}".`,
      };
    }

    if (voucher.status === 'redeemed') {
      return {
        outcome: 'already_redeemed',
        voucher,
        message: `This voucher was already redeemed at ${voucher.redeemedByVendorName ?? 'a campus vendor'}. Duplicate redemption is blocked.`,
      };
    }

    if (voucher.status === 'expired' || new Date(voucher.expiresAt).getTime() <= Date.now()) {
      return {
        outcome: 'expired',
        voucher: { ...voucher, status: 'expired' },
        message: 'This meal voucher has expired and can no longer be redeemed.',
      };
    }

    return {
      outcome: 'valid',
      voucher,
      message: `Valid voucher verified for 1 campus meal (₦${voucher.valueNgn.toLocaleString()}). Ready to redeem.`,
    };
  };

  const redeemVoucher = (
    rawCode: string,
    vendorId: string
  ): { ok: true; voucher: MealVoucher } | { ok: false; error: string } => {
    const vendor = state.vendors.find((v) => v.id === vendorId);
    if (!vendor || vendor.status !== 'approved') {
      return { ok: false, error: 'Only approved campus food vendors can redeem vouchers.' };
    }

    const check = verifyVoucher(rawCode);
    if (check.outcome !== 'valid') {
      return { ok: false, error: check.message };
    }

    const nowIso = new Date().toISOString();
    const updatedVoucher: MealVoucher = {
      ...check.voucher,
      status: 'redeemed',
      redeemedAt: nowIso,
      redeemedByVendorId: vendor.id,
      redeemedByVendorName: vendor.businessName,
    };

    setState((prev) => {
      const fresh = normalizeExpiredVouchers(prev);
      const liveVoucher = fresh.vouchers.find((v) => v.id === check.voucher.id);
      if (!liveVoucher || liveVoucher.status !== 'active') {
        return fresh;
      }

      return {
        ...fresh,
        vouchers: fresh.vouchers.map((v) => (v.id === updatedVoucher.id ? updatedVoucher : v)),
        sponsorships: fresh.sponsorships.map((s) =>
          s.id === updatedVoucher.sponsorshipId
            ? { ...s, mealsRedeemed: s.mealsRedeemed + 1 }
            : s
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            type: 'redemption',
            title: `Meal redeemed at ${vendor.businessName}`,
            detail: `Voucher ${updatedVoucher.code} (${updatedVoucher.studentAlias}) fulfilled for ₦${updatedVoucher.valueNgn.toLocaleString()}.`,
            timestamp: nowIso,
            actorRole: 'vendor',
            amountNgn: updatedVoucher.valueNgn,
          },
          ...fresh.activities,
        ],
      };
    });

    return { ok: true, voucher: updatedVoucher };
  };

  const reviewStudentApplication = (studentId: string, status: ApprovalStatus) => {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, status } : s)),
      activities: [
        {
          id: `act-${Date.now()}`,
          type: status === 'approved' ? 'approval' : 'rejection',
          title: `Student ${status}: ${student.fullName}`,
          detail: `Administrator marked ${student.anonymousAlias} (${student.department}) as ${status}.`,
          timestamp: nowIso,
          actorRole: 'admin',
        },
        ...prev.activities,
      ],
    }));
  };

  const reviewVendorApplication = (vendorId: string, status: ApprovalStatus) => {
    const vendor = state.vendors.find((v) => v.id === vendorId);
    if (!vendor) return;
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      vendors: prev.vendors.map((v) => (v.id === vendorId ? { ...v, status } : v)),
      activities: [
        {
          id: `act-${Date.now()}`,
          type: status === 'approved' ? 'approval' : 'rejection',
          title: `Vendor ${status}: ${vendor.businessName}`,
          detail: `Administrator marked ${vendor.businessName} (${vendor.campusLocation}) as ${status}.`,
          timestamp: nowIso,
          actorRole: 'admin',
        },
        ...prev.activities,
      ],
    }));
  };

  const addMealPackage = (pkg: Omit<MealPackage, 'id'>) => {
    const newPkg: MealPackage = {
      ...pkg,
      id: `pkg-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      mealPackages: [...prev.mealPackages, newPkg],
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'settings',
          title: `Added meal package: ${pkg.label}`,
          detail: `${pkg.mealCount} meals package added to Sponsor Portal.`,
          timestamp: new Date().toISOString(),
          actorRole: 'admin',
        },
        ...prev.activities,
      ],
    }));
  };

  const updateMealPackage = (id: string, updates: Partial<MealPackage>) => {
    setState((prev) => ({
      ...prev,
      mealPackages: prev.mealPackages.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  };

  const updatePlatformSettings = (updates: Partial<PlatformSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'settings',
          title: 'Updated platform parameters',
          detail: 'Administrator saved updated campus meal pricing or voucher expiry settings.',
          timestamp: new Date().toISOString(),
          actorRole: 'admin',
        },
        ...prev.activities,
      ],
    }));
  };

  const expireVoucherForDemo = (voucherId: string) => {
    setState((prev) => ({
      ...prev,
      vouchers: prev.vouchers.map((v) =>
        v.id === voucherId && v.status === 'active'
          ? { ...v, status: 'expired', expiresAt: new Date(Date.now() - 60_000).toISOString() }
          : v
      ),
    }));
  };

  const resetDemoData = () => {
    const fresh = createInitialDemoState();
    setState(fresh);
    setSession({ role: session.role, userId: getDefaultUserIdForRole(session.role, fresh) });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
  };

  return (
    <SatsMealContext.Provider
      value={{
        state,
        view,
        session,
        authIntent,
        setView,
        loginAsRole,
        switchSessionUser,
        openEntry,
        openLanding,
        openAuth,
        openLogin,
        loginWithDemoCredentials,
        signupSponsor,
        signupStudent,
        signupVendor,
        preselectedLoginRole,
        ...totals,
        createSponsorship,
        claimMealVoucher,
        verifyVoucher,
        redeemVoucher,
        reviewStudentApplication,
        reviewVendorApplication,
        addMealPackage,
        updateMealPackage,
        updatePlatformSettings,
        expireVoucherForDemo,
        resetDemoData,
      }}
    >
      {children}
    </SatsMealContext.Provider>
  );
};

export function useSatsMeal() {
  const ctx = useContext(SatsMealContext);
  if (!ctx) {
    throw new Error('useSatsMeal must be used inside SatsMealProvider');
  }
  return ctx;
}
