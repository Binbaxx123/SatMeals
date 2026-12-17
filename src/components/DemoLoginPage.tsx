import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  HeartHandshake,
  Shield,
  Store,
  UserCheck,
} from 'lucide-react';
import { useSatsMeal } from '../context/SatsMealContext';
import { UserRole } from '../types/satsmeal';
import { ClayAvatarBadge, ClayWelcomeCharacter, SatsMealLogoMark } from './ClayIllustrations';

const ROLE_META: Record<
  UserRole,
  {
    label: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
    tint: string;
  }
> = {
  sponsor: {
    label: 'Sponsor',
    subtitle: 'Fund meal packs via simulated Lightning & track anonymous campus impact.',
    icon: HeartHandshake,
    tint: 'clay-tint-peach',
  },
  student: {
    label: 'Student',
    subtitle: 'View available pool meals, claim 1 meal at a time, and generate a QR voucher.',
    icon: GraduationCap,
    tint: 'clay-tint-sage',
  },
  vendor: {
    label: 'Vendor',
    subtitle: 'Scan student QR codes or verify voucher strings to serve meals securely.',
    icon: Store,
    tint: 'clay-tint-butter',
  },
  admin: {
    label: 'Administrator',
    subtitle: 'Approve students and vendors, configure meal packages, and monitor redemptions.',
    icon: Shield,
    tint: 'clay-tint-sky',
  },
};

export const DemoLoginPage: React.FC = () => {
  const { state, preselectedLoginRole, loginAsRole, openLanding } = useSatsMeal();
  const [selectedRole, setSelectedRole] = useState<UserRole>(preselectedLoginRole);

  const meta = ROLE_META[selectedRole];

  return (
    <div className="min-h-screen bg-[#f6f3eb] text-[#1f2622] flex flex-col justify-between py-8 px-4 sm:px-6">
      <div className="max-w-4xl w-full mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
          <button
            type="button"
            onClick={openLanding}
            className="clay-btn-secondary px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-medium text-[#535c56]">
            <SatsMealLogoMark className="w-6 h-6" />
            <span>DEMO MODE · NO REAL BITCOIN OR PASSWORDS</span>
          </div>
        </div>

        {/* Claymorphic Login Card inspired by uploaded image 2 */}
        <div className="clay-shell rounded-[36px] p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-[#1f2622]/8">
            <ClayWelcomeCharacter variant={selectedRole} />
            <div className="text-center sm:text-left">
              <p className="text-xs font-semibold text-[#E05D22]">SatsMeal Interactive Demo</p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-display font-extrabold text-[#1f2622]">
                Choose a role to enter the portal
              </h1>
              <p className="mt-1.5 text-sm text-[#535c56] max-w-xl">
                Select any simulated user role below for instant one-click access. All actions
                persist in your browser and update every dashboard in real time.
              </p>
            </div>
          </div>

          {/* 4-Role Segmented Selector */}
          <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['sponsor', 'student', 'vendor', 'admin'] as UserRole[]).map((role) => {
              const info = ROLE_META[role];
              const Icon = info.icon;
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`rounded-2xl p-4 text-left transition-all cursor-pointer border ${
                    active
                      ? 'bg-white border-[#E05D22] shadow-md'
                      : 'bg-[#faf7f0] border-[#1f2622]/8 hover:bg-white'
                  }`}
                >
                  <div
                    className={`clay-medallion w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                      active ? 'bg-[#E05D22] text-white' : 'bg-[#e4ede7] text-[#25614E]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-display font-bold text-[#1f2622]">{info.label}</p>
                </button>
              );
            })}
          </div>

          {/* Selected Role Description + One-Click Demo Accounts */}
          <div className={`mt-6 ${meta.tint} rounded-3xl p-6`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-lg font-display font-bold text-[#1f2622]">
                  {meta.label} Demo Accounts
                </h2>
                <p className="text-sm text-[#434C46]">{meta.subtitle}</p>
              </div>
            </div>

            {selectedRole === 'sponsor' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {state.sponsors.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => loginAsRole('sponsor', sp.id)}
                    className="clay-card rounded-2xl p-4 text-left hover:translate-y-[-2px] transition-transform cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <ClayAvatarBadge name={sp.name} tone={sp.avatarTone} role="sponsor" />
                      <div className="min-w-0">
                        <p className="text-sm font-display font-bold text-[#1f2622] truncate">
                          {sp.name}
                        </p>
                        <p className="text-xs text-[#535c56] truncate">{sp.organization}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#E05D22] pt-2 border-t border-[#1f2622]/6">
                      <span>{sp.location}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selectedRole === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {state.students.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => loginAsRole('student', st.id)}
                    className="clay-card rounded-2xl p-4 text-left hover:translate-y-[-2px] transition-transform cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <ClayAvatarBadge name={st.fullName} tone={st.avatarTone} role="student" />
                      <div className="min-w-0">
                        <p className="text-sm font-display font-bold text-[#1f2622] truncate">
                          {st.fullName}
                        </p>
                        <p className="text-xs text-[#535c56] truncate">{st.department}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-[#1f2622]/6">
                      <span
                        className={`font-semibold ${
                          st.status === 'approved'
                            ? 'text-[#25614E]'
                            : st.status === 'pending'
                            ? 'text-[#B57214]'
                            : 'text-[#B91C1C]'
                        }`}
                      >
                        {st.status === 'approved'
                          ? 'Approved · Ready'
                          : st.status === 'pending'
                          ? 'Pending Review'
                          : 'Rejected'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#1f2622]" />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selectedRole === 'vendor' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {state.vendors.map((vn) => (
                  <button
                    key={vn.id}
                    type="button"
                    onClick={() => loginAsRole('vendor', vn.id)}
                    className="clay-card rounded-2xl p-4 text-left hover:translate-y-[-2px] transition-transform cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <ClayAvatarBadge name={vn.businessName} tone={vn.avatarTone} role="vendor" />
                      <div className="min-w-0">
                        <p className="text-sm font-display font-bold text-[#1f2622] truncate">
                          {vn.businessName}
                        </p>
                        <p className="text-xs text-[#535c56] truncate">{vn.campusLocation}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-[#1f2622]/6">
                      <span
                        className={`font-semibold ${
                          vn.status === 'approved' ? 'text-[#25614E]' : 'text-[#B57214]'
                        }`}
                      >
                        {vn.status === 'approved' ? 'Approved Campus Vendor' : 'Pending Approval'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#1f2622]" />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selectedRole === 'admin' && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 clay-card rounded-2xl p-5">
                <div className="flex items-center gap-3.5">
                  <div className="clay-medallion w-12 h-12 rounded-2xl bg-[#3A6F93] text-white flex items-center justify-center">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-base font-display font-bold text-[#1f2622]">
                      Campus Program Administrator
                    </p>
                    <p className="text-xs text-[#535c56]">
                      Full access to approvals, packages, voucher monitoring, and demo settings.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsRole('admin', 'admin-1')}
                  className="clay-btn-primary px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <span>Enter Admin Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[#768079] mt-6">
        SatsMeal Competition Prototype · All demo identities and balances are stored locally in
        your browser.
      </p>
    </div>
  );
};
