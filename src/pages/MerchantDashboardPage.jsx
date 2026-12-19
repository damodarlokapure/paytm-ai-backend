import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Package,
  ScanLine,
  Shield,
  Store,
} from 'lucide-react';
import AppHeader from '../components/AppHeader.jsx';
import BottomNavigation from '../components/BottomNavigation.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';
import { formatINR } from '../services/bizKavachService.js';

export default function MerchantDashboardPage() {
  const { state, isLoading, error, retryLoad, coverageSummary, inventoryMetrics } =
    useBizKavachStore();
  const { merchantProfile } = state;

  const merchantClaim =
    state.claims.find((c) => c.merchantName === merchantProfile.businessName) ||
    state.claims[0];

  const selectedNamesPreview =
    coverageSummary.selectedNames.length > 0
      ? coverageSummary.selectedNames.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' & $1')
      : 'None selected';

  return (
    <>
      <AppHeader
        variant="navy"
        kicker={`Welcome back, ${merchantProfile.ownerName}`}
        title="BizKavach"
        backTo="/merchant"
        backLabel="Back to Paytm Home"
        rightSlot={
          <Link
            to="/merchant/onboarding"
            aria-label="Edit shop profile"
            className="w-9 h-9 rounded-full bg-surface/10 text-on-secondary flex items-center justify-center hover:bg-surface/20 transition-colors"
          >
            <Store className="w-5 h-5" aria-hidden="true" />
          </Link>
        }
      />

      <main className="flex-1 p-lg flex flex-col gap-lg pb-24">
        {isLoading && <LoadingStateCard message="Loading dashboard..." />}
        {!isLoading && error && <ErrorStateCard message={error} onRetry={retryLoad} />}
        {/* Business Protection Card */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-start justify-between gap-md">
            <div>
              <h2 className="font-title text-title-md text-secondary">
                {merchantProfile.businessName}
              </h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                {merchantProfile.category} · {merchantProfile.location}
              </p>
            </div>
            <StatusBadge label="Active" tone="success" showCheck />
          </div>

          <div className="grid grid-cols-2 gap-md pt-md border-t border-outline">
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Profile status
              </p>
              <p className="font-title text-title-sm text-on-surface">
                {merchantProfile.profileConfirmed ? 'Completed' : 'Pending review'}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Protection preferences
              </p>
              <p className="font-title text-title-sm text-on-surface tabular-nums">
                Saved ({coverageSummary.selectedCount}{' '}
                {coverageSummary.selectedCount === 1 ? 'module' : 'modules'})
              </p>
            </div>
          </div>
        </section>

        {/* Primary Action Grid (4 prominent cards) */}
        <section aria-label="Primary actions">
          <h2 className="font-title text-title-sm text-secondary mb-sm">
            Quick actions
          </h2>
          <div className="grid grid-cols-2 gap-md">
            <Link
              to="/merchant/coverage"
              className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md hover:border-primary transition-colors"
            >
              <div className="w-11 h-11 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center">
                <Shield className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-sm text-secondary">
                  My Protection
                </h3>
                <p className="font-body text-body-sm text-on-surface-muted">
                  {selectedNamesPreview}
                </p>
              </div>
            </Link>

            <Link
              to="/merchant/bills/new"
              className="bg-surface rounded-lg border border-primary p-lg shadow-sm flex flex-col gap-md hover:bg-primary-container/30 transition-colors"
            >
              <div className="w-11 h-11 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                <ScanLine className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-sm text-secondary">
                  Add Purchase Bill
                </h3>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Scan bill with AI
                </p>
              </div>
            </Link>

            <Link
              to="/merchant/inventory"
              className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md hover:border-primary transition-colors"
            >
              <div className="w-11 h-11 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center">
                <Package className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-sm text-secondary">
                  Inventory Records
                </h3>
                <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                  {inventoryMetrics.billsCount} bills ·{' '}
                  {formatINR(inventoryMetrics.recordedStockValue)}
                </p>
              </div>
            </Link>

            <Link
              to="/merchant/claims/new"
              className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md hover:border-primary transition-colors"
            >
              <div className="w-11 h-11 rounded-lg bg-warning-container text-on-warning-container flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-sm text-secondary">
                  Report a Loss
                </h3>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Voice, text &amp; photos
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* Inventory Summary */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-secondary">
              Inventory summary
            </h2>
            <Link
              to="/merchant/inventory"
              className="font-label text-label-md text-secondary underline"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-sm pt-sm border-t border-outline">
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Recorded stock
              </p>
              <p className="font-title text-title-md text-on-surface tabular-nums">
                {formatINR(inventoryMetrics.recordedStockValue)}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Bills saved
              </p>
              <p className="font-title text-title-md text-on-surface tabular-nums">
                {inventoryMetrics.billsCount}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">
                Last updated
              </p>
              <p className="font-title text-title-sm text-on-surface tabular-nums">
                {inventoryMetrics.latestPurchaseDate}
              </p>
            </div>
          </div>
        </section>

        {/* Claims Summary */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-secondary">
              Claims summary
            </h2>
            <Link
              to={`/merchant/claims/${merchantClaim?.id || 'CLM-1001'}/status`}
              className="font-label text-label-md text-secondary underline"
            >
              Track claim
            </Link>
          </div>
          {merchantClaim ? (
            <div className="flex items-center justify-between gap-md pt-sm border-t border-outline">
              <div className="min-w-0">
                <p className="font-label text-label-sm text-on-surface-muted tabular-nums">
                  Active claims: {state.claims.length} ({merchantClaim.id})
                </p>
                <p className="font-body text-body-sm text-on-surface-secondary mt-xs truncate">
                  {merchantClaim.incidentType} ·{' '}
                  {merchantClaim.merchantName || merchantProfile.businessName}
                </p>
              </div>
              <StatusBadge label={merchantClaim.status} />
            </div>
          ) : (
            <p className="font-body text-body-sm text-on-surface-muted pt-sm border-t border-outline">
              No claims filed yet.
            </p>
          )}
        </section>
      </main>

      <BottomNavigation
        variant="bizkavach"
        activeClaimId={merchantClaim?.id || 'CLM-1001'}
      />
    </>
  );
}
