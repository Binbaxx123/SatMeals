import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Eye,
  HeartHandshake,
  History,
  LayoutDashboard,
  Lock,
  PlusCircle,
  QrCode,
  ShieldCheck,
  Utensils,
  Zap,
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
import { QRCodeSVG } from 'qrcode.react';
import { useSatsMeal } from '../context/SatsMealContext';
import { calculateBtcAndSats } from '../data/initialDemoData';
import { DemoPaymentMethod, Sponsorship } from '../types/satsmeal';
import { DashboardShell, NavTabItem } from './DashboardShell';
import { ClayWelcomeCharacter } from './ClayIllustrations';
import { formatBtc, formatDateTime, formatNgn, formatRelativeTime, formatSats } from '../utils/format';

type SponsorTab = 'overview' | 'sponsor-meals' | 'history' | 'public-impact';

export const SponsorPortal: React.FC = () => {
  const {
    state,
    session,
    totalMealsSponsored,
    totalMealsRedeemed,
    totalMealsRemaining,
    createSponsorship,
  } = useSatsMeal();

  const [activeTab, setActiveTab] = useState<SponsorTab>('overview');

  // Meal Sponsorship Builder State
  const activePackages = useMemo(
    () => state.mealPackages.filter((p) => p.active),
    [state.mealPackages]
  );
  const [selectedMealCount, setSelectedMealCount] = useState<number>(10);
  const [customMealInput, setCustomMealInput] = useState<string>('');
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<DemoPaymentMethod>(
    'Simulated Lightning Invoice'
  );
  const [sponsorshipNote, setSponsorshipNote] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  // Simulated Lightning Payment Modal State
  const [paymentStep, setPaymentStep] = useState<'idle' | 'invoice' | 'processing' | 'receipt'>(
    'idle'
  );
  const [pendingInvoiceCode, setPendingInvoiceCode] = useState<string>('');
  const [confirmedReceipt, setConfirmedReceipt] = useState<Sponsorship | null>(null);
  const [copiedInvoice, setCopiedInvoice] = useState<boolean>(false);

  const currentSponsor =
    state.sponsors.find((s) => s.id === session.userId) ?? state.sponsors[0];

  const mySponsorships = useMemo(
    () => state.sponsorships.filter((s) => s.sponsorId === currentSponsor.id),
    [state.sponsorships, currentSponsor.id]
  );

  const myStats = useMemo(() => {
    const sponsored = mySponsorships.reduce((sum, s) => sum + s.mealCount, 0);
    const claimed = mySponsorships.reduce((sum, s) => sum + s.mealsClaimed, 0);
    const redeemed = mySponsorships.reduce((sum, s) => sum + s.mealsRedeemed, 0);
    const remaining = Math.max(0, sponsored - claimed);
    const totalNgn = mySponsorships.reduce((sum, s) => sum + s.amountNgn, 0);
    const totalSats = mySponsorships.reduce((sum, s) => sum + s.satsEquivalent, 0);
    return { sponsored, claimed, redeemed, remaining, totalNgn, totalSats };
  }, [mySponsorships]);

  const effectiveMealCount = useMemo(() => {
    if (!isCustomMode) return selectedMealCount;
    const parsed = parseInt(customMealInput, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [isCustomMode, selectedMealCount, customMealInput]);

  const previewCostNgn = effectiveMealCount * state.settings.mealUnitPriceNgn;
  const previewCrypto = calculateBtcAndSats(previewCostNgn, state.settings.btcNgnRate);

  const chartData = useMemo(() => {
    return [...mySponsorships]
      .slice(0, 6)
      .reverse()
      .map((s) => ({
        name: s.reference.replace('SM-SP-2026-', '#'),
        Sponsored: s.mealCount,
        Claimed: s.mealsClaimed,
        Redeemed: s.mealsRedeemed,
      }));
  }, [mySponsorships]);

  const vendorImpactSummary = useMemo(() => {
    const counts = new Map<string, { vendorName: string; location: string; count: number }>();
    state.vendors
      .filter((v) => v.status === 'approved')
      .forEach((v) => {
        counts.set(v.id, { vendorName: v.businessName, location: v.campusLocation, count: 0 });
      });

    state.vouchers.forEach((v) => {
      if (v.status === 'redeemed' && v.redeemedByVendorId) {
        const current = counts.get(v.redeemedByVendorId);
        if (current) {
          current.count += 1;
        }
      }
    });

    return Array.from(counts.values());
  }, [state.vendors, state.vouchers]);

  const handleOpenInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (effectiveMealCount < 1 || effectiveMealCount > 500) {
      setFormError('Please select or enter between 1 and 500 meals.');
      return;
    }

    const demoCode = `DEMO-LN-INVOICE-${Date.now().toString().slice(-6)}-${effectiveMealCount}MEALS`;
    setPendingInvoiceCode(demoCode);
    setConfirmedReceipt(null);
    setCopiedInvoice(false);
    setPaymentStep('invoice');
  };

  const handleConfirmDemoPayment = () => {
    setPaymentStep('processing');
    window.setTimeout(() => {
      const created = createSponsorship({
        sponsorId: currentSponsor.id,
        mealCount: effectiveMealCount,
        paymentMethod,
        note: sponsorshipNote,
      });
      setConfirmedReceipt(created);
      setPaymentStep('receipt');
      setSponsorshipNote('');
    }, 850);
  };

  const handleCopyInvoice = () => {
    navigator.clipboard?.writeText(pendingInvoiceCode);
    setCopiedInvoice(true);
    window.setTimeout(() => setCopiedInvoice(false), 2000);
  };

  const navItems: NavTabItem[] = [
    { id: 'overview', label: 'Sponsor Dashboard', icon: LayoutDashboard },
    { id: 'sponsor-meals', label: 'Sponsor Meals', icon: PlusCircle },
    { id: 'history', label: 'Sponsorship History', icon: History },
    { id: 'public-impact', label: 'Public Impact View', icon: Eye },
  ];

  return (
    <DashboardShell
      roleLabel="Sponsor Portal"
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as SponsorTab)}
      navItems={navItems}
    >
      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Welcome Banner inspired by reference image 3 */}
          <div className="clay-tint-peach rounded-[28px] p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <ClayWelcomeCharacter variant="sponsor" />
              <div>
                <p className="text-xs font-semibold text-[#9A3F16]">
                  {currentSponsor.organization} · {currentSponsor.location}
                </p>
                <h2 className="mt-1 text-2xl font-display font-extrabold text-[#1f2622]">
                  Welcome back, {currentSponsor.name.split(' ')[0]}
                </h2>
                <p className="mt-1 text-sm text-[#5E3A24] max-w-xl">
                  Your contributions directly fund hot campus meals. Track every claimed and
                  redeemed meal below while keeping student identities completely private.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('sponsor-meals')}
              className="clay-btn-primary px-5 py-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Sponsor New Meals</span>
            </button>
          </div>

          {/* 4 KPI Cards + Total Value */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <div className="clay-tint-peach rounded-2xl p-5">
              <p className="text-xs font-medium text-[#7A3413]">My Meals Sponsored</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-[#1f2622] tabular-nums">
                {myStats.sponsored}
              </p>
              <p className="mt-1 text-xs text-[#6E442D] tabular-nums">
                {mySponsorships.length} contributions
              </p>
            </div>

            <div className="clay-tint-butter rounded-2xl p-5">
              <p className="text-xs font-medium text-[#6E4D0E]">Meals Claimed</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-[#1f2622] tabular-nums">
                {myStats.claimed}
              </p>
              <p className="mt-1 text-xs text-[#6E5624]">Vouchers issued to students</p>
            </div>

            <div className="clay-tint-sage rounded-2xl p-5">
              <p className="text-xs font-medium text-[#1E4C3C]">Meals Redeemed</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-[#1f2622] tabular-nums">
                {myStats.redeemed}
              </p>
              <p className="mt-1 text-xs text-[#2E5D4D]">Served by campus vendors</p>
            </div>

            <div className="clay-tint-sky rounded-2xl p-5">
              <p className="text-xs font-medium text-[#1D4866]">Remaining Meals</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-[#1f2622] tabular-nums">
                {myStats.remaining}
              </p>
              <p className="mt-1 text-xs text-[#2E546E]">Available in campus pool</p>
            </div>

            <div className="clay-card rounded-2xl p-5">
              <p className="text-xs font-medium text-[#535c56]">Total Sponsored (Demo)</p>
              <p className="mt-1.5 text-2xl font-display font-bold text-[#1f2622] tabular-nums">
                {formatNgn(myStats.totalNgn)}
              </p>
              <p className="mt-1 text-xs font-mono-tabular text-[#E05D22]">
                ≈ {formatSats(myStats.totalSats)}
              </p>
            </div>
          </div>

          {/* Chart + Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 clay-card rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-display font-bold text-[#1f2622]">
                    Sponsorship Impact Breakdown
                  </h3>
                  <p className="text-xs text-[#768079]">
                    Sponsored vs. claimed vs. redeemed per contribution
                  </p>
                </div>
              </div>

              {chartData.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E8E3D9" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#535c56' }} />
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
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-center bg-[#faf7f0] rounded-2xl p-6">
                  <p className="text-sm font-semibold text-[#1f2622]">No sponsorships yet</p>
                  <p className="mt-1 text-xs text-[#768079]">
                    Sponsor your first meal pack to see live claim and redemption charts.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sponsor-meals')}
                    className="mt-4 clay-btn-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Sponsor First Meal
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 clay-card rounded-3xl p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-display font-bold text-[#1f2622]">
                    Recent Anonymous Activity
                  </h3>
                  <p className="text-xs text-[#768079]">
                    Student private identities are never shown
                  </p>
                </div>
                <Lock className="w-4 h-4 text-[#25614E]" aria-hidden="true" />
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto max-h-64 pr-1">
                {state.activities
                  .filter((a) => a.type === 'sponsorship' || a.type === 'redemption' || a.type === 'claim')
                  .slice(0, 6)
                  .map((act) => (
                    <div
                      key={act.id}
                      className="rounded-2xl bg-[#faf7f0] border border-[#1f2622]/6 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-display font-bold text-[#1f2622]">
                          {act.title}
                        </p>
                        <span className="text-[11px] text-[#768079] shrink-0">
                          {formatRelativeTime(act.timestamp)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#535c56] leading-relaxed">{act.detail}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SPONSOR MEALS & SIMULATED LIGHTNING PAYMENT TAB */}
      {activeTab === 'sponsor-meals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleOpenInvoice}
            className="lg:col-span-7 clay-card rounded-3xl p-6 sm:p-8 space-y-6"
          >
            <div>
              <h2 className="text-xl font-display font-bold text-[#1f2622]">
                Select a Meal Sponsorship Package
              </h2>
              <p className="mt-1 text-sm text-[#535c56]">
                1 campus meal ={' '}
                <span className="font-mono-tabular font-semibold text-[#1f2622]">
                  {formatNgn(state.settings.mealUnitPriceNgn)}
                </span>{' '}
                (≈{' '}
                <span className="font-mono-tabular">
                  {formatSats(
                    calculateBtcAndSats(
                      state.settings.mealUnitPriceNgn,
                      state.settings.btcNgnRate
                    ).satsEquivalent
                  )}
                </span>
                )
              </p>
            </div>

            {/* Package Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activePackages.map((pkg) => {
                const selected = !isCustomMode && selectedMealCount === pkg.mealCount;
                const pkgCost = pkg.mealCount * state.settings.mealUnitPriceNgn;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      setIsCustomMode(false);
                      setSelectedMealCount(pkg.mealCount);
                      setFormError('');
                    }}
                    className={`rounded-2xl p-4 text-left border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#fbe5d4]/70 border-[#E05D22] shadow-sm'
                        : 'bg-[#faf7f0] border-[#1f2622]/8 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-display font-extrabold text-[#1f2622]">
                        {pkg.mealCount} Meals
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-[#E05D22]">
                        {formatNgn(pkgCost)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#25614E]">{pkg.label}</p>
                    <p className="mt-1 text-xs text-[#535c56] leading-relaxed">
                      {pkg.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Custom Meal Count */}
            <div className="pt-2 border-t border-[#1f2622]/8">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="custom-meals-input"
                  className="text-sm font-display font-bold text-[#1f2622]"
                >
                  Or Enter Custom Number of Meals
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomMode((v) => !v);
                    setFormError('');
                  }}
                  className="text-xs font-semibold text-[#E05D22] hover:underline cursor-pointer"
                >
                  {isCustomMode ? 'Use Preset Package' : 'Enter Custom Count'}
                </button>
              </div>
              <input
                id="custom-meals-input"
                type="number"
                min={1}
                max={500}
                placeholder="e.g. 12 meals"
                value={customMealInput}
                onFocus={() => setIsCustomMode(true)}
                onChange={(e) => {
                  setIsCustomMode(true);
                  setCustomMealInput(e.target.value);
                  setFormError('');
                }}
                className="clay-input w-full rounded-2xl px-4 py-3 text-sm font-mono-tabular text-[#1f2622]"
              />
            </div>

            {/* Payment Method */}
            <div>
              <p className="text-sm font-display font-bold text-[#1f2622] mb-2">
                Demo Payment Method
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    'Simulated Lightning Invoice',
                    'Demo Bitcoin On-Chain',
                    'Demo NGN-to-Sats Bridge',
                  ] as DemoPaymentMethod[]
                ).map((method) => {
                  const active = paymentMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`rounded-xl px-3 py-2.5 text-xs font-semibold border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#25614E] text-white border-[#25614E]'
                          : 'bg-[#faf7f0] text-[#1f2622] border-[#1f2622]/10 hover:bg-white'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dedication Note */}
            <div>
              <label
                htmlFor="sponsor-note"
                className="block text-sm font-display font-bold text-[#1f2622] mb-2"
              >
                Optional Dedication Note (Public Impact Ledger)
              </label>
              <input
                id="sponsor-note"
                type="text"
                maxLength={120}
                placeholder="e.g. Wishing ABU Zaria students strength during finals!"
                value={sponsorshipNote}
                onChange={(e) => setSponsorshipNote(e.target.value)}
                className="clay-input w-full rounded-2xl px-4 py-3 text-sm text-[#1f2622]"
              />
            </div>

            {formError && (
              <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-800">
                {formError}
              </div>
            )}

            <button
              type="submit"
              className="clay-btn-primary w-full py-3.5 rounded-2xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Generate Simulated Bitcoin Invoice</span>
            </button>
          </form>

          {/* Summary Sidebar */}
          <div className="lg:col-span-5 space-y-5">
            <div className="clay-tint-sage rounded-3xl p-6">
              <p className="text-xs font-semibold text-[#1E4C3C]">Sponsorship Summary</p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#364940]">Sponsor</span>
                  <span className="font-semibold text-[#1f2622]">{currentSponsor.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#364940]">Campus Pool</span>
                  <span className="font-semibold text-[#1f2622]">{state.settings.campusName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#364940]">Meals Funded</span>
                  <span className="font-mono-tabular font-bold text-[#1f2622]">
                    {effectiveMealCount} meals
                  </span>
                </div>
                <div className="pt-3 border-t border-[#25614E]/15 flex items-center justify-between">
                  <span className="font-semibold text-[#1f2622]">Total (NGN)</span>
                  <span className="text-xl font-display font-extrabold text-[#1f2622] tabular-nums">
                    {formatNgn(previewCostNgn)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#364940]">Illustrative Bitcoin</span>
                  <span className="font-mono-tabular font-semibold text-[#1E4C3C]">
                    {formatBtc(previewCrypto.btcEquivalent)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#364940]">Illustrative Satoshis</span>
                  <span className="font-mono-tabular font-semibold text-[#E05D22]">
                    {formatSats(previewCrypto.satsEquivalent)}
                  </span>
                </div>
              </div>
            </div>

            <div className="clay-card rounded-3xl p-6">
              <div className="flex items-center gap-2.5 text-[#1f2622]">
                <ShieldCheck className="w-5 h-5 text-[#25614E]" />
                <h3 className="text-sm font-display font-bold">Demo Simulation Guarantee</h3>
              </div>
              <p className="mt-2 text-xs text-[#535c56] leading-relaxed">
                Confirming the simulated invoice adds real interactive meal entitlements inside this
                demo prototype so you can immediately switch to the Student Portal and claim a QR
                voucher.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="clay-card rounded-3xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-display font-bold text-[#1f2622]">
                My Sponsorship History
              </h2>
              <p className="text-xs text-[#768079]">
                Every contribution creates a unique reference and allocates traceable meal units
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('sponsor-meals')}
              className="clay-btn-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer self-start sm:self-auto"
            >
              Add Sponsorship
            </button>
          </div>

          <div className="overflow-x-auto border border-[#1f2622]/8 rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1f2622]/8 bg-[#faf7f0] text-xs text-[#768079]">
                  <th className="py-3 px-4 font-medium">Reference</th>
                  <th className="py-3 px-4 font-medium">Method</th>
                  <th className="py-3 px-4 font-medium text-right">Meals</th>
                  <th className="py-3 px-4 font-medium text-right">Claimed</th>
                  <th className="py-3 px-4 font-medium text-right">Redeemed</th>
                  <th className="py-3 px-4 font-medium text-right">Amount (NGN / Sats)</th>
                  <th className="py-3 px-4 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f2622]/6">
                {mySponsorships.map((sp) => (
                  <tr key={sp.id} className="hover:bg-[#faf7f0]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-mono-tabular text-xs font-semibold text-[#1f2622]">
                        {sp.reference}
                      </p>
                      <p className="text-xs text-[#768079] truncate max-w-[200px]">{sp.note}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#535c56]">{sp.paymentMethod}</td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold">
                      {sp.mealCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular text-[#B57214]">
                      {sp.mealsClaimed}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular text-[#25614E] font-semibold">
                      {sp.mealsRedeemed}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <p className="font-mono-tabular text-xs font-semibold text-[#1f2622]">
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

      {/* PUBLIC-FRIENDLY IMPACT VIEW (PRIVACY PRESERVING) */}
      {activeTab === 'public-impact' && (
        <div className="space-y-6">
          <div className="clay-tint-sage rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#1E4C3C]">
                Public Impact Report · Privacy-Preserving Ledger
              </p>
              <h2 className="mt-1 text-2xl font-display font-bold text-[#1f2622]">
                Campus Meal Transparency Without Student Exposure
              </h2>
              <p className="mt-1 text-sm text-[#364940] max-w-2xl">
                This public-friendly view confirms total meals funded, pool availability, and
                campus food stall redemptions. Student names, emails, and matric numbers are
                strictly excluded.
              </p>
            </div>
            <div className="clay-card rounded-2xl px-5 py-3.5 shrink-0">
              <p className="text-xs text-[#768079]">Platform Fulfillment</p>
              <p className="text-xl font-display font-extrabold text-[#25614E] tabular-nums">
                {totalMealsSponsored > 0
                  ? Math.round((totalMealsRedeemed / totalMealsSponsored) * 100)
                  : 0}
                % Redeemed
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="clay-card rounded-2xl p-5">
              <p className="text-xs text-[#768079]">Campus Meals Funded</p>
              <p className="mt-1 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                {totalMealsSponsored}
              </p>
            </div>
            <div className="clay-card rounded-2xl p-5">
              <p className="text-xs text-[#768079]">Meals Available to Claim</p>
              <p className="mt-1 text-3xl font-display font-bold text-[#E05D22] tabular-nums">
                {totalMealsRemaining}
              </p>
            </div>
            <div className="clay-card rounded-2xl p-5">
              <p className="text-xs text-[#768079]">Verified Meals Served</p>
              <p className="mt-1 text-3xl font-display font-bold text-[#25614E] tabular-nums">
                {totalMealsRedeemed}
              </p>
            </div>
          </div>

          <div className="clay-card rounded-3xl p-6">
            <h3 className="text-base font-display font-bold text-[#1f2622] mb-4">
              Meals Delivered by Approved Campus Vendors
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {vendorImpactSummary.map((v) => (
                <div
                  key={v.vendorName}
                  className="rounded-2xl bg-[#faf7f0] border border-[#1f2622]/8 p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-display font-bold text-[#1f2622] truncate">
                      {v.vendorName}
                    </p>
                    <p className="text-xs text-[#768079] truncate">{v.location}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-display font-extrabold text-[#25614E] tabular-nums">
                      {v.count}
                    </p>
                    <p className="text-[11px] text-[#768079]">meals</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SIMULATED LIGHTNING PAYMENT MODAL */}
      {paymentStep !== 'idle' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-payment-title"
        >
          <div className="clay-shell rounded-[32px] max-w-lg w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
            {/* Mandatory Demo Banner */}
            <div className="rounded-2xl bg-[#fbf0d6] border border-[#D9911E]/35 px-4 py-2.5 text-center text-xs font-display font-bold text-[#7A4F07] mb-5">
              DEMO PAYMENT — NO REAL BITCOIN TRANSACTION
            </div>

            {paymentStep === 'invoice' && (
              <div className="space-y-5">
                <div className="text-center">
                  <h2
                    id="demo-payment-title"
                    className="text-xl font-display font-extrabold text-[#1f2622]"
                  >
                    {paymentMethod}
                  </h2>
                  <p className="mt-1 text-xs text-[#535c56]">
                    Awaiting Demo Confirmation · {effectiveMealCount} Campus Meals
                  </p>
                </div>

                <div className="clay-card rounded-3xl p-5 flex flex-col items-center">
                  <div className="p-3 bg-white rounded-2xl border border-[#1f2622]/8">
                    <QRCodeSVG value={pendingInvoiceCode} size={168} fgColor="#1f2622" />
                  </div>
                  <div className="mt-4 text-center">
                    <p className="text-2xl font-display font-extrabold text-[#1f2622] tabular-nums">
                      {formatNgn(previewCostNgn)}
                    </p>
                    <p className="mt-0.5 font-mono-tabular text-xs font-semibold text-[#E05D22]">
                      {formatSats(previewCrypto.satsEquivalent)} · {formatBtc(previewCrypto.btcEquivalent)}
                    </p>
                  </div>

                  <div className="mt-4 w-full flex items-center gap-2 bg-[#faf7f0] border border-[#1f2622]/10 rounded-xl px-3 py-2">
                    <code className="text-[11px] font-mono-tabular text-[#535c56] truncate flex-1">
                      {pendingInvoiceCode}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyInvoice}
                      className="text-xs font-semibold text-[#E05D22] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedInvoice ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentStep('idle')}
                    className="clay-btn-secondary flex-1 py-3 rounded-2xl text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDemoPayment}
                    className="clay-btn-primary flex-1 py-3 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Confirm Demo Payment</span>
                  </button>
                </div>
              </div>
            )}

            {paymentStep === 'processing' && (
              <div className="py-12 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-[#fbe5d4] text-[#E05D22] flex items-center justify-center animate-bounce">
                  <Zap className="w-8 h-8" />
                </div>
                <h3 className="mt-5 text-lg font-display font-bold text-[#1f2622]">
                  Simulating Payment Confirmation...
                </h3>
                <p className="mt-1.5 text-sm text-[#535c56]">
                  Allocating {effectiveMealCount} meal entitlements into the campus pool.
                </p>
              </div>
            )}

            {paymentStep === 'receipt' && confirmedReceipt && (
              <div className="space-y-5">
                <div className="flex flex-col items-center text-center">
                  <div className="clay-medallion w-14 h-14 rounded-2xl bg-[#25614E] text-white flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h2 className="mt-4 text-xl font-display font-extrabold text-[#1f2622]">
                    Demo Sponsorship Confirmed
                  </h2>
                  <p className="mt-1 text-sm text-[#535c56]">
                    {confirmedReceipt.mealCount} meals have been added to the campus pool.
                  </p>
                </div>

                <div className="clay-card rounded-2xl p-5 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Sponsorship Reference</span>
                    <span className="font-mono-tabular font-bold text-[#1f2622]">
                      {confirmedReceipt.reference}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Status</span>
                    <span className="font-semibold text-[#25614E]">
                      Completed (Simulated Demo)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Amount (NGN)</span>
                    <span className="font-mono-tabular font-bold text-[#1f2622]">
                      {formatNgn(confirmedReceipt.amountNgn)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Illustrative Sats / BTC</span>
                    <span className="font-mono-tabular text-[#1f2622]">
                      {formatSats(confirmedReceipt.satsEquivalent)} ({formatBtc(confirmedReceipt.btcEquivalent)})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Payment Method</span>
                    <span className="text-[#1f2622]">{confirmedReceipt.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Timestamp</span>
                    <span className="text-[#1f2622]">
                      {formatDateTime(confirmedReceipt.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#e4ede7] px-4 py-3 text-xs text-[#1E4C3C] flex items-center gap-2">
                  <QrCode className="w-4 h-4 shrink-0" />
                  <span>
                    Students can now claim these {confirmedReceipt.mealCount} meals immediately in
                    the Student Portal.
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentStep('idle');
                      setActiveTab('overview');
                    }}
                    className="clay-btn-primary flex-1 py-3 rounded-2xl text-sm font-semibold cursor-pointer"
                  >
                    View Sponsor Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStep('idle')}
                    className="clay-btn-secondary flex-1 py-3 rounded-2xl text-sm font-semibold cursor-pointer"
                  >
                    Sponsor Another Pack
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
