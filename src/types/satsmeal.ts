export type UserRole = 'sponsor' | 'student' | 'vendor' | 'admin';

export type ApprovalStatus = 'approved' | 'pending' | 'rejected';

export type VoucherStatus = 'active' | 'redeemed' | 'expired';

export type DemoPaymentMethod =
  | 'Simulated Lightning Invoice'
  | 'Demo Bitcoin On-Chain'
  | 'Demo NGN-to-Sats Bridge';

export interface SponsorProfile {
  id: string;
  name: string;
  organization: string;
  location: string;
  email: string;
  avatarTone: 'peach' | 'sage' | 'butter' | 'sky';
  joinedAt: string;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  anonymousAlias: string;
  email: string;
  university: string;
  department: string;
  matricNumber: string;
  status: ApprovalStatus;
  appliedAt: string;
  avatarTone: 'peach' | 'sage' | 'butter' | 'sky';
}

export interface VendorProfile {
  id: string;
  businessName: string;
  ownerName: string;
  campusLocation: string;
  cuisineType: string;
  email: string;
  status: ApprovalStatus;
  appliedAt: string;
  avatarTone: 'peach' | 'sage' | 'butter' | 'sky';
}

export interface MealPackage {
  id: string;
  label: string;
  mealCount: number;
  description: string;
  active: boolean;
  featured?: boolean;
}

export interface Sponsorship {
  id: string;
  reference: string;
  sponsorId: string;
  sponsorDisplayName: string;
  mealCount: number;
  mealsClaimed: number;
  mealsRedeemed: number;
  unitPriceNgn: number;
  amountNgn: number;
  btcEquivalent: number;
  satsEquivalent: number;
  paymentMethod: DemoPaymentMethod;
  paymentStatus: 'completed';
  demoInvoiceCode: string;
  note: string;
  campusTarget: string;
  createdAt: string;
}

export interface MealVoucher {
  id: string;
  code: string;
  sponsorshipId: string;
  sponsorshipRef: string;
  studentId: string;
  studentAlias: string;
  status: VoucherStatus;
  mealLabel: string;
  valueNgn: number;
  claimedAt: string;
  expiresAt: string;
  redeemedAt?: string;
  redeemedByVendorId?: string;
  redeemedByVendorName?: string;
}

export interface ActivityEvent {
  id: string;
  type: 'sponsorship' | 'claim' | 'redemption' | 'approval' | 'rejection' | 'settings';
  title: string;
  detail: string;
  timestamp: string;
  actorRole: UserRole;
  amountNgn?: number;
}

export interface PlatformSettings {
  campusName: string;
  mealUnitPriceNgn: number;
  btcNgnRate: number;
  voucherExpiryHours: number;
  allowPublicImpactView: boolean;
}

export interface SatsMealState {
  sponsors: SponsorProfile[];
  students: StudentProfile[];
  vendors: VendorProfile[];
  mealPackages: MealPackage[];
  sponsorships: Sponsorship[];
  vouchers: MealVoucher[];
  activities: ActivityEvent[];
  settings: PlatformSettings;
}

export interface ActiveSession {
  role: UserRole;
  userId: string;
}

export type VoucherVerificationResult =
  | {
      outcome: 'valid';
      voucher: MealVoucher;
      message: string;
    }
  | {
      outcome: 'already_redeemed';
      voucher: MealVoucher;
      message: string;
    }
  | {
      outcome: 'expired';
      voucher: MealVoucher;
      message: string;
    }
  | {
      outcome: 'not_found';
      message: string;
    };
