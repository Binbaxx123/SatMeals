import React, { useState } from 'react';
import {
  ArrowRight,
  Globe,
  GraduationCap,
  HeartHandshake,
  LogIn,
  Store,
  UserPlus,
} from 'lucide-react';
import { PublicUserRole, useSatsMeal } from '../context/SatsMealContext';
import {
  ClayBotanicalLeft,
  ClayBowlRight,
  SatsMealLogoMark,
} from './ClayIllustrations';

const ENTRY_ROLES: {
  role: PublicUserRole;
  title: string;
  description: string;
  icon: React.FC<{ className?: string }>;
  tint: string;
  accentBg: string;
}[] = [
  {
    role: 'sponsor',
    title: 'Sponsor',
    description:
      'Fund student meal packs anywhere in the world and track verified campus impact privately.',
    icon: HeartHandshake,
    tint: 'clay-tint-peach',
    accentBg: 'bg-[#E05D22]',
  },
  {
    role: 'student',
    title: 'Student',
    description:
      'Claim one sponsored meal voucher at a time and generate your private QR meal pass.',
    icon: GraduationCap,
    tint: 'clay-tint-sage',
    accentBg: 'bg-[#25614E]',
  },
  {
    role: 'vendor',
    title: 'Vendor',
    description:
      'Verify and redeem student QR meal vouchers at your campus food stall with instant tracking.',
    icon: Store,
    tint: 'clay-tint-butter',
    accentBg: 'bg-[#C98519]',
  },
];

export const EntryGatePage: React.FC = () => {
  const { openAuth, openLanding } = useSatsMeal();
  const [selectedRole, setSelectedRole] = useState<PublicUserRole>('sponsor');

  const activeRoleMeta =
    ENTRY_ROLES.find((r) => r.role === selectedRole) ?? ENTRY_ROLES[0];

  return (
    <div className="min-h-screen bg-[#f5f6f3] text-[#1f2622] relative overflow-hidden flex flex-col justify-between py-8 px-4 sm:px-6">
      {/* Subtle ambient background leaves */}
      <div className="hidden lg:block fixed left-8 bottom-8 pointer-events-none opacity-85">
        <ClayBotanicalLeft />
      </div>
      <div className="hidden lg:block fixed right-8 bottom-8 pointer-events-none opacity-90">
        <ClayBowlRight />
      </div>

      {/* Top minimal bar */}
      <div className="max-w-4xl w-full mx-auto flex items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <SatsMealLogoMark className="w-8 h-8" />
          <span className="font-display font-extrabold text-lg tracking-tight text-[#1f2622]">
            SatsMeal
          </span>
        </div>

        <button
          type="button"
          onClick={openLanding}
          className="clay-btn-secondary px-4 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Globe className="w-4 h-4 text-[#6E8770]" />
          <span>Explore Public Website</span>
        </button>
      </div>

      {/* Main Entry Card */}
      <main className="max-w-4xl w-full mx-auto my-8 relative z-10">
        <div className="clay-shell rounded-[36px] bg-white/95 p-6 sm:p-10 lg:p-12">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold tracking-wide text-[#6E8770]">
              Small sats · Real meals · Better futures
            </p>
            <h1 className="mt-2 text-2xl sm:text-4xl font-display font-extrabold text-[#1f2622] text-balance">
              Welcome to SatsMeal. How would you like to continue?
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#535c56]">
              Choose whether you are joining as a Sponsor, Student, or Campus Vendor, then select
              Login or Sign Up.
            </p>
          </div>

          {/* 3-Role Selector (Sponsor, Student, Vendor — NO Admin) */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            {ENTRY_ROLES.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => setSelectedRole(item.role)}
                  className={`rounded-[26px] p-5 text-left transition-all cursor-pointer border-2 flex flex-col justify-between ${
                    isSelected
                      ? `${item.tint} border-[#6E8770] shadow-md translate-y-[-2px]`
                      : 'bg-[#fafaf7] border-[#1f2622]/8 hover:bg-white'
                  }`}
                >
                  <div>
                    <div
                      className={`clay-medallion w-12 h-12 rounded-2xl ${item.accentBg} text-white flex items-center justify-center`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h2 className="mt-4 text-lg font-display font-bold text-[#1f2622]">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#535c56] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#1f2622]/8 flex items-center justify-between text-xs font-semibold">
                    <span className={isSelected ? 'text-[#25614E]' : 'text-[#768079]'}>
                      {isSelected ? 'Selected Role' : 'Select Role'}
                    </span>
                    <ArrowRight
                      className={`w-4 h-4 ${
                        isSelected ? 'text-[#25614E]' : 'text-[#969E98]'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action choice: Login or Sign Up as selected role */}
          <div className="mt-8 rounded-[28px] bg-[#f4f6f3] border border-[#6E8770]/18 p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="text-center sm:text-left">
              <p className="text-xs font-semibold text-[#5E7460]">
                Continuing as {activeRoleMeta.title}
              </p>
              <p className="mt-0.5 text-base font-display font-bold text-[#1f2622]">
                Do you already have a {activeRoleMeta.title.toLowerCase()} account, or are you new?
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openAuth(selectedRole, 'login')}
                className="px-6 py-3 rounded-full bg-[#7E9780] hover:bg-[#6D876F] text-white text-sm font-semibold shadow-md inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>Login as {activeRoleMeta.title}</span>
              </button>

              <button
                type="button"
                onClick={() => openAuth(selectedRole, 'signup')}
                className="clay-btn-secondary px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4 text-[#6E8770]" />
                <span>Sign Up as {activeRoleMeta.title}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-[#6B756D] relative z-10">
        SatsMeal Competition Demo Prototype · All accounts and simulated sats run locally in your
        browser.
      </footer>
    </div>
  );
};
