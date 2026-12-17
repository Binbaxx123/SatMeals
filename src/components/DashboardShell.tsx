import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  GraduationCap,
  HeartHandshake,
  Menu,
  RotateCcw,
  Shield,
  Store,
  X,
} from 'lucide-react';
import { useSatsMeal } from '../context/SatsMealContext';
import { UserRole } from '../types/satsmeal';
import { ClayAvatarBadge, SatsMealLogoMark } from './ClayIllustrations';

export interface NavTabItem {
  id: string;
  label: string;
  icon: React.FC<{ className?: string }>;
}

interface DashboardShellProps {
  roleLabel: string;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  navItems: NavTabItem[];
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  roleLabel,
  activeTab,
  onTabChange,
  navItems,
  children,
}) => {
  const {
    state,
    session,
    loginAsRole,
    switchSessionUser,
    openLanding,
    openEntry,
    resetDemoData,
  } = useSatsMeal();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const currentUserDisplay = (() => {
    if (session.role === 'sponsor') {
      const sp = state.sponsors.find((s) => s.id === session.userId) ?? state.sponsors[0];
      return {
        name: sp.name,
        sub: sp.organization,
        tone: sp.avatarTone,
      };
    }
    if (session.role === 'student') {
      const st = state.students.find((s) => s.id === session.userId) ?? state.students[0];
      return {
        name: st.fullName,
        sub: st.anonymousAlias,
        tone: st.avatarTone,
      };
    }
    if (session.role === 'vendor') {
      const vn = state.vendors.find((v) => v.id === session.userId) ?? state.vendors[0];
      return {
        name: vn.businessName,
        sub: vn.campusLocation,
        tone: vn.avatarTone,
      };
    }
    return {
      name: 'Program Admin',
      sub: 'SatsMeal Governance',
      tone: 'sky' as const,
    };
  })();

  const renderUserSwitcher = () => {
    if (session.role === 'sponsor') {
      return (
        <select
          aria-label="Switch demo sponsor account"
          value={session.userId}
          onChange={(e) => switchSessionUser('sponsor', e.target.value)}
          className="clay-input rounded-xl px-3 py-1.5 text-xs font-medium text-[#1f2622] max-w-[200px]"
        >
          {state.sponsors.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      );
    }
    if (session.role === 'student') {
      return (
        <select
          aria-label="Switch demo student account"
          value={session.userId}
          onChange={(e) => switchSessionUser('student', e.target.value)}
          className="clay-input rounded-xl px-3 py-1.5 text-xs font-medium text-[#1f2622] max-w-[210px]"
        >
          {state.students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.fullName} ({s.status})
            </option>
          ))}
        </select>
      );
    }
    if (session.role === 'vendor') {
      return (
        <select
          aria-label="Switch demo vendor account"
          value={session.userId}
          onChange={(e) => switchSessionUser('vendor', e.target.value)}
          className="clay-input rounded-xl px-3 py-1.5 text-xs font-medium text-[#1f2622] max-w-[210px]"
        >
          {state.vendors.map((v) => (
            <option key={v.id} value={v.id}>
              {v.businessName} ({v.status})
            </option>
          ))}
        </select>
      );
    }
    return null;
  };

  const roleSwitchButtons: { role: UserRole; label: string; icon: React.FC<{ className?: string }> }[] = [
    { role: 'sponsor', label: 'Sponsor', icon: HeartHandshake },
    { role: 'student', label: 'Student', icon: GraduationCap },
    { role: 'vendor', label: 'Vendor', icon: Store },
    { role: 'admin', label: 'Admin', icon: Shield },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-5 bg-[#dce5df] text-[#1f2622]">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between gap-2 pb-5 border-b border-[#1f2622]/10">
          <button
            type="button"
            onClick={openLanding}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <SatsMealLogoMark className="w-8 h-8" />
            <div>
              <span className="block text-base font-display font-extrabold tracking-tight text-[#1f2622] group-hover:text-[#E05D22] transition-colors">
                SatsMeal
              </span>
              <span className="block text-[11px] font-medium text-[#46574D]">
                Competition Demo
              </span>
            </div>
          </button>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg bg-white/70 text-[#1f2622]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile summary inspired by reference image 3 */}
        <div className="mt-5 flex items-center gap-3 px-2">
          <ClayAvatarBadge
            name={currentUserDisplay.name}
            tone={currentUserDisplay.tone}
            role={session.role}
            size="md"
          />
          <div className="min-w-0">
            <p className="text-sm font-display font-bold text-[#1f2622] truncate">
              {currentUserDisplay.name}
            </p>
            <p className="text-xs text-[#46574D] truncate">{currentUserDisplay.sub}</p>
          </div>
        </div>

        {/* Portal Navigation */}
        <nav className="mt-6 space-y-1.5" aria-label={`${roleLabel} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#fcfbf8] text-[#1f2622] font-semibold shadow-sm'
                    : 'text-[#3B4B41] hover:bg-white/45 hover:text-[#1f2622]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E05D22]' : 'text-[#495C50]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Presenter Demo Controls */}
      <div className="pt-5 border-t border-[#1f2622]/10 space-y-3">
        <div>
          <p className="px-1 text-[11px] font-semibold text-[#46574D] mb-2">
            Demo Role Switcher
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {roleSwitchButtons.map((btn) => {
              const Icon = btn.icon;
              const isCurrent = session.role === btn.role;
              return (
                <button
                  key={btn.role}
                  type="button"
                  onClick={() => {
                    loginAsRole(btn.role);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isCurrent
                      ? 'bg-[#1f2622] text-white shadow-sm'
                      : 'bg-white/65 text-[#2E3A33] hover:bg-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#fbe5d4] text-[#8B3510] hover:bg-[#f8d7be] text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
          <button
            type="button"
            onClick={openEntry}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/70 text-[#2E3A33] hover:bg-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Switch / Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f3eb] text-[#1f2622] p-0 sm:p-4 lg:p-6">
      <div className="max-w-[1440px] mx-auto clay-shell sm:rounded-[32px] overflow-hidden min-h-[calc(100vh-3rem)] flex flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-[264px] shrink-0 border-r border-[#1f2622]/8">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/35 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
              {sidebarContent}
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#fdfcf8]">
          {/* Top Workspace Header */}
          <header className="px-4 sm:px-8 py-4 border-b border-[#1f2622]/8 flex flex-wrap items-center justify-between gap-3 bg-[#fdfcf8]">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-[#f6f3eb] border border-[#1f2622]/10 text-[#1f2622]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#768079]">
                  <span>SatsMeal Demo</span>
                  <span aria-hidden="true">/</span>
                  <span className="font-medium text-[#25614E]">{roleLabel}</span>
                </div>
                <h1 className="text-lg sm:text-xl font-display font-bold text-[#1f2622] truncate">
                  {navItems.find((n) => n.id === activeTab)?.label ?? roleLabel}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {renderUserSwitcher()}
              <button
                type="button"
                onClick={openLanding}
                className="clay-btn-secondary px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Public Landing
              </button>
            </div>
          </header>

          {/* Clear Demo Environment Notice */}
          <div className="mx-4 mt-3 sm:mx-0 sm:mt-0 px-4 py-3 sm:px-8 sm:py-2 rounded-2xl sm:rounded-none bg-gradient-to-r from-[#fae5be] via-[#fbead0] to-[#fbe0cc] sm:bg-none sm:bg-[#fbf0d6]/70 border border-[#D9911E]/25 sm:border-0 sm:border-b sm:border-[#1f2622]/6 shadow-[0_8px_18px_-8px_rgba(168,112,24,0.22),inset_0_1px_0_rgba(255,255,255,0.85)] sm:shadow-none flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5E410B]">
            <span className="font-medium leading-relaxed">
              DEMO ENVIRONMENT · Simulated Lightning invoices &amp; local browser storage — no real
              Bitcoin transactions occur.
            </span>
            <span className="font-mono-tabular font-semibold text-[#7A4312] sm:text-[#6E4D0E] self-start sm:self-auto bg-white/65 sm:bg-transparent px-2.5 py-1 sm:p-0 rounded-lg sm:rounded-none">
              1 Meal = ₦{state.settings.mealUnitPriceNgn.toLocaleString()}
            </span>
          </div>

          {/* Active Portal Content */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">{children}</main>
        </div>
      </div>

      {/* Confirmation Modal for Demo Reset */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="clay-card rounded-3xl max-w-md w-full p-6">
            <div className="flex items-start gap-3.5">
              <div className="clay-medallion w-11 h-11 rounded-2xl bg-[#fbe5d4] text-[#C94E16] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 id="reset-dialog-title" className="text-lg font-display font-bold text-[#1f2622]">
                  Reset Demo Data?
                </h2>
                <p className="mt-1.5 text-sm text-[#535c56] leading-relaxed">
                  This restores the original sample sponsors, students, campus vendors, vouchers,
                  and sponsorships in localStorage. Any demo changes you created will be cleared.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="clay-btn-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetOpen(false);
                }}
                className="clay-btn-primary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
