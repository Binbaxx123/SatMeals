import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  History,
  LayoutDashboard,
  QrCode,
  Store,
  Ticket,
  Utensils,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useSatsMeal } from '../context/SatsMealContext';
import { DashboardShell, NavTabItem } from './DashboardShell';
import { ClayWelcomeCharacter } from './ClayIllustrations';
import { formatDateTime, formatNgn, formatRemainingHours } from '../utils/format';

type StudentTab = 'overview' | 'active-voucher' | 'history' | 'vendors';

export const StudentPortal: React.FC = () => {
  const {
    state,
    session,
    totalMealsRemaining,
    claimMealVoucher,
  } = useSatsMeal();

  const [activeTab, setActiveTab] = useState<StudentTab>('overview');
  const [claimFeedback, setClaimFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const currentStudent =
    state.students.find((s) => s.id === session.userId) ?? state.students[0];

  const myVouchers = useMemo(
    () => state.vouchers.filter((v) => v.studentId === currentStudent.id),
    [state.vouchers, currentStudent.id]
  );

  const activeVoucher = useMemo(
    () => myVouchers.find((v) => v.status === 'active') ?? null,
    [myVouchers]
  );

  const redeemedCount = useMemo(
    () => myVouchers.filter((v) => v.status === 'redeemed').length,
    [myVouchers]
  );

  const approvedVendors = useMemo(
    () => state.vendors.filter((v) => v.status === 'approved'),
    [state.vendors]
  );

  const canClaim =
    currentStudent.status === 'approved' && !activeVoucher && totalMealsRemaining > 0;

  const handleClaimMeal = () => {
    const result = claimMealVoucher(currentStudent.id);
    if (result.ok) {
      setClaimFeedback({
        type: 'success',
        message: `Voucher ${result.voucher.code} created! Show the QR code to any approved campus vendor.`,
      });
      setActiveTab('active-voucher');
    } else {
      setClaimFeedback({
        type: 'error',
        message: result.error,
      });
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  const navItems: NavTabItem[] = [
    { id: 'overview', label: 'Student Dashboard', icon: LayoutDashboard },
    { id: 'active-voucher', label: 'My Active Voucher', icon: QrCode },
    { id: 'history', label: 'Voucher History', icon: History },
    { id: 'vendors', label: 'Campus Vendors', icon: Store },
  ];

  return (
    <DashboardShell
      roleLabel="Student Portal"
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as StudentTab)}
      navItems={navItems}
    >
      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="clay-tint-sage rounded-[28px] p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <ClayWelcomeCharacter variant="student" />
              <div>
                <p className="text-xs font-semibold text-[#1E4C3C]">
                  {currentStudent.university} · {currentStudent.department}
                </p>
                <h2 className="mt-1 text-2xl font-display font-extrabold text-[#1f2622]">
                  Welcome, {currentStudent.fullName}
                </h2>
                <p className="mt-1 text-sm text-[#364940] max-w-xl">
                  Your private alias for sponsor transparency is{' '}
                  <span className="font-mono-tabular font-semibold">
                    {currentStudent.anonymousAlias}
                  </span>
                  . Sponsors never see your name or matric number.
                </p>
              </div>
            </div>

            <div className="shrink-0">
              {activeVoucher ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('active-voucher')}
                  className="clay-btn-primary px-5 py-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  <span>View Active Voucher</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleClaimMeal}
                  disabled={!canClaim}
                  className={`px-5 py-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 ${
                    canClaim
                      ? 'clay-btn-primary cursor-pointer'
                      : 'bg-[#d9dfd9] text-[#667069] cursor-not-allowed'
                  }`}
                >
                  <Utensils className="w-4 h-4" />
                  <span>Claim 1 Meal Voucher</span>
                </button>
              )}
            </div>
          </div>

          {claimFeedback && (
            <div
              className={`rounded-2xl px-4 py-3.5 text-sm flex items-center gap-2.5 border ${
                claimFeedback.type === 'success'
                  ? 'bg-[#e4ede7] border-[#25614E]/20 text-[#1E4C3C]'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {claimFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{claimFeedback.message}</span>
            </div>
          )}

          {/* Eligibility / Pool Alert */}
          {currentStudent.status !== 'approved' && (
            <div className="clay-tint-butter rounded-2xl p-5 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#8B5A0C] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-display font-bold text-[#1f2622]">
                  Account Status: {currentStudent.status.toUpperCase()}
                </p>
                <p className="mt-1 text-xs text-[#6E5624]">
                  {currentStudent.status === 'pending'
                    ? 'Your student application is awaiting Administrator approval. Switch to the Admin Portal to approve this student and unlock meal claims.'
                    : 'This student account is currently rejected and cannot claim vouchers.'}
                </p>
              </div>
            </div>
          )}

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="clay-tint-peach rounded-2xl p-5">
              <p className="text-xs font-medium text-[#7A3413]">Available Sponsored Meals</p>
              <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                {totalMealsRemaining}
              </p>
              <p className="mt-1 text-xs text-[#6E442D]">Ready in campus pool</p>
            </div>

            <div className="clay-tint-butter rounded-2xl p-5">
              <p className="text-xs font-medium text-[#6E4D0E]">My Claimed Meals</p>
              <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                {myVouchers.length}
              </p>
              <p className="mt-1 text-xs text-[#6E5624]">Total vouchers generated</p>
            </div>

            <div className="clay-tint-sage rounded-2xl p-5">
              <p className="text-xs font-medium text-[#1E4C3C]">My Redeemed Meals</p>
              <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                {redeemedCount}
              </p>
              <p className="mt-1 text-xs text-[#2E5D4D]">Completed campus meals</p>
            </div>

            <div className="clay-tint-sky rounded-2xl p-5">
              <p className="text-xs font-medium text-[#1D4866]">Active Voucher</p>
              <p className="mt-1.5 text-lg font-mono-tabular font-bold text-[#1f2622] truncate">
                {activeVoucher ? activeVoucher.code : 'None Active'}
              </p>
              <p className="mt-1 text-xs text-[#2E546E]">
                {activeVoucher
                  ? formatRemainingHours(activeVoucher.expiresAt)
                  : '1 meal allowed at a time'}
              </p>
            </div>
          </div>

          {/* Claim Rules & Active Voucher Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 clay-card rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-display font-bold text-[#1f2622]">
                  Claim Your Next Campus Meal
                </h3>
                <p className="mt-1.5 text-sm text-[#535c56] leading-relaxed">
                  Students may claim one meal voucher at a time. Once redeemed at any approved
                  campus vendor (or expired), you become eligible to claim again when sponsored
                  meals are available.
                </p>

                <div className="mt-5 rounded-2xl bg-[#faf7f0] border border-[#1f2622]/8 p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Student Eligibility</span>
                    <span
                      className={`font-semibold ${
                        currentStudent.status === 'approved' ? 'text-[#25614E]' : 'text-[#B57214]'
                      }`}
                    >
                      {currentStudent.status === 'approved' ? 'Approved Student' : currentStudent.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Meal Value</span>
                    <span className="font-mono-tabular font-semibold text-[#1f2622]">
                      1 Standard Meal ({formatNgn(state.settings.mealUnitPriceNgn)})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Voucher Validity</span>
                    <span className="font-mono-tabular text-[#1f2622]">
                      {state.settings.voucherExpiryHours} hours
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Duplicate Claim Guard</span>
                    <span className="text-[#25614E] font-medium">
                      {activeVoucher ? 'Blocked (1 active voucher limit)' : 'Clear to claim'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleClaimMeal}
                  disabled={!canClaim}
                  className={`w-full py-3.5 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                    canClaim
                      ? 'clay-btn-primary cursor-pointer'
                      : 'bg-[#e6e3db] text-[#707872] cursor-not-allowed'
                  }`}
                >
                  <Ticket className="w-4 h-4" />
                  <span>
                    {activeVoucher
                      ? 'Redeem Active Voucher Before Claiming Again'
                      : totalMealsRemaining === 0
                      ? 'No Meals Available in Pool'
                      : currentStudent.status !== 'approved'
                      ? 'Approval Required to Claim'
                      : 'Claim 1 Sponsored Meal Now'}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 clay-card rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-display font-bold text-[#1f2622]">
                  Active QR Meal Voucher
                </h3>
                {activeVoucher && (
                  <span className="text-xs font-semibold text-[#25614E]">Ready to Scan</span>
                )}
              </div>

              {activeVoucher ? (
                <div className="flex flex-col sm:flex-row items-center gap-6 bg-[#faf7f0] rounded-2xl p-5 border border-[#1f2622]/8">
                  <div className="p-3 bg-white rounded-2xl border border-[#1f2622]/8 shrink-0">
                    <QRCodeSVG value={activeVoucher.code} size={140} fgColor="#1f2622" />
                  </div>
                  <div className="space-y-2.5 text-center sm:text-left min-w-0 flex-1">
                    <div>
                      <p className="text-[11px] text-[#768079]">Unique Voucher Code</p>
                      <p className="text-lg font-mono-tabular font-bold text-[#1f2622]">
                        {activeVoucher.code}
                      </p>
                    </div>
                    <p className="text-xs text-[#535c56]">
                      Valid for 1 meal ({formatNgn(activeVoucher.valueNgn)}) ·{' '}
                      <span className="font-semibold text-[#B57214]">
                        {formatRemainingHours(activeVoucher.expiresAt)}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(activeVoucher.code)}
                      className="clay-btn-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedCode ? 'Code Copied' : 'Copy Code for Vendor'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-52 rounded-2xl bg-[#faf7f0] border border-[#1f2622]/8 flex flex-col items-center justify-center text-center p-6">
                  <QrCode className="w-8 h-8 text-[#969E98]" />
                  <p className="mt-2.5 text-sm font-semibold text-[#1f2622]">No Active Voucher</p>
                  <p className="mt-1 text-xs text-[#768079] max-w-xs">
                    Claim 1 sponsored meal to generate a single-use QR voucher code.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE VOUCHER TAB */}
      {activeTab === 'active-voucher' && (
        <div className="max-w-2xl mx-auto">
          {activeVoucher ? (
            <div className="clay-card rounded-[32px] p-6 sm:p-10 text-center space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#25614E]">
                  ACTIVE SINGLE-USE MEAL VOUCHER
                </p>
                <h2 className="mt-1 text-2xl font-display font-extrabold text-[#1f2622]">
                  Present this QR code to any campus vendor
                </h2>
              </div>

              <div className="inline-block p-5 bg-white rounded-3xl border border-[#1f2622]/10 shadow-sm">
                <QRCodeSVG value={activeVoucher.code} size={220} fgColor="#1f2622" />
              </div>

              <div>
                <p className="text-xs text-[#768079]">Manual Fallback Code</p>
                <div className="mt-1.5 inline-flex items-center gap-3 bg-[#faf7f0] border border-[#1f2622]/10 rounded-2xl px-5 py-2.5">
                  <span className="text-xl font-mono-tabular font-bold text-[#1f2622] tracking-wide">
                    {activeVoucher.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(activeVoucher.code)}
                    className="text-xs font-semibold text-[#E05D22] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                <div className="rounded-2xl bg-[#faf7f0] p-3.5">
                  <p className="text-[11px] text-[#768079]">Status</p>
                  <p className="text-sm font-semibold text-[#25614E]">Active · Unredeemed</p>
                </div>
                <div className="rounded-2xl bg-[#faf7f0] p-3.5">
                  <p className="text-[11px] text-[#768079]">Expiry Window</p>
                  <p className="text-sm font-semibold text-[#B57214] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatRemainingHours(activeVoucher.expiresAt)}</span>
                  </p>
                </div>
                <div className="rounded-2xl bg-[#faf7f0] p-3.5">
                  <p className="text-[11px] text-[#768079]">Pool Reference</p>
                  <p className="text-xs font-mono-tabular font-semibold text-[#1f2622]">
                    {activeVoucher.sponsorshipRef}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="clay-card rounded-3xl p-10 text-center space-y-4">
              <QrCode className="w-10 h-10 text-[#969E98] mx-auto" />
              <h2 className="text-lg font-display font-bold text-[#1f2622]">
                You do not have an active meal voucher
              </h2>
              <p className="text-sm text-[#535c56] max-w-md mx-auto">
                Claim one meal from the available sponsored pool to generate your QR voucher.
              </p>
              <button
                type="button"
                onClick={handleClaimMeal}
                disabled={!canClaim}
                className={`px-6 py-3 rounded-2xl text-sm font-semibold ${
                  canClaim
                    ? 'clay-btn-primary cursor-pointer'
                    : 'bg-[#e6e3db] text-[#707872] cursor-not-allowed'
                }`}
              >
                Claim 1 Meal Voucher
              </button>
            </div>
          )}
        </div>
      )}

      {/* VOUCHER HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="clay-card rounded-3xl p-6">
          <h2 className="text-lg font-display font-bold text-[#1f2622] mb-1">
            My Voucher History
          </h2>
          <p className="text-xs text-[#768079] mb-5">
            Track every voucher claimed, expiry timestamp, and campus vendor redemption
          </p>

          {myVouchers.length > 0 ? (
            <div className="overflow-x-auto border border-[#1f2622]/8 rounded-2xl">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#1f2622]/8 bg-[#faf7f0] text-xs text-[#768079]">
                    <th className="py-3 px-4 font-medium">Voucher Code</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Campus Vendor</th>
                    <th className="py-3 px-4 font-medium text-right">Claimed</th>
                    <th className="py-3 px-4 font-medium text-right">Expires / Redeemed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f2622]/6">
                  {myVouchers.map((v) => (
                    <tr key={v.id} className="hover:bg-[#faf7f0]/60">
                      <td className="py-3.5 px-4 font-mono-tabular text-xs font-semibold text-[#1f2622]">
                        {v.code}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold">
                        <span
                          className={
                            v.status === 'redeemed'
                              ? 'text-[#25614E]'
                              : v.status === 'active'
                              ? 'text-[#E05D22]'
                              : 'text-[#991B1B]'
                          }
                        >
                          {v.status === 'redeemed'
                            ? 'Redeemed'
                            : v.status === 'active'
                            ? 'Active'
                            : 'Expired'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#535c56]">
                        {v.redeemedByVendorName ?? 'Any approved vendor'}
                      </td>
                      <td className="py-3.5 px-4 text-right text-xs text-[#768079]">
                        {formatDateTime(v.claimedAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-xs text-[#768079]">
                        {v.redeemedAt ? formatDateTime(v.redeemedAt) : formatDateTime(v.expiresAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#faf7f0] p-8 text-center text-sm text-[#535c56]">
              No vouchers claimed yet under this student account.
            </div>
          )}
        </div>
      )}

      {/* APPROVED CAMPUS VENDORS TAB */}
      {activeTab === 'vendors' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-display font-bold text-[#1f2622]">
              Approved Campus Food Vendors
            </h2>
            <p className="text-xs text-[#768079]">
              Redeem your active QR meal voucher at any of these participating stalls
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {approvedVendors.map((vn) => (
              <div key={vn.id} className="clay-card rounded-3xl p-6 space-y-2">
                <p className="text-xs font-semibold text-[#25614E]">Approved Campus Vendor</p>
                <h3 className="text-lg font-display font-bold text-[#1f2622]">
                  {vn.businessName}
                </h3>
                <p className="text-xs text-[#535c56]">{vn.campusLocation}</p>
                <p className="pt-2 border-t border-[#1f2622]/8 text-xs text-[#768079]">
                  {vn.cuisineType}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
