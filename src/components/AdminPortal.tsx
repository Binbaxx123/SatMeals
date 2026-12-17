import React, { useMemo, useState } from 'react';
import {
  Check,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  Package,
  QrCode,
  Settings,
  Store,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSatsMeal } from '../context/SatsMealContext';
import { DashboardShell, NavTabItem } from './DashboardShell';
import { formatDateTime, formatNgn, formatRelativeTime, formatSats } from '../utils/format';

type AdminTab =
  | 'overview'
  | 'students'
  | 'vendors'
  | 'sponsorships'
  | 'packages'
  | 'vouchers'
  | 'settings';

export const AdminPortal: React.FC = () => {
  const {
    state,
    totalMealsSponsored,
    totalMealsClaimed,
    totalMealsRedeemed,
    totalMealsRemaining,
    totalSponsorshipValueNgn,
    reviewStudentApplication,
    reviewVendorApplication,
    addMealPackage,
    updateMealPackage,
    updatePlatformSettings,
    expireVoucherForDemo,
  } = useSatsMeal();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // New Package Form
  const [newPkgLabel, setNewPkgLabel] = useState('');
  const [newPkgMeals, setNewPkgMeals] = useState('');
  const [newPkgDesc, setNewPkgDesc] = useState('');
  const [pkgNotice, setPkgNotice] = useState('');

  // Platform Settings Form
  const [campusName, setCampusName] = useState(state.settings.campusName);
  const [mealPrice, setMealPrice] = useState(String(state.settings.mealUnitPriceNgn));
  const [btcRate, setBtcRate] = useState(String(state.settings.btcNgnRate));
  const [expiryHours, setExpiryHours] = useState(String(state.settings.voucherExpiryHours));
  const [settingsSaved, setSettingsSaved] = useState(false);

  const approvedStudents = state.students.filter((s) => s.status === 'approved');
  const pendingStudents = state.students.filter((s) => s.status === 'pending');
  const approvedVendors = state.vendors.filter((v) => v.status === 'approved');
  const pendingVendors = state.vendors.filter((v) => v.status === 'pending');

  const activityChartData = useMemo(() => {
    return state.sponsorships
      .slice(0, 8)
      .reverse()
      .map((sp) => ({
        pool: sp.reference.replace('SM-SP-2026-', '#'),
        Sponsored: sp.mealCount,
        Claimed: sp.mealsClaimed,
        Redeemed: sp.mealsRedeemed,
      }));
  }, [state.sponsorships]);

  const handleCreatePackage = (e: React.FormEvent) => {
    e.preventDefault();
    const meals = parseInt(newPkgMeals, 10);
    if (!newPkgLabel.trim() || !Number.isFinite(meals) || meals < 1) {
      setPkgNotice('Enter a valid package name and meal count.');
      return;
    }
    addMealPackage({
      label: newPkgLabel.trim(),
      mealCount: meals,
      description: newPkgDesc.trim() || `${meals} campus meals sponsored package.`,
      active: true,
    });
    setNewPkgLabel('');
    setNewPkgMeals('');
    setNewPkgDesc('');
    setPkgNotice('Meal package added and synced with the Sponsor Portal.');
    window.setTimeout(() => setPkgNotice(''), 3000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Math.max(100, parseInt(mealPrice, 10) || 1500);
    const parsedRate = Math.max(1_000_000, parseInt(btcRate, 10) || 148_500_000);
    const parsedExpiry = Math.max(1, parseInt(expiryHours, 10) || 24);
    updatePlatformSettings({
      campusName: campusName.trim() || 'Ahmadu Bello University Zaria (ABU)',
      mealUnitPriceNgn: parsedPrice,
      btcNgnRate: parsedRate,
      voucherExpiryHours: parsedExpiry,
    });
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 3000);
  };

  const navItems: NavTabItem[] = [
    { id: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
    {
      id: 'students',
      label: `Students (${pendingStudents.length} pending)`,
      icon: GraduationCap,
    },
    {
      id: 'vendors',
      label: `Vendors (${pendingVendors.length} pending)`,
      icon: Store,
    },
    { id: 'sponsorships', label: 'Sponsorships', icon: HeartHandshake },
    { id: 'packages', label: 'Meal Packages', icon: Package },
    { id: 'vouchers', label: 'Vouchers & Redemptions', icon: QrCode },
    { id: 'settings', label: 'Platform Settings', icon: Settings },
  ];

  return (
    <DashboardShell
      roleLabel="Administrator Portal"
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as AdminTab)}
      navItems={navItems}
    >
      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="clay-tint-peach rounded-2xl p-5">
              <p className="text-xs font-medium text-[#7A3413]">Total Sponsorships</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-[#1f2622] tabular-nums">
                {state.sponsorships.length}
              </p>
              <p className="mt-1 text-xs text-[#6E442D] tabular-nums">
                {formatNgn(totalSponsorshipValueNgn)} total demo value
              </p>
            </div>

            <div className="clay-tint-butter rounded-2xl p-5">
              <p className="text-xs font-medium text-[#6E4D0E]">Total Meals Sponsored</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-[#1f2622] tabular-nums">
                {totalMealsSponsored}
              </p>
              <p className="mt-1 text-xs text-[#6E5624] tabular-nums">
                {totalMealsClaimed} claimed · {totalMealsRemaining} remaining
              </p>
            </div>

            <div className="clay-tint-sage rounded-2xl p-5">
              <p className="text-xs font-medium text-[#1E4C3C]">Meals Redeemed</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-[#1f2622] tabular-nums">
                {totalMealsRedeemed}
              </p>
              <p className="mt-1 text-xs text-[#2E5D4D]">Verified across campus stalls</p>
            </div>

            <div className="clay-tint-sky rounded-2xl p-5">
              <p className="text-xs font-medium text-[#1D4866]">Ecosystem Accounts</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-[#1f2622] tabular-nums">
                {approvedStudents.length} Students · {approvedVendors.length} Vendors
              </p>
              <p className="mt-1 text-xs text-[#2E546E]">
                {pendingStudents.length + pendingVendors.length} pending approvals
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 clay-card rounded-3xl p-6">
              <h3 className="text-base font-display font-bold text-[#1f2622]">
                Platform Meal Pool Activity
              </h3>
              <p className="text-xs text-[#768079] mb-4">
                Sponsored capacity vs. student claims and vendor redemptions
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activityChartData}
                    margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E3D9" vertical={false} />
                    <XAxis dataKey="pool" tick={{ fontSize: 12, fill: '#535c56' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#535c56' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '14px',
                        border: '1px solid rgba(31,38,34,0.1)',
                        backgroundColor: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Sponsored" fill="#E05D22" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Claimed" fill="#E2A434" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Redeemed" fill="#25614E" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 clay-card rounded-3xl p-6">
              <h3 className="text-base font-display font-bold text-[#1f2622] mb-4">
                Real-Time Audit Feed
              </h3>
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {state.activities.slice(0, 8).map((act) => (
                  <div
                    key={act.id}
                    className="rounded-2xl bg-[#faf7f0] border border-[#1f2622]/6 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-display font-bold text-[#1f2622]">
                        {act.title}
                      </span>
                      <span className="text-[11px] text-[#768079] shrink-0">
                        {formatRelativeTime(act.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#535c56]">{act.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STUDENT APPLICATIONS TAB */}
      {activeTab === 'students' && (
        <div className="clay-card rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-display font-bold text-[#1f2622]">
              Student Applications & Eligibility
            </h2>
            <p className="text-xs text-[#768079]">
              Approve or reject students. Approved students can claim 1 meal voucher at a time.
            </p>
          </div>

          <div className="overflow-x-auto border border-[#1f2622]/8 rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1f2622]/8 bg-[#faf7f0] text-xs text-[#768079]">
                  <th className="py-3 px-4 font-medium">Student</th>
                  <th className="py-3 px-4 font-medium">Department</th>
                  <th className="py-3 px-4 font-medium">Anonymous Alias</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f2622]/6">
                {state.students.map((st) => (
                  <tr key={st.id} className="hover:bg-[#faf7f0]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#1f2622]">{st.fullName}</p>
                      <p className="text-xs text-[#768079]">
                        Matric: {st.matricNumber} · {st.email}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#535c56]">{st.department}</td>
                    <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#1f2622]">
                      {st.anonymousAlias}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold">
                      <span
                        className={
                          st.status === 'approved'
                            ? 'text-[#25614E]'
                            : st.status === 'pending'
                            ? 'text-[#B57214]'
                            : 'text-red-700'
                        }
                      >
                        {st.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => reviewStudentApplication(st.id, 'approved')}
                          disabled={st.status === 'approved'}
                          className="px-3 py-1.5 rounded-xl bg-[#e4ede7] text-[#1E4C3C] hover:bg-[#d3e2d8] disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewStudentApplication(st.id, 'rejected')}
                          disabled={st.status === 'rejected'}
                          className="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VENDOR APPLICATIONS TAB */}
      {activeTab === 'vendors' && (
        <div className="clay-card rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-display font-bold text-[#1f2622]">
              Campus Food Vendor Applications
            </h2>
            <p className="text-xs text-[#768079]">
              Verify campus kitchens authorized to scan and redeem SatsMeal vouchers.
            </p>
          </div>

          <div className="overflow-x-auto border border-[#1f2622]/8 rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1f2622]/8 bg-[#faf7f0] text-xs text-[#768079]">
                  <th className="py-3 px-4 font-medium">Vendor Name</th>
                  <th className="py-3 px-4 font-medium">Location & Menu</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f2622]/6">
                {state.vendors.map((vn) => (
                  <tr key={vn.id} className="hover:bg-[#faf7f0]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#1f2622]">{vn.businessName}</p>
                      <p className="text-xs text-[#768079]">{vn.ownerName}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#535c56]">
                      <p>{vn.campusLocation}</p>
                      <p className="text-[#768079]">{vn.cuisineType}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold">
                      <span
                        className={
                          vn.status === 'approved'
                            ? 'text-[#25614E]'
                            : vn.status === 'pending'
                            ? 'text-[#B57214]'
                            : 'text-red-700'
                        }
                      >
                        {vn.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => reviewVendorApplication(vn.id, 'approved')}
                          disabled={vn.status === 'approved'}
                          className="px-3 py-1.5 rounded-xl bg-[#e4ede7] text-[#1E4C3C] hover:bg-[#d3e2d8] disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewVendorApplication(vn.id, 'rejected')}
                          disabled={vn.status === 'rejected'}
                          className="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SPONSORSHIP MANAGEMENT TAB */}
      {activeTab === 'sponsorships' && (
        <div className="clay-card rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-display font-bold text-[#1f2622]">
              All Platform Sponsorships
            </h2>
            <p className="text-xs text-[#768079]">
              Full ledger of demo contributions, meal allocations, and redemption rates
            </p>
          </div>
          <div className="overflow-x-auto border border-[#1f2622]/8 rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1f2622]/8 bg-[#faf7f0] text-xs text-[#768079]">
                  <th className="py-3 px-4 font-medium">Reference</th>
                  <th className="py-3 px-4 font-medium">Sponsor</th>
                  <th className="py-3 px-4 font-medium text-right">Meals</th>
                  <th className="py-3 px-4 font-medium text-right">Claimed</th>
                  <th className="py-3 px-4 font-medium text-right">Redeemed</th>
                  <th className="py-3 px-4 font-medium text-right">Demo Value</th>
                  <th className="py-3 px-4 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f2622]/6">
                {state.sponsorships.map((sp) => (
                  <tr key={sp.id} className="hover:bg-[#faf7f0]/60">
                    <td className="py-3.5 px-4 font-mono-tabular text-xs font-semibold">
                      {sp.reference}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#1f2622]">
                      <p className="font-semibold">{sp.sponsorDisplayName}</p>
                      <p className="text-[#768079]">{sp.paymentMethod}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular">{sp.mealCount}</td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular text-[#B57214]">
                      {sp.mealsClaimed}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular text-[#25614E] font-semibold">
                      {sp.mealsRedeemed}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <p className="font-mono-tabular text-xs font-semibold">
                        {formatNgn(sp.amountNgn)}
                      </p>
                      <p className="font-mono-tabular text-[11px] text-[#768079]">
                        {formatSats(sp.satsEquivalent)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right text-xs text-[#768079]">
                      {formatDateTime(sp.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MEAL PACKAGE MANAGEMENT TAB */}
      {activeTab === 'packages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 clay-card rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-[#1f2622]">
              Configured Meal Packages
            </h2>
            <div className="space-y-3">
              {state.mealPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="rounded-2xl bg-[#faf7f0] border border-[#1f2622]/8 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-display font-bold text-[#1f2622]">
                        {pkg.label}
                      </span>
                      <span className="text-xs font-mono-tabular text-[#E05D22] font-semibold">
                        ({pkg.mealCount} meals ·{' '}
                        {formatNgn(pkg.mealCount * state.settings.mealUnitPriceNgn)})
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#535c56]">{pkg.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateMealPackage(pkg.id, { active: !pkg.active })}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                      pkg.active
                        ? 'bg-[#e4ede7] text-[#1E4C3C]'
                        : 'bg-[#e7e4dc] text-[#666e68]'
                    }`}
                  >
                    {pkg.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCreatePackage}
            className="lg:col-span-5 clay-card rounded-3xl p-6 space-y-4"
          >
            <h3 className="text-base font-display font-bold text-[#1f2622]">
              Add Meal Package
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#535c56] mb-1.5">
                Package Title
              </label>
              <input
                type="text"
                placeholder="e.g. Exam Week Boost"
                value={newPkgLabel}
                onChange={(e) => setNewPkgLabel(e.target.value)}
                className="clay-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#535c56] mb-1.5">
                Number of Meals
              </label>
              <input
                type="number"
                min={1}
                max={500}
                placeholder="e.g. 25"
                value={newPkgMeals}
                onChange={(e) => setNewPkgMeals(e.target.value)}
                className="clay-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#535c56] mb-1.5">
                Description
              </label>
              <input
                type="text"
                placeholder="Short description for sponsors"
                value={newPkgDesc}
                onChange={(e) => setNewPkgDesc(e.target.value)}
                className="clay-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            {pkgNotice && (
              <p className="text-xs font-semibold text-[#25614E]">{pkgNotice}</p>
            )}
            <button
              type="submit"
              className="clay-btn-primary w-full py-3 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Add Package to Sponsor Portal
            </button>
          </form>
        </div>
      )}

      {/* VOUCHER & REDEMPTION MONITORING TAB */}
      {activeTab === 'vouchers' && (
        <div className="clay-card rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-display font-bold text-[#1f2622]">
              Voucher & Redemption Monitoring
            </h2>
            <p className="text-xs text-[#768079]">
              Inspect active, redeemed, and expired vouchers across the campus
            </p>
          </div>
          <div className="overflow-x-auto border border-[#1f2622]/8 rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1f2622]/8 bg-[#faf7f0] text-xs text-[#768079]">
                  <th className="py-3 px-4 font-medium">Voucher Code</th>
                  <th className="py-3 px-4 font-medium">Student Alias</th>
                  <th className="py-3 px-4 font-medium">Pool</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Vendor</th>
                  <th className="py-3 px-4 font-medium text-right">Demo Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f2622]/6">
                {state.vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-[#faf7f0]/60">
                    <td className="py-3 px-4 font-mono-tabular text-xs font-semibold">{v.code}</td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-[#535c56]">
                      {v.studentAlias}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-[#535c56]">
                      {v.sponsorshipRef}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      <span
                        className={
                          v.status === 'redeemed'
                            ? 'text-[#25614E]'
                            : v.status === 'active'
                            ? 'text-[#E05D22]'
                            : 'text-red-700'
                        }
                      >
                        {v.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#535c56]">
                      {v.redeemedByVendorName ?? '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {v.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => expireVoucherForDemo(v.id)}
                          className="px-2.5 py-1 rounded-lg bg-[#fbf0d6] text-[#7A4F07] text-xs font-semibold hover:bg-[#f6e3b6] cursor-pointer"
                        >
                          Simulate Expire
                        </button>
                      ) : (
                        <span className="text-xs text-[#768079]">Locked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PLATFORM SETTINGS TAB */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="clay-card rounded-3xl p-6 sm:p-8 max-w-2xl space-y-5"
        >
          <div>
            <h2 className="text-lg font-display font-bold text-[#1f2622]">
              Platform Demo Settings
            </h2>
            <p className="text-xs text-[#768079]">
              Changes apply immediately across Sponsor pricing and Student voucher expiry windows
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#535c56] mb-1.5">
                Campus Program Name
              </label>
              <input
                type="text"
                value={campusName}
                onChange={(e) => setCampusName(e.target.value)}
                className="clay-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#535c56] mb-1.5">
                Standard Meal Price (NGN)
              </label>
              <input
                type="number"
                min={100}
                value={mealPrice}
                onChange={(e) => setMealPrice(e.target.value)}
                className="clay-input w-full rounded-xl px-4 py-2.5 text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#535c56] mb-1.5">
                Voucher Expiry Window (Hours)
              </label>
              <input
                type="number"
                min={1}
                max={168}
                value={expiryHours}
                onChange={(e) => setExpiryHours(e.target.value)}
                className="clay-input w-full rounded-xl px-4 py-2.5 text-sm font-mono-tabular"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#535c56] mb-1.5">
                Illustrative BTC / NGN Reference Rate
              </label>
              <input
                type="number"
                min={1000000}
                value={btcRate}
                onChange={(e) => setBtcRate(e.target.value)}
                className="clay-input w-full rounded-xl px-4 py-2.5 text-sm font-mono-tabular"
              />
            </div>
          </div>

          {settingsSaved && (
            <div className="rounded-xl bg-[#e4ede7] px-4 py-2.5 text-xs font-semibold text-[#1E4C3C]">
              Platform settings saved and applied to all portals.
            </div>
          )}

          <button
            type="submit"
            className="clay-btn-primary px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer"
          >
            Save Platform Settings
          </button>
        </form>
      )}
    </DashboardShell>
  );
};
