import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import AppHeader from '../components/AppHeader.jsx';
import InventoryTable from '../components/InventoryTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import EvidenceImage from '../components/EvidenceImage.jsx';
import { ErrorStateCard, LoadingStateCard } from '../components/DataStateBanner.jsx';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';
import { formatINR } from '../services/bizKavachService.js';

export default function InventoryRecordsPage() {
  const navigate = useNavigate();
  const {
    state,
    isLoading,
    error,
    retryLoad,
    inventoryMetrics,
    refreshInventory,
  } = useBizKavachStore();
  const [selectedBill, setSelectedBill] = useState(null);
  const [refreshError, setRefreshError] = useState('');

  useEffect(() => {
    let active = true;
    refreshInventory().catch((err) => {
      if (active) {
        setRefreshError(err?.message || 'Unable to refresh inventory records.');
      }
    });
    return () => {
      active = false;
    };
  }, [refreshInventory]);

  const handleRetry = () => {
    setRefreshError('');
    if (error) {
      retryLoad();
    } else {
      refreshInventory().catch((err) => {
        setRefreshError(err?.message || 'Unable to refresh inventory records.');
      });
    }
  };

  return (
    <>
      <AppHeader
        title="My stock records"
        subtitle="Your purchase history in one place."
        backTo="/merchant/dashboard"
        backLabel="Back to BizKavach Dashboard"
        rightSlot={
          <Link
            to="/merchant/bills/new"
            aria-label="Add purchase bill"
            className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
          </Link>
        }
      />

      <main className="flex-1 p-lg flex flex-col gap-lg pb-24">
        {isLoading && <LoadingStateCard message="Loading inventory records..." />}
        {!isLoading && (error || refreshError) && (
          <ErrorStateCard message={error || refreshError} onRetry={handleRetry} />
        )}
        {/* Summary Cards */}
        <section className="grid grid-cols-3 gap-sm">
          <div className="bg-surface rounded-lg border border-outline p-md shadow-sm">
            <p className="font-label text-label-sm text-on-surface-muted">
              Recorded stock
            </p>
            <p className="font-title text-title-md text-secondary tabular-nums mt-xs">
              {formatINR(inventoryMetrics.recordedStockValue)}
            </p>
          </div>
          <div className="bg-surface rounded-lg border border-outline p-md shadow-sm">
            <p className="font-label text-label-sm text-on-surface-muted">
              Bills recorded
            </p>
            <p className="font-title text-title-md text-secondary tabular-nums mt-xs">
              {inventoryMetrics.billsCount}
            </p>
          </div>
          <div className="bg-surface rounded-lg border border-outline p-md shadow-sm">
            <p className="font-label text-label-sm text-on-surface-muted">
              Latest purchase
            </p>
            <p className="font-title text-title-sm text-on-surface tabular-nums mt-xs">
              {inventoryMetrics.latestPurchaseDate}
            </p>
          </div>
        </section>

        {/* Coverage Comparison Card */}
        <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
          <div className="flex items-start justify-between gap-md">
            <h2 className="font-title text-title-md text-secondary">
              Stock vs. illustrative cover
            </h2>
            <StatusBadge
              label={`Gap: ${formatINR(inventoryMetrics.potentialGap)}`}
              tone={inventoryMetrics.potentialGap > 0 ? 'warning' : 'success'}
            />
          </div>

          <div className="flex flex-col gap-sm">
            <div className="flex items-center justify-between text-body-sm">
              <span className="font-body text-body-sm text-on-surface-secondary">
                Recorded stock value
              </span>
              <span className="font-title text-title-sm text-on-surface tabular-nums">
                {formatINR(inventoryMetrics.recordedStockValue)}
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-surface-subtle overflow-hidden">
              <div
                className="h-full bg-secondary rounded-full transition-all"
                style={{ width: `${inventoryMetrics.recordedPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-body-sm pt-xs">
              <span className="font-body text-body-sm text-on-surface-secondary">
                Illustrative stock cover
              </span>
              <span className="font-title text-title-sm text-secondary tabular-nums">
                {formatINR(inventoryMetrics.illustrativeStockCover)}
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-surface-subtle overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${inventoryMetrics.coverPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-xs border-t border-outline">
              <span className="font-label text-label-md text-on-warning-container">
                Potential coverage gap
              </span>
              <span className="font-title text-title-md text-on-warning-container tabular-nums">
                {formatINR(inventoryMetrics.potentialGap)}
              </span>
            </div>
          </div>

          <p className="font-body text-body-sm text-on-surface-secondary text-pretty">
            {inventoryMetrics.potentialGap > 0
              ? 'Your recorded stock value is higher than your illustrative stock cover amount. (Comparison is illustrative only.)'
              : 'Your recorded stock value is within your selected illustrative stock cover amount. (Comparison is illustrative only.)'}
          </p>

          <PrimaryButton
            onClick={() => navigate('/merchant/coverage')}
            className="min-h-[48px]"
          >
            <span>Review stock protection</span>
          </PrimaryButton>
        </section>

        {/* Confirmed Purchase Records */}
        <InventoryTable
          bills={state.bills}
          onSelectBill={(bill) => setSelectedBill(bill)}
        />
      </main>

      {/* Bill Detail Preview Modal */}
      {selectedBill && (
        <div
          className="fixed inset-0 z-30 bg-on-surface/50 flex items-end sm:items-center justify-center p-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bill-modal-title"
        >
          <div className="bg-surface rounded-xl border border-outline w-full max-w-[400px] p-lg flex flex-col gap-md shadow-lg">
            <div className="flex items-center justify-between">
              <h3
                id="bill-modal-title"
                className="font-title text-title-md text-secondary"
              >
                {selectedBill.billNumber} — {selectedBill.supplier}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                aria-label="Close bill preview"
                className="w-9 h-9 rounded-full bg-surface-subtle text-secondary flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <EvidenceImage
              src={selectedBill.imageUrl}
              alt={`${selectedBill.billNumber} from ${selectedBill.supplier}`}
              className="w-full h-48 object-cover rounded-lg border border-outline"
              fallbackLabel={selectedBill.originalFileName || selectedBill.billNumber}
              type="bill"
              mimeType={selectedBill.originalMimeType}
            />
            <div className="bg-surface-canvas rounded border border-outline p-md grid grid-cols-2 gap-sm text-body-sm">
              <div>
                <p className="text-on-surface-muted">Item</p>
                <p className="font-title text-on-surface">{selectedBill.itemName}</p>
              </div>
              <div>
                <p className="text-on-surface-muted">Bill date</p>
                <p className="font-title text-on-surface tabular-nums">
                  {selectedBill.billDate}
                </p>
              </div>
              <div>
                <p className="text-on-surface-muted">Quantity × Rate</p>
                <p className="font-title text-on-surface tabular-nums">
                  {selectedBill.quantity} × {formatINR(selectedBill.unitPrice)}
                </p>
              </div>
              <div>
                <p className="text-on-surface-muted">Total</p>
                <p className="font-title text-secondary tabular-nums">
                  {formatINR(selectedBill.total)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
