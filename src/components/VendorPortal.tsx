import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  History,
  LayoutDashboard,
  QrCode,
  Search,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import jsQR from 'jsqr';
import { useSatsMeal } from '../context/SatsMealContext';
import { VoucherVerificationResult } from '../types/satsmeal';
import { DashboardShell, NavTabItem } from './DashboardShell';
import { ClayWelcomeCharacter } from './ClayIllustrations';
import { formatDateTime, formatNgn, formatRelativeTime, isToday } from '../utils/format';

type VendorTab = 'overview' | 'scanner' | 'history';

export const VendorPortal: React.FC = () => {
  const { state, session, verifyVoucher, redeemVoucher } = useSatsMeal();

  const [activeTab, setActiveTab] = useState<VendorTab>('scanner');
  const [codeInput, setCodeInput] = useState<string>('');
  const [verification, setVerification] = useState<VoucherVerificationResult | null>(null);
  const [redemptionSuccess, setRedemptionSuccess] = useState<string>('');
  const [redemptionError, setRedemptionError] = useState<string>('');
  const [historyFilter, setHistoryFilter] = useState<string>('');

  // Camera QR Scanner state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const currentVendor =
    state.vendors.find((v) => v.id === session.userId) ?? state.vendors[0];

  const myRedemptions = useMemo(
    () =>
      state.vouchers.filter(
        (v) => v.status === 'redeemed' && v.redeemedByVendorId === currentVendor.id
      ),
    [state.vouchers, currentVendor.id]
  );

  const redeemedTodayCount = useMemo(
    () => myRedemptions.filter((v) => isToday(v.redeemedAt)).length,
    [myRedemptions]
  );

  const pendingCampusVouchers = useMemo(
    () => state.vouchers.filter((v) => v.status === 'active'),
    [state.vouchers]
  );

  const sampleRedeemedVoucher = useMemo(
    () => state.vouchers.find((v) => v.status === 'redeemed'),
    [state.vouchers]
  );

  const sampleExpiredVoucher = useMemo(
    () => state.vouchers.find((v) => v.status === 'expired'),
    [state.vouchers]
  );

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleRunVerify = (raw: string) => {
    setRedemptionSuccess('');
    setRedemptionError('');
    const result = verifyVoucher(raw);
    setVerification(result);
  };

  const startCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera access is unavailable in this browser context. Use manual code entry or quick demo test codes below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      window.setTimeout(() => {
        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});

        const scanFrame = () => {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          if (!video || !canvas || !streamRef.current) return;

          if (video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const decoded = jsQR(imgData.data, imgData.width, imgData.height);
              if (decoded && decoded.data) {
                const scannedCode = decoded.data.trim().toUpperCase();
                setCodeInput(scannedCode);
                handleRunVerify(scannedCode);
                stopCamera();
                return;
              }
            }
          }
          rafRef.current = requestAnimationFrame(scanFrame);
        };

        rafRef.current = requestAnimationFrame(scanFrame);
      }, 100);
    } catch {
      setCameraError(
        'Camera permission was denied or no camera device was detected. Use manual code entry below.'
      );
      stopCamera();
    }
  };

  const handleConfirmRedemption = () => {
    if (!verification || verification.outcome !== 'valid') return;
    const res = redeemVoucher(verification.voucher.code, currentVendor.id);
    if (res.ok) {
      setRedemptionSuccess(
        `Redeemed ${res.voucher.code}! ${formatNgn(res.voucher.valueNgn)} credited to ${currentVendor.businessName} and sponsor impact updated.`
      );
      setVerification(verifyVoucher(res.voucher.code));
    } else {
      setRedemptionError(res.error);
    }
  };

  const filteredHistory = useMemo(() => {
    const q = historyFilter.trim().toLowerCase();
    if (!q) return myRedemptions;
    return myRedemptions.filter(
      (v) =>
        v.code.toLowerCase().includes(q) ||
        v.studentAlias.toLowerCase().includes(q) ||
        v.sponsorshipRef.toLowerCase().includes(q)
    );
  }, [myRedemptions, historyFilter]);

  const navItems: NavTabItem[] = [
    { id: 'scanner', label: 'Scan & Redeem', icon: QrCode },
    { id: 'overview', label: 'Vendor Dashboard', icon: LayoutDashboard },
    { id: 'history', label: 'Redemption History', icon: History },
  ];

  return (
    <DashboardShell
      roleLabel="Vendor Portal"
      activeTab={activeTab}
      onTabChange={(id) => {
        if (id !== 'scanner') stopCamera();
        setActiveTab(id as VendorTab);
      }}
      navItems={navItems}
    >
      {/* Approval Warning for pending vendor */}
      {currentVendor.status !== 'approved' && (
        <div className="mb-6 clay-tint-butter rounded-2xl p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#8B5A0C] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-display font-bold text-[#1f2622]">
              Vendor Status: {currentVendor.status.toUpperCase()}
            </p>
            <p className="mt-1 text-xs text-[#6E5624]">
              Only approved campus vendors can redeem vouchers. Switch to the Admin Portal to
              approve {currentVendor.businessName}, or switch to an approved vendor in the header.
            </p>
          </div>
        </div>
      )}

      {/* SCANNER & VERIFICATION TAB */}
      {activeTab === 'scanner' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Camera + Manual Input */}
          <div className="lg:col-span-6 clay-card rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-display font-bold text-[#1f2622]">
                  Verify & Redeem Meal Voucher
                </h2>
                <p className="text-xs text-[#768079]">
                  Scan student QR code with your camera or enter the voucher string manually
                </p>
              </div>
              <button
                type="button"
                onClick={cameraActive ? stopCamera : startCamera}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  cameraActive ? 'clay-btn-secondary' : 'clay-btn-sage'
                }`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="w-4 h-4" />
                    <span>Stop Camera</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    <span>Scan QR Camera</span>
                  </>
                )}
              </button>
            </div>

            {cameraActive && (
              <div className="rounded-2xl overflow-hidden bg-[#1f2622] relative">
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className="w-full h-60 object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
                <div className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-xs py-2 px-3 text-center">
                  Point camera at a student SatsMeal QR voucher
                </div>
              </div>
            )}

            {cameraError && (
              <div className="rounded-2xl bg-[#fbf0d6] border border-[#D9911E]/30 px-4 py-3 text-xs text-[#6E4D0E]">
                {cameraError}
              </div>
            )}

            {/* Manual Fallback Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRunVerify(codeInput);
              }}
              className="space-y-3"
            >
              <label
                htmlFor="manual-voucher-code"
                className="block text-xs font-semibold text-[#535c56]"
              >
                Manual Voucher Code Entry
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="manual-voucher-code"
                  type="text"
                  placeholder="e.g. SATS-8842-LIVE"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  className="clay-input flex-1 rounded-2xl px-4 py-3 text-sm font-mono-tabular uppercase text-[#1f2622]"
                />
                <button
                  type="submit"
                  className="clay-btn-primary px-5 py-3 rounded-2xl text-sm font-semibold whitespace-nowrap cursor-pointer"
                >
                  Verify Code
                </button>
              </div>
            </form>

            {/* Quick Presenter Test Helpers */}
            <div className="pt-4 border-t border-[#1f2622]/8 space-y-2.5">
              <p className="text-xs font-semibold text-[#535c56]">
                Quick Demo Test Codes (Click to Load & Verify)
              </p>
              <div className="flex flex-wrap gap-2">
                {pendingCampusVouchers.slice(0, 2).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setCodeInput(v.code);
                      handleRunVerify(v.code);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#e4ede7] text-[#1E4C3C] hover:bg-[#d5e4da] text-xs font-mono-tabular font-semibold cursor-pointer"
                  >
                    Valid: {v.code}
                  </button>
                ))}
                {sampleRedeemedVoucher && (
                  <button
                    type="button"
                    onClick={() => {
                      setCodeInput(sampleRedeemedVoucher.code);
                      handleRunVerify(sampleRedeemedVoucher.code);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-red-50 text-red-800 hover:bg-red-100 text-xs font-mono-tabular font-semibold cursor-pointer"
                  >
                    Used: {sampleRedeemedVoucher.code}
                  </button>
                )}
                {sampleExpiredVoucher && (
                  <button
                    type="button"
                    onClick={() => {
                      setCodeInput(sampleExpiredVoucher.code);
                      handleRunVerify(sampleExpiredVoucher.code);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#fbf0d6] text-[#7A4F07] hover:bg-[#f6e4b8] text-xs font-mono-tabular font-semibold cursor-pointer"
                  >
                    Expired: {sampleExpiredVoucher.code}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Verification Result & Redeem Action */}
          <div className="lg:col-span-6 space-y-5">
            {redemptionSuccess && (
              <div className="clay-tint-sage rounded-3xl p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#25614E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-display font-bold text-[#1E4C3C]">
                    Meal Voucher Redeemed
                  </p>
                  <p className="mt-1 text-xs text-[#2E5D4D]">{redemptionSuccess}</p>
                </div>
              </div>
            )}

            {redemptionError && (
              <div className="rounded-3xl bg-red-50 border border-red-200 p-5 flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-display font-bold text-red-900">
                    Redemption Blocked
                  </p>
                  <p className="mt-1 text-xs text-red-800">{redemptionError}</p>
                </div>
              </div>
            )}

            {!verification ? (
              <div className="clay-card rounded-3xl p-8 text-center space-y-3">
                <QrCode className="w-10 h-10 text-[#969E98] mx-auto" />
                <h3 className="text-base font-display font-bold text-[#1f2622]">
                  Awaiting Voucher Verification
                </h3>
                <p className="text-xs text-[#768079] max-w-sm mx-auto">
                  Scan a student QR voucher or pick a quick demo code on the left to inspect
                  validity before serving the meal.
                </p>
              </div>
            ) : verification.outcome === 'valid' ? (
              <div className="clay-tint-sage rounded-3xl p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <div className="clay-medallion w-11 h-11 rounded-2xl bg-[#25614E] text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#1E4C3C]">VOUCHER VERIFIED VALID</p>
                    <h3 className="text-xl font-mono-tabular font-extrabold text-[#1f2622]">
                      {verification.voucher.code}
                    </h3>
                    <p className="mt-1 text-xs text-[#2E5D4D]">{verification.message}</p>
                  </div>
                </div>

                <div className="clay-card rounded-2xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Entitlement</span>
                    <span className="font-semibold text-[#1f2622]">
                      {verification.voucher.mealLabel}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Meal Value</span>
                    <span className="font-mono-tabular font-bold text-[#1f2622]">
                      {formatNgn(verification.voucher.valueNgn)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Student Alias</span>
                    <span className="font-mono-tabular text-[#1f2622]">
                      {verification.voucher.studentAlias}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#768079]">Pool Reference</span>
                    <span className="font-mono-tabular text-[#1f2622]">
                      {verification.voucher.sponsorshipRef}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={currentVendor.status !== 'approved'}
                  onClick={handleConfirmRedemption}
                  className={`w-full py-3.5 rounded-2xl text-sm font-semibold ${
                    currentVendor.status === 'approved'
                      ? 'clay-btn-primary cursor-pointer'
                      : 'bg-[#d9dfd9] text-[#667069] cursor-not-allowed'
                  }`}
                >
                  Redeem Meal Voucher Now
                </button>
              </div>
            ) : (
              <div className="rounded-3xl bg-red-50 border border-red-200 p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-red-700">
                      {verification.outcome === 'already_redeemed'
                        ? 'REJECTED · ALREADY REDEEMED'
                        : verification.outcome === 'expired'
                        ? 'REJECTED · VOUCHER EXPIRED'
                        : 'REJECTED · INVALID VOUCHER'}
                    </p>
                    <h3 className="text-lg font-display font-bold text-red-950">
                      Do Not Serve — Voucher Invalid
                    </h3>
                    <p className="mt-1 text-xs text-red-800">{verification.message}</p>
                  </div>
                </div>

                {'voucher' in verification && (
                  <div className="bg-white rounded-2xl p-4 border border-red-200 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#768079]">Code</span>
                      <span className="font-mono-tabular font-bold text-[#1f2622]">
                        {verification.voucher.code}
                      </span>
                    </div>
                    {verification.voucher.redeemedAt && (
                      <div className="flex justify-between">
                        <span className="text-[#768079]">Redeemed At</span>
                        <span className="text-[#1f2622]">
                          {formatDateTime(verification.voucher.redeemedAt)}
                        </span>
                      </div>
                    )}
                    {verification.voucher.redeemedByVendorName && (
                      <div className="flex justify-between">
                        <span className="text-[#768079]">Redeemed By</span>
                        <span className="text-[#1f2622]">
                          {verification.voucher.redeemedByVendorName}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VENDOR DASHBOARD OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="clay-tint-butter rounded-[28px] p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <ClayWelcomeCharacter variant="vendor" />
              <div>
                <p className="text-xs font-semibold text-[#6E4D0E]">
                  {currentVendor.campusLocation} · {currentVendor.cuisineType}
                </p>
                <h2 className="mt-1 text-2xl font-display font-extrabold text-[#1f2622]">
                  {currentVendor.businessName}
                </h2>
                <p className="mt-1 text-sm text-[#5E471A] max-w-xl">
                  Managed by {currentVendor.ownerName}. Scan student vouchers to serve meals and
                  record instant campus settlement totals.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('scanner')}
              className="clay-btn-primary px-5 py-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>Open Voucher Scanner</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="clay-tint-sage rounded-2xl p-5">
              <p className="text-xs font-medium text-[#1E4C3C]">Meals Redeemed Today</p>
              <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                {redeemedTodayCount}
              </p>
              <p className="mt-1 text-xs text-[#2E5D4D]">Served at your stall today</p>
            </div>
            <div className="clay-tint-peach rounded-2xl p-5">
              <p className="text-xs font-medium text-[#7A3413]">Total Redemptions</p>
              <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                {myRedemptions.length}
              </p>
              <p className="mt-1 text-xs text-[#6E442D]">All-time verified meals</p>
            </div>
            <div className="clay-tint-butter rounded-2xl p-5">
              <p className="text-xs font-medium text-[#6E4D0E]">Pending Campus Vouchers</p>
              <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                {pendingCampusVouchers.length}
              </p>
              <p className="mt-1 text-xs text-[#6E5624]">Active student QR codes</p>
            </div>
            <div className="clay-tint-sky rounded-2xl p-5">
              <p className="text-xs font-medium text-[#1D4866]">Demo Settlement Total</p>
              <p className="mt-1.5 text-3xl font-display font-bold text-[#1f2622] tabular-nums">
                {formatNgn(myRedemptions.reduce((sum, r) => sum + r.valueNgn, 0))}
              </p>
              <p className="mt-1 text-xs text-[#2E546E]">Simulated vendor payout</p>
            </div>
          </div>

          <div className="clay-card rounded-3xl p-6">
            <h3 className="text-base font-display font-bold text-[#1f2622] mb-4">
              Recent Campus Vendor Activity
            </h3>
            <div className="space-y-2.5">
              {myRedemptions.slice(0, 5).map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl bg-[#faf7f0] border border-[#1f2622]/6 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-mono-tabular font-bold text-[#1f2622]">{v.code}</p>
                    <p className="text-xs text-[#535c56]">
                      {v.studentAlias} · Pool {v.sponsorshipRef}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono-tabular font-bold text-[#25614E]">
                      {formatNgn(v.valueNgn)}
                    </p>
                    <p className="text-[11px] text-[#768079]">
                      {v.redeemedAt ? formatRelativeTime(v.redeemedAt) : ''}
                    </p>
                  </div>
                </div>
              ))}
              {myRedemptions.length === 0 && (
                <p className="text-sm text-[#768079] py-4 text-center">
                  No redemptions recorded for this vendor yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* REDEMPTION HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="clay-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-bold text-[#1f2622]">
                Vendor Redemption History
              </h2>
              <p className="text-xs text-[#768079]">
                Complete log of verified meals served at {currentVendor.businessName}
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#768079] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search voucher code..."
                value={historyFilter}
                onChange={(e) => setHistoryFilter(e.target.value)}
                className="clay-input w-full rounded-xl pl-9 pr-3 py-2 text-xs text-[#1f2622]"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-[#1f2622]/8 rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1f2622]/8 bg-[#faf7f0] text-xs text-[#768079]">
                  <th className="py-3 px-4 font-medium">Voucher Code</th>
                  <th className="py-3 px-4 font-medium">Student Alias</th>
                  <th className="py-3 px-4 font-medium">Sponsorship Pool</th>
                  <th className="py-3 px-4 font-medium text-right">Value</th>
                  <th className="py-3 px-4 font-medium text-right">Redeemed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f2622]/6">
                {filteredHistory.map((v) => (
                  <tr key={v.id} className="hover:bg-[#faf7f0]/60">
                    <td className="py-3 px-4 font-mono-tabular text-xs font-semibold text-[#1f2622]">
                      {v.code}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-[#535c56]">
                      {v.studentAlias}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-[#535c56]">
                      {v.sponsorshipRef}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-xs font-semibold text-[#25614E]">
                      {formatNgn(v.valueNgn)}
                    </td>
                    <td className="py-3 px-4 text-right text-xs text-[#768079]">
                      {v.redeemedAt ? formatDateTime(v.redeemedAt) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
