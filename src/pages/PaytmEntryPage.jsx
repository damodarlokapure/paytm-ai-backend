import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CircleUser,
  QrCode,
  ReceiptText,
  Store,
  Volume2,
  Wallet,
} from 'lucide-react';
import AppHeader from '../components/AppHeader.jsx';
import BottomNavigation from '../components/BottomNavigation.jsx';
import MerchantServiceCard from '../components/MerchantServiceCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';
import { formatINR } from '../services/bizKavachService.js';

export default function PaytmEntryPage() {
  const navigate = useNavigate();
  const { state, isLoading, error, retryLoad } = useBizKavachStore();
  const { merchantProfile } = state;
  const [infoToast, setInfoToast] = useState('');

  const activeClaim = state.claims[0];

  const handleShortcut = (label) => {
    setInfoToast(`${label} is part of Paytm for Business.`);
    setTimeout(() => setInfoToast(''), 2500);
  };

  return (
    <>
      <AppHeader
        variant="navy"
        kicker="Merchant App"
        title={`Good morning, ${merchantProfile.ownerName}`}
        leftSlot={
          <div
            className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-title-sm shrink-0"
            aria-hidden="true"
          >
            <span>{merchantProfile.initials}</span>
          </div>
        }
        rightSlot={
          <>
            <button
              type="button"
              onClick={() =>
                navigate(`/merchant/claims/${activeClaim?.id || 'CLM-1001'}/status`)
              }
              aria-label="Notifications"
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-secondary hover:bg-surface/10 relative"
            >
              <Bell className="w-[22px] h-[22px]" aria-hidden="true" />
              <span className="w-2 h-2 rounded-full bg-primary absolute top-2.5 right-2.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/merchant/onboarding')}
              aria-label="Merchant profile"
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-secondary hover:bg-surface/10"
            >
              <CircleUser className="w-[22px] h-[22px]" aria-hidden="true" />
            </button>
          </>
        }
      />

      <main className="flex-1 p-lg flex flex-col gap-lg pb-3xl">
        {isLoading && <LoadingStateCard message="Loading merchant home..." />}
        {!isLoading && error && <ErrorStateCard message={error} onRetry={retryLoad} />}
        {infoToast && (
          <div className="bg-primary-container border border-primary/40 rounded-lg px-md py-sm font-label text-label-sm text-on-primary-container">
            {infoToast}
          </div>
        )}

        {/* Compact Merchant Welcome & Today's Settlement Summary */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                {merchantProfile.businessName} ·{' '}
                {merchantProfile.location.split(',')[0]}
              </p>
              <p className="font-figure text-figure-md text-secondary tabular-nums mt-xs">
                {formatINR(merchantProfile.todaysCollections)}
              </p>
              <p className="font-body text-body-sm text-on-surface-secondary">
                Today&apos;s UPI collections ({merchantProfile.todaysPaymentsCount} payments)
              </p>
            </div>
            <div className="w-11 h-11 rounded-lg bg-surface-subtle text-secondary flex items-center justify-center">
              <Store className="w-6 h-6" aria-hidden="true" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-sm pt-md border-t border-outline">
            <button
              type="button"
              onClick={() => handleShortcut('Merchant QR Code')}
              className="flex flex-col items-center gap-xs py-xs text-center hover:bg-surface-canvas rounded transition-colors"
            >
              <QrCode className="w-5 h-5 text-secondary" aria-hidden="true" />
              <span className="font-label text-label-sm text-on-surface-secondary">
                Show QR
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleShortcut('UPI Settlements')}
              className="flex flex-col items-center gap-xs py-xs text-center border-x border-outline hover:bg-surface-canvas transition-colors"
            >
              <ReceiptText className="w-5 h-5 text-secondary" aria-hidden="true" />
              <span className="font-label text-label-sm text-on-surface-secondary">
                Settlements
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/merchant/inventory')}
              className="flex flex-col items-center gap-xs py-xs text-center hover:bg-surface-canvas rounded transition-colors"
            >
              <BarChart3 className="w-5 h-5 text-secondary" aria-hidden="true" />
              <span className="font-label text-label-sm text-on-surface-secondary">
                Reports
              </span>
            </button>
          </div>
        </section>

        {/* Native BizKavach Service Tile */}
        <section aria-labelledby="bizkavach-heading">
          <div className="flex items-center justify-between mb-sm">
            <h2
              id="bizkavach-heading"
              className="font-title text-title-sm text-secondary"
            >
              Business Services
            </h2>
            <StatusBadge label="New feature" tone="primary" />
          </div>

          <MerchantServiceCard onExplore={() => navigate('/merchant/onboarding')} />
        </section>

        {/* Other Merchant Services (Contextual Native Feel) */}
        <section className="flex flex-col gap-sm">
          <h2 className="font-title text-title-sm text-secondary">
            More for your shop
          </h2>
          <div className="grid grid-cols-2 gap-md">
            <button
              type="button"
              onClick={() => handleShortcut('Paytm Soundbox')}
              className="bg-surface rounded-lg border border-outline p-md flex items-center gap-md text-left hover:border-outline-strong transition-colors"
            >
              <div className="w-9 h-9 rounded bg-surface-subtle text-secondary flex items-center justify-center shrink-0">
                <Volume2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-title text-title-sm text-on-surface">
                  Soundbox
                </p>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Active
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleShortcut('Business Loan')}
              className="bg-surface rounded-lg border border-outline p-md flex items-center gap-md text-left hover:border-outline-strong transition-colors"
            >
              <div className="w-9 h-9 rounded bg-surface-subtle text-secondary flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-title text-title-sm text-on-surface">
                  Business Loan
                </p>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Check offer
                </p>
              </div>
            </button>
          </div>
        </section>
      </main>

      <BottomNavigation
        variant="paytm"
        activeClaimId={activeClaim?.id || 'CLM-1001'}
      />
    </>
  );
}
