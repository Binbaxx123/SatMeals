import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Menu,
  QrCode,
  ShieldCheck,
  Store,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import { useSatsMeal } from '../context/SatsMealContext';
import { ClayHeroMealScene, SatsMealLogoMark } from './ClayIllustrations';
import { formatNgn, formatRelativeTime, formatSats } from '../utils/format';

export const LandingPage: React.FC = () => {
  const {
    state,
    totalMealsSponsored,
    totalMealsClaimed,
    totalMealsRedeemed,
    totalMealsRemaining,
    totalSponsorshipValueNgn,
    loginAsRole,
    openLogin,
  } = useSatsMeal();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const approvedVendors = state.vendors.filter((v) => v.status === 'approved');
  const approvedStudents = state.students.filter((s) => s.status === 'approved');

  return (
    <div className="min-h-screen bg-[#f6f3eb] text-[#1f2622]">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#f6f3eb]/90 backdrop-blur-md border-b border-[#1f2622]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 text-xl font-display font-extrabold tracking-tight text-[#1f2622] whitespace-nowrap shrink-0"
          >
            <SatsMealLogoMark className="w-8 h-8" />
            <span>SatsMeal</span>
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#535c56]">
            <a
              href="#how-it-works"
              className="hover:text-[#1f2622] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#roles"
              className="hover:text-[#1f2622] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Roles
            </a>
            <a
              href="#why-bitcoin"
              className="hover:text-[#1f2622] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Why Bitcoin
            </a>
            <a
              href="#transparency"
              className="hover:text-[#1f2622] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Transparency
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openLogin('sponsor')}
              className="clay-btn-primary px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Demo
            </button>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-xl bg-white border border-[#1f2622]/10 text-[#1f2622]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#1f2622]/8 bg-[#fdfcf8] px-4 py-4 flex flex-col gap-3">
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-[#1f2622] py-1.5"
            >
              How It Works
            </a>
            <a
              href="#roles"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-[#1f2622] py-1.5"
            >
              Roles
            </a>
            <a
              href="#why-bitcoin"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-[#1f2622] py-1.5"
            >
              Why Bitcoin
            </a>
            <a
              href="#transparency"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-[#1f2622] py-1.5"
            >
              Transparency
            </a>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
          <div className="clay-shell rounded-[32px] p-6 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-xs sm:text-sm font-medium text-[#535c56] mb-3">
                  Interactive Competition Prototype · Build locally, scale globally
                </p>
                <h1
                  className="font-display font-extrabold tracking-tight text-[#1f2622] text-balance leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
                >
                  Small sats. Real meals. Better futures.
                </h1>
                <p className="mt-5 text-base sm:text-lg text-[#535c56] leading-relaxed max-w-2xl">
                  University students across Nigeria face quiet daily food insecurity that disrupts
                  study and attendance. SatsMeal connects global sponsors directly to campus food
                  vendors using Bitcoin-inspired digital meal vouchers—protecting student dignity
                  while proving every single meal delivered.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => loginAsRole('sponsor')}
                    className="clay-btn-primary px-6 py-3.5 rounded-2xl text-sm sm:text-base font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Sponsor a Meal</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#how-it-works"
                    className="clay-btn-secondary px-6 py-3.5 rounded-2xl text-sm sm:text-base font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>See How It Works</span>
                  </a>
                </div>

                <div className="mt-7 pt-6 border-t border-[#1f2622]/8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#535c56]">
                  <span>{state.settings.campusName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    1 Meal = {formatNgn(state.settings.mealUnitPriceNgn)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Zero Student Identity Exposure</span>
                </div>
              </div>

              <div className="lg:col-span-5 flex items-center justify-center">
                <ClayHeroMealScene />
              </div>
            </div>
          </div>

          {/* 4-column Live Impact Strip directly below hero split */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="clay-tint-peach rounded-2xl p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#7A3413]">Total Meals Sponsored</p>
                <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                  {totalMealsSponsored.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[#6E442D] tabular-nums">
                  {formatNgn(totalSponsorshipValueNgn)} demo value
                </p>
              </div>
              <div className="clay-medallion w-11 h-11 rounded-2xl bg-[#E05D22] text-white flex items-center justify-center shrink-0">
                <Utensils className="w-5 h-5" />
              </div>
            </div>

            <div className="clay-tint-butter rounded-2xl p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#6E4D0E]">Available Pool Meals</p>
                <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                  {totalMealsRemaining.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[#6E5624] tabular-nums">
                  {totalMealsClaimed} claimed by students
                </p>
              </div>
              <div className="clay-medallion w-11 h-11 rounded-2xl bg-[#D9911E] text-white flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
            </div>

            <div className="clay-tint-sage rounded-2xl p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#1E4C3C]">Meals Redeemed</p>
                <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                  {totalMealsRedeemed.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[#2E5D4D]">
                  Verified by campus vendors
                </p>
              </div>
              <div className="clay-medallion w-11 h-11 rounded-2xl bg-[#25614E] text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <div className="clay-tint-sky rounded-2xl p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#1D4866]">Active Campus Network</p>
                <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                  {approvedVendors.length} Vendors
                </p>
                <p className="mt-1 text-xs text-[#2E546E] tabular-nums">
                  {approvedStudents.length} verified students
                </p>
              </div>
              <div className="clay-medallion w-11 h-11 rounded-2xl bg-[#3A6F93] text-white flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#E05D22]">End-to-End Meal Flow</p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-display font-bold text-[#1f2622] text-balance">
              Four coordinated steps from global sponsorship to a hot campus plate.
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: '01. Fund a Meal Pool',
                desc: 'Anyone anywhere chooses 5, 10, 20, 50, or a custom number of meals and completes a simulated Lightning invoice.',
                tone: 'clay-tint-peach',
              },
              {
                step: '02. Student Claims 1 Meal',
                desc: 'Approved students claim one meal at a time and receive a unique single-use QR voucher with a 24-hour expiry.',
                tone: 'clay-tint-butter',
              },
              {
                step: '03. Vendor Scans & Redeems',
                desc: 'Campus kitchens scan the student QR code or enter the voucher code. Duplicate or expired codes are rejected.',
                tone: 'clay-tint-sage',
              },
              {
                step: '04. Impact Updates Instantly',
                desc: 'Sponsors and administrators watch claimed and redeemed counts update in real time without seeing student names.',
                tone: 'clay-tint-sky',
              },
            ].map((item) => (
              <div key={item.step} className={`${item.tone} rounded-3xl p-6 flex flex-col justify-between`}>
                <div>
                  <h3 className="text-base font-display font-bold text-[#1f2622]">{item.step}</h3>
                  <p className="mt-2.5 text-sm text-[#434C46] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Role Explanations + Direct Demo Launchers */}
        <section id="roles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="clay-shell rounded-[32px] p-6 sm:p-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#25614E]">Interactive Role Portals</p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-display font-bold text-[#1f2622]">
                  Step into any role in the SatsMeal ecosystem.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openLogin('sponsor')}
                className="clay-btn-secondary px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
              >
                Choose Demo Account
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="clay-card rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-display font-bold text-[#1f2622]">For Sponsors</h3>
                  <p className="mt-2 text-sm text-[#535c56] leading-relaxed">
                    Diaspora supporters, alumni, and local donors fund meal packs in NGN with
                    illustrative BTC and satoshi conversions. Track claimed and redeemed meals
                    without ever accessing private student profiles.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsRole('sponsor')}
                  className="mt-6 clay-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Enter Sponsor Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="clay-card rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-display font-bold text-[#1f2622]">For Students</h3>
                  <p className="mt-2 text-sm text-[#535c56] leading-relaxed">
                    Verified university students browse pool availability, claim one meal at a
                    time, generate a unique QR voucher, and present it privately at participating
                    campus food stalls.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsRole('student')}
                  className="mt-6 clay-btn-sage px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Enter Student Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="clay-card rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-display font-bold text-[#1f2622]">For Campus Vendors</h3>
                  <p className="mt-2 text-sm text-[#535c56] leading-relaxed">
                    Trusted campus kitchens scan student QR codes via camera or enter fallback
                    codes to verify validity, serve meals immediately, and prevent duplicate
                    redemptions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsRole('vendor')}
                  className="mt-6 clay-btn-secondary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Enter Vendor Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Why Bitcoin / Lightning */}
        <section id="why-bitcoin" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 clay-tint-sage rounded-[32px] p-8 flex flex-col justify-between">
              <div>
                <div className="clay-medallion w-12 h-12 rounded-2xl bg-[#25614E] text-white flex items-center justify-center">
                  <Zap className="w-6 h-6" />
                </div>
                <h2 className="mt-5 text-2xl sm:text-3xl font-display font-bold text-[#1f2622] text-balance">
                  Why Bitcoin and Lightning fit micro-meal sponsorship.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#364940] leading-relaxed">
                  A single student lunch costs around {formatNgn(state.settings.mealUnitPriceNgn)} —
                  roughly{' '}
                  <span className="font-mono-tabular font-semibold">
                    {formatSats(
                      Math.round(
                        (state.settings.mealUnitPriceNgn / state.settings.btcNgnRate) * 100_000_000
                      )
                    )}
                  </span>
                  . Traditional cross-border transfers lose significant value to wire fees and
                  multi-day clearing delays, making small diaspora donations impractical.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white/80 rounded-2xl p-4 border border-[#25614E]/10">
                  <p className="text-sm font-display font-bold text-[#1f2622]">
                    Borderless Small Contributions
                  </p>
                  <p className="mt-1 text-xs text-[#475950] leading-relaxed">
                    Supporters in London, Lagos, or Toronto can sponsor 5 meals without minimum
                    wire thresholds.
                  </p>
                </div>
                <div className="bg-white/80 rounded-2xl p-4 border border-[#25614E]/10">
                  <p className="text-sm font-display font-bold text-[#1f2622]">
                    Instant Campus Allocation
                  </p>
                  <p className="mt-1 text-xs text-[#475950] leading-relaxed">
                    Simulated Lightning confirmations allocate meal entitlements directly into the
                    campus pool in seconds.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 clay-card rounded-[32px] p-8 flex flex-col justify-between">
              <div>
                <div className="clay-medallion w-12 h-12 rounded-2xl bg-[#E05D22] text-white flex items-center justify-center">
                  <Globe className="w-6 h-6" />
                </div>
                <h3 className="mt-5 text-xl font-display font-bold text-[#1f2622]">
                  Build locally, scale globally.
                </h3>
                <p className="mt-2.5 text-sm text-[#535c56] leading-relaxed">
                  Every campus starts with verified local food vendors and denominated meal units in
                  local currency, while opening sponsorship rails to supporters worldwide.
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[#1f2622]/8">
                <p className="text-xs font-medium text-[#768079]">
                  Prototype Transparency Note
                </p>
                <p className="mt-1 text-xs text-[#535c56] leading-relaxed">
                  This competition prototype simulates Lightning invoices and satoshi equivalents
                  locally in your browser. No real Bitcoin or fiat transactions occur.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Transparency & Accountability */}
        <section id="transparency" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="clay-card rounded-[32px] p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <div className="clay-medallion w-12 h-12 rounded-2xl bg-[#D9911E] text-white flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h2 className="mt-5 text-2xl sm:text-3xl font-display font-bold text-[#1f2622] text-balance">
                  Accountable to sponsors, private for students.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#535c56] leading-relaxed">
                  Sponsors receive exact proof of every meal funded, claimed, and redeemed at
                  approved campus stalls—while student names, matric numbers, and personal records
                  stay strictly hidden from sponsor and public views.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#1f2622]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#25614E] mt-0.5 shrink-0" />
                    <span>Unique sponsorship references and single-use voucher codes</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#25614E] mt-0.5 shrink-0" />
                    <span>Automatic prevention of duplicate claims or double redemption</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#25614E] mt-0.5 shrink-0" />
                    <span>Administrator vetting for every student and campus food vendor</span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-display font-bold text-[#1f2622]">
                    Live Public Impact Ledger (Privacy-Preserved)
                  </h3>
                  <span className="text-xs text-[#768079]">No student names shown</span>
                </div>
                <div className="overflow-x-auto border border-[#1f2622]/8 rounded-2xl bg-[#fdfcf8]">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#1f2622]/8 text-xs text-[#768079]">
                        <th className="py-3 px-4 font-medium">Reference</th>
                        <th className="py-3 px-4 font-medium">Sponsor</th>
                        <th className="py-3 px-4 font-medium text-right">Sponsored</th>
                        <th className="py-3 px-4 font-medium text-right">Redeemed</th>
                        <th className="py-3 px-4 font-medium text-right">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1f2622]/6">
                      {state.sponsorships.slice(0, 5).map((sp) => (
                        <tr key={sp.id} className="hover:bg-[#f6f3eb]/60 transition-colors">
                          <td className="py-3 px-4 font-mono-tabular text-xs font-medium text-[#1f2622]">
                            {sp.reference}
                          </td>
                          <td className="py-3 px-4 text-[#1f2622]">{sp.sponsorDisplayName}</td>
                          <td className="py-3 px-4 text-right font-mono-tabular text-[#1f2622]">
                            {sp.mealCount} meals
                          </td>
                          <td className="py-3 px-4 text-right font-mono-tabular text-[#25614E] font-medium">
                            {sp.mealsRedeemed} / {sp.mealCount}
                          </td>
                          <td className="py-3 px-4 text-right text-xs text-[#768079]">
                            {formatRelativeTime(sp.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
          <div className="clay-tint-peach rounded-[32px] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#1f2622] text-balance">
                Test the full Sponsor, Student, Vendor, and Admin workflow live.
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#5E3A24]">
                Sponsor a meal pack, claim a QR voucher as a student, scan or redeem it as a campus
                vendor, and inspect live impact updates.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => loginAsRole('sponsor')}
                className="clay-btn-primary px-6 py-3.5 rounded-2xl text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Sponsor a Meal
              </button>
              <button
                type="button"
                onClick={() => openLogin('admin')}
                className="clay-btn-secondary px-5 py-3.5 rounded-2xl text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Explore All Portals
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1f2622]/8 bg-[#fdfcf8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-[#535c56]">
          <div className="flex items-center gap-2.5">
            <SatsMealLogoMark className="w-6 h-6" />
            <span className="font-display font-bold text-[#1f2622]">SatsMeal</span>
            <span aria-hidden="true">·</span>
            <span>Fighting Student Hunger with Bitcoin</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>Competition Demo Prototype</span>
            <span aria-hidden="true">·</span>
            <span>Local Browser Simulation Only</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
