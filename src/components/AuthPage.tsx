import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Heart,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Store,
  User,
  Utensils,
  Zap,
} from 'lucide-react';
import { AuthMode, PublicUserRole, useSatsMeal } from '../context/SatsMealContext';
import {
  ClayBotanicalLeft,
  ClayBowlRight,
  ClayPeekingAuthCharacter,
  SatsMealLogoMark,
} from './ClayIllustrations';

const ROLE_LABELS: Record<PublicUserRole, { label: string; icon: React.FC<{ className?: string }> }> = {
  sponsor: { label: 'Sponsor', icon: HeartHandshake },
  student: { label: 'Student', icon: GraduationCap },
  vendor: { label: 'Vendor', icon: Store },
};

export const AuthPage: React.FC = () => {
  const {
    state,
    authIntent,
    openEntry,
    openLanding,
    loginAsRole,
    loginWithDemoCredentials,
    signupSponsor,
    signupStudent,
    signupVendor,
  } = useSatsMeal();

  const [role, setRole] = useState<PublicUserRole>(authIntent.role);
  const [mode, setMode] = useState<AuthMode>(authIntent.mode);

  // Shared Login / Auth fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotHint, setForgotHint] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Signup-specific fields
  const [fullName, setFullName] = useState('');
  const [secondaryField, setSecondaryField] = useState(''); // Organization (Sponsor) / University & Dept (Student) / Campus Location (Vendor)
  const [tertiaryField, setTertiaryField] = useState(''); // Location (Sponsor) / Matric No (Student) / Cuisine Type (Vendor)
  const [ownerName, setOwnerName] = useState('');

  useEffect(() => {
    setRole(authIntent.role);
    setMode(authIntent.mode);
    setErrorMsg('');
    setForgotHint(false);
  }, [authIntent.role, authIntent.mode]);

  const handleRoleSwitch = (nextRole: PublicUserRole) => {
    setRole(nextRole);
    setErrorMsg('');
    setForgotHint(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'login') {
      if (!identifier.trim()) {
        setErrorMsg('Please enter your demo email or username.');
        return;
      }
      if (!password.trim()) {
        setErrorMsg('Please enter any demo password to continue.');
        return;
      }
      const res = loginWithDemoCredentials(role, identifier);
      if (!res.ok) {
        setErrorMsg(res.error);
      }
      return;
    }

    // Sign Up validation
    if (!fullName.trim()) {
      setErrorMsg(
        role === 'vendor'
          ? 'Please enter your food stall or business name.'
          : 'Please enter your full name.'
      );
      return;
    }
    if (!identifier.trim() || !identifier.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setErrorMsg('Please enter a demo password of at least 4 characters.');
      return;
    }

    if (role === 'sponsor') {
      signupSponsor({
        name: fullName,
        organization: secondaryField || 'Independent Sponsor',
        location: tertiaryField || 'Global',
        email: identifier,
      });
    } else if (role === 'student') {
      signupStudent({
        fullName,
        university: 'Ahmadu Bello University Zaria (ABU)',
        department: secondaryField || 'Undergraduate Studies',
        matricNumber: tertiaryField || `U24AB${Math.floor(1000 + Math.random() * 8999)}`,
        email: identifier,
      });
    } else {
      signupVendor({
        businessName: fullName,
        ownerName: ownerName || fullName,
        campusLocation: secondaryField || 'Samaru Main Campus Food Court',
        cuisineType: tertiaryField || 'Hot Campus Meals',
        email: identifier,
      });
    }
  };

  const [providerNotice, setProviderNotice] = useState<string>('');

  const handleSocialDemoAuth = (provider: 'Google' | 'Apple' | 'iPayBTC') => {
    setErrorMsg('');
    setProviderNotice(`Simulated ${provider} demo sign-in for ${ROLE_LABELS[role].label}...`);
    window.setTimeout(() => {
      setProviderNotice('');
      loginAsRole(role);
    }, 450);
  };

  const quickDemoAccounts = (() => {
    if (role === 'sponsor') {
      return state.sponsors.slice(0, 3).map((s) => ({
        id: s.id,
        label: s.name.split(' ')[0],
        sub: s.organization,
      }));
    }
    if (role === 'student') {
      return state.students.slice(0, 3).map((s) => ({
        id: s.id,
        label: s.fullName.split(' ')[0],
        sub: s.status === 'approved' ? 'Approved' : 'Pending',
      }));
    }
    return state.vendors.slice(0, 3).map((v) => ({
      id: v.id,
      label: v.businessName.split(' ')[0],
      sub: v.status === 'approved' ? 'Approved' : 'Pending',
    }));
  })();

  return (
    <div className="min-h-screen bg-[#f5f6f3] text-[#2a332b] relative overflow-x-hidden flex flex-col justify-between py-6 px-4 sm:px-6">
      {/* Top minimal navigation */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 relative z-20">
        <button
          type="button"
          onClick={openEntry}
          className="clay-btn-secondary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Change Role</span>
        </button>

        <button
          type="button"
          onClick={openLanding}
          className="text-xs font-semibold text-[#5E7460] hover:text-[#2a332b] hover:underline underline-offset-4 cursor-pointer"
        >
          Public Overview
        </button>
      </div>

      {/* Main Auth Stage inspired directly by uploaded reference image */}
      <div className="max-w-5xl w-full mx-auto my-6 relative flex items-end justify-center">
        {/* Left Potted Sage Plant */}
        <div className="hidden md:block absolute left-4 lg:left-10 bottom-14 pointer-events-none">
          <ClayBotanicalLeft />
        </div>

        {/* Right Meal Bowl & Sats Coin */}
        <div className="hidden md:block absolute right-4 lg:right-10 bottom-14 pointer-events-none">
          <ClayBowlRight />
        </div>

        {/* Central Tall Claymorphic Card */}
        <div className="w-full max-w-[440px] relative z-10">
          <div className="rounded-[40px] bg-[#fcfcfa] border border-[#2a332b]/7 shadow-[0_24px_60px_-18px_rgba(42,51,43,0.14),inset_0_2px_0_rgba(255,255,255,0.95)] pt-7 pb-5 px-4 sm:px-6">
            {/* Brand Crest */}
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-2">
                <SatsMealLogoMark className="w-8 h-8" />
                <span className="font-display font-extrabold tracking-[0.14em] text-lg text-[#485C4B]">
                  SATSMEAL
                </span>
              </div>
              <p className="mt-1 text-[11px] font-medium text-[#758277]">
                Small sats, Real meals, Better futures
              </p>
              <Heart className="w-3.5 h-3.5 text-[#869F88] fill-[#869F88] mt-1.5" />
            </div>

            {/* Greeting */}
            <div className="mt-3 text-center">
              <h1 className="text-2xl sm:text-[28px] font-display font-extrabold text-[#4A5E4D]">
                {mode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm text-[#6C776E]">
                {mode === 'login'
                  ? `Login as a ${ROLE_LABELS[role].label} to continue your journey`
                  : `Sign up as a ${ROLE_LABELS[role].label} to join the campus network`}
              </p>
            </div>

            {/* 3-Role Switcher (Sponsor, Student, Vendor — NO Admin) */}
            <div className="mt-4 flex items-center justify-center gap-1.5 p-1 bg-[#eff2ee] rounded-full max-w-[320px] mx-auto">
              {(['sponsor', 'student', 'vendor'] as PublicUserRole[]).map((r) => {
                const active = role === r;
                const Icon = ROLE_LABELS[r].icon;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleSwitch(r)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#2a332b] shadow-sm'
                        : 'text-[#627064] hover:text-[#2a332b]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#6E8770]' : ''}`} />
                    <span>{ROLE_LABELS[r].label}</span>
                  </button>
                );
              })}
            </div>

            {/* Peeking Character directly over the inner card */}
            <div className="mt-3 -mb-4 relative z-10">
              <ClayPeekingAuthCharacter role={role} />
            </div>

            {/* Raised Inner Form Card */}
            <div className="relative z-20 rounded-[30px] bg-white border border-[#2a332b]/7 shadow-[0_14px_34px_-12px_rgba(42,51,43,0.14),inset_0_2px_0_rgba(255,255,255,0.95)] p-5 sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Sign Up Extra Fields */}
                {mode === 'signup' && (
                  <>
                    <div className="flex items-center gap-2.5 rounded-full bg-[#f5f5f1] border border-[#2a332b]/8 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.03)]">
                      <span className="w-9 h-9 rounded-full bg-[#879F89] text-white flex items-center justify-center shrink-0 shadow-sm">
                        {role === 'vendor' ? (
                          <Store className="w-4 h-4" />
                        ) : (
                          <User className="w-4 h-4" />
                        )}
                      </span>
                      <input
                        type="text"
                        placeholder={
                          role === 'vendor' ? 'Food Stall / Business Name' : 'Full Name'
                        }
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-transparent pr-3 text-sm text-[#2a332b] placeholder:text-[#8E978F] focus:outline-none"
                      />
                    </div>

                    {role === 'vendor' && (
                      <div className="flex items-center gap-2.5 rounded-full bg-[#f5f5f1] border border-[#2a332b]/8 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.03)]">
                        <span className="w-9 h-9 rounded-full bg-[#879F89] text-white flex items-center justify-center shrink-0 shadow-sm">
                          <User className="w-4 h-4" />
                        </span>
                        <input
                          type="text"
                          placeholder="Owner Name"
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          className="w-full bg-transparent pr-3 text-sm text-[#2a332b] placeholder:text-[#8E978F] focus:outline-none"
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2.5 rounded-full bg-[#f5f5f1] border border-[#2a332b]/8 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.03)]">
                      <span className="w-9 h-9 rounded-full bg-[#879F89] text-white flex items-center justify-center shrink-0 shadow-sm">
                        {role === 'sponsor' ? (
                          <Building2 className="w-4 h-4" />
                        ) : role === 'student' ? (
                          <GraduationCap className="w-4 h-4" />
                        ) : (
                          <MapPin className="w-4 h-4" />
                        )}
                      </span>
                      <input
                        type="text"
                        placeholder={
                          role === 'sponsor'
                            ? 'Organization or Giving Circle'
                            : role === 'student'
                            ? 'Department (e.g. Computer Science)'
                            : 'ABU Campus Location (e.g. Samaru Stall)'
                        }
                        value={secondaryField}
                        onChange={(e) => setSecondaryField(e.target.value)}
                        className="w-full bg-transparent pr-3 text-sm text-[#2a332b] placeholder:text-[#8E978F] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2.5 rounded-full bg-[#f5f5f1] border border-[#2a332b]/8 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.03)]">
                      <span className="w-9 h-9 rounded-full bg-[#879F89] text-white flex items-center justify-center shrink-0 shadow-sm">
                        {role === 'sponsor' ? (
                          <MapPin className="w-4 h-4" />
                        ) : role === 'student' ? (
                          <ShieldCheck className="w-4 h-4" />
                        ) : (
                          <Utensils className="w-4 h-4" />
                        )}
                      </span>
                      <input
                        type="text"
                        placeholder={
                          role === 'sponsor'
                            ? 'City / Country (e.g. Zaria, NG)'
                            : role === 'student'
                            ? 'Matric Number (e.g. U22CS1012)'
                            : 'Menu Focus (e.g. Jollof & Plantain)'
                        }
                        value={tertiaryField}
                        onChange={(e) => setTertiaryField(e.target.value)}
                        className="w-full bg-transparent pr-3 text-sm text-[#2a332b] placeholder:text-[#8E978F] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {/* Email or Username Pill Input */}
                <div className="flex items-center gap-2.5 rounded-full bg-[#f5f5f1] border border-[#2a332b]/8 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.03)]">
                  <span className="w-9 h-9 rounded-full bg-[#879F89] text-white flex items-center justify-center shrink-0 shadow-sm">
                    {mode === 'login' ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}
                  </span>
                  <input
                    type="text"
                    placeholder={
                      mode === 'login' ? 'Email or Username' : 'Email Address'
                    }
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full bg-transparent pr-3 text-sm text-[#2a332b] placeholder:text-[#8E978F] focus:outline-none"
                  />
                </div>

                {/* Password Pill Input */}
                <div className="flex items-center gap-2.5 rounded-full bg-[#f5f5f1] border border-[#2a332b]/8 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.03)]">
                  <span className="w-9 h-9 rounded-full bg-[#879F89] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent text-sm text-[#2a332b] placeholder:text-[#8E978F] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="pr-3 text-[#7A847C] hover:text-[#2a332b] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {mode === 'login' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setForgotHint((v) => !v)}
                      className="text-xs font-medium text-[#6B776D] hover:text-[#2a332b] cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                {forgotHint && (
                  <div className="rounded-2xl bg-[#f1f5f0] border border-[#879F89]/30 px-3.5 py-2 text-[11px] text-[#455647]">
                    Demo prototype: enter any existing demo name/email and any password, or click
                    a quick demo profile below.
                  </div>
                )}

                {errorMsg && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs text-red-800">
                    {errorMsg}
                  </div>
                )}

                {/* Tactile Sage Pill CTA Button */}
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-gradient-to-b from-[#92AA94] to-[#748E77] text-white text-sm font-display font-bold shadow-[0_10px_20px_-8px_rgba(92,120,95,0.65),inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-105 active:translate-y-[1px] transition-all cursor-pointer"
                >
                  {mode === 'login' ? 'Login' : `Sign Up as ${ROLE_LABELS[role].label}`}
                </button>
              </form>

              {/* Alternative Authentication Methods: Google, Apple, iPayBTC */}
              <div className="mt-5">
                <div className="flex items-center gap-3 text-[11px] text-[#7D877E]">
                  <span className="h-px flex-1 bg-[#2a332b]/10" />
                  <span>or continue with</span>
                  <span className="h-px flex-1 bg-[#2a332b]/10" />
                </div>

                {providerNotice && (
                  <div className="mt-2.5 rounded-2xl bg-[#edf3ed] border border-[#879F89]/30 px-3 py-1.5 text-center text-[11px] font-medium text-[#3B523E]">
                    {providerNotice}
                  </div>
                )}

                <div className="mt-3.5 flex items-center justify-center gap-5">
                  <button
                    type="button"
                    aria-label="Continue with Google (Demo)"
                    title="Continue with Google (Demo)"
                    onClick={() => handleSocialDemoAuth('Google')}
                    className="group flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="w-12 h-12 rounded-full bg-white border border-[#2a332b]/10 shadow-[0_6px_14px_-4px_rgba(42,51,43,0.14),inset_0_1px_0_rgba(255,255,255,0.9)] flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform">
                      <img
                        src="/assets/aistudio/image_8713a49f.png"
                        alt="Google"
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 object-contain"
                      />
                    </span>
                    <span className="text-[10px] font-medium text-[#6B756D]">Google</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Continue with Apple (Demo)"
                    title="Continue with Apple (Demo)"
                    onClick={() => handleSocialDemoAuth('Apple')}
                    className="group flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="w-12 h-12 rounded-full bg-white border border-[#2a332b]/10 shadow-[0_6px_14px_-4px_rgba(42,51,43,0.14),inset_0_1px_0_rgba(255,255,255,0.9)] flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform">
                      <img
                        src="/assets/aistudio/image_93922b2d.png"
                        alt="Apple"
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 object-contain"
                      />
                    </span>
                    <span className="text-[10px] font-medium text-[#6B756D]">Apple</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Continue with iPayBTC (Demo)"
                    title="Continue with iPayBTC (Demo)"
                    onClick={() => handleSocialDemoAuth('iPayBTC')}
                    className="group flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="w-12 h-12 rounded-full bg-[#020636] border border-[#2a332b]/10 shadow-[0_6px_14px_-4px_rgba(2,6,54,0.28)] flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform">
                      <img
                        src="/assets/aistudio/image_e2e36bbe.png"
                        alt="iPayBTC"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 object-contain"
                      />
                    </span>
                    <span className="text-[10px] font-medium text-[#6B756D]">iPayBTC</span>
                  </button>
                </div>

                {/* Quick Demo Profiles */}
                <div className="mt-4 pt-3 border-t border-[#2a332b]/8">
                  <p className="text-[10px] text-center text-[#7D877E] mb-2">
                    Quick demo {ROLE_LABELS[role].label.toLowerCase()} profiles
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {quickDemoAccounts.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => loginAsRole(role, acc.id)}
                        className="rounded-2xl bg-[#f7f7f4] hover:bg-[#edf2ec] border border-[#2a332b]/8 px-2 py-2 text-center transition-colors cursor-pointer"
                      >
                        <span className="block text-xs font-display font-bold text-[#2a332b] truncate">
                          {acc.label}
                        </span>
                        <span className="block text-[10px] text-[#6B756D] truncate">
                          {acc.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mode Switch Link */}
              <p className="mt-5 text-center text-xs text-[#6B756D]">
                {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'signup' : 'login');
                    setErrorMsg('');
                  }}
                  className="font-bold text-[#4D6650] hover:underline cursor-pointer"
                >
                  {mode === 'login' ? 'Sign Up' : 'Login'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 4-item trust strip matching the reference layout */}
      <div className="max-w-3xl w-full mx-auto relative z-10">
        <div className="rounded-full bg-white/85 border border-[#2a332b]/8 px-5 py-3 shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] text-[#556157]">
          <div className="flex items-center justify-center gap-2">
            <Zap className="w-4 h-4 text-[#748E77] shrink-0" />
            <span>Simulated Lightning</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#748E77] shrink-0" />
            <span>Private Student IDs</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Store className="w-4 h-4 text-[#748E77] shrink-0" />
            <span>Verified Vendors</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Heart className="w-4 h-4 text-[#748E77] shrink-0" />
            <span>100% Demo Local</span>
          </div>
        </div>
      </div>
    </div>
  );
};
