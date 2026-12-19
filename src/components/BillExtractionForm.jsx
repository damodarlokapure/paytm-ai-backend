import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { formatINR } from '../services/bizKavachService.js';

export default function BillExtractionForm({
  formData,
  onChange,
  savedMessageVisible,
}) {
  const handleQtyOrPriceChange = (field, rawVal) => {
    const numeric = parseInt(rawVal || '0', 10) || 0;
    const nextQty = field === 'quantity' ? numeric : Number(formData.quantity) || 0;
    const nextPrice =
      field === 'unitPrice' ? numeric : Number(formData.unitPrice) || 0;
    onChange({
      ...formData,
      [field]: numeric,
      total: nextQty * nextPrice,
    });
  };

  return (
    <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
      <div className="flex flex-col gap-xs">
        <div className="flex items-center justify-between gap-sm">
          <h2 className="font-title text-title-md text-secondary">
            Purchase details (simulated pre-fill)
          </h2>
          <StatusBadge
            label={savedMessageVisible ? 'Saved' : 'Needs review'}
            tone={savedMessageVisible ? 'success' : 'warning'}
          />
        </div>
        <p className="font-body text-body-sm text-on-warning-container bg-warning-container/60 px-md py-sm rounded">
          Demo / simulated extraction only — please check and correct these details before saving.
        </p>
      </div>

      <div className="flex flex-col gap-md">
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface-secondary">
            Bill number (optional)
          </span>
          <input
            type="text"
            value={formData.billNumber || ''}
            placeholder="Auto-generated demo ref if left blank"
            onChange={(e) => onChange({ ...formData, billNumber: e.target.value })}
            className="w-full min-h-[48px] px-md rounded bg-surface border border-outline-strong text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface-secondary">
            Supplier
          </span>
          <input
            type="text"
            value={formData.supplier}
            onChange={(e) => onChange({ ...formData, supplier: e.target.value })}
            className="w-full min-h-[48px] px-md rounded bg-surface border border-outline-strong text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface-secondary">
            Bill date
          </span>
          <input
            type="text"
            value={formData.billDate}
            onChange={(e) => onChange({ ...formData, billDate: e.target.value })}
            className="w-full min-h-[48px] px-md rounded bg-surface border border-outline-strong text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface-secondary">
            Item name
          </span>
          <input
            type="text"
            value={formData.itemName}
            onChange={(e) => onChange({ ...formData, itemName: e.target.value })}
            className="w-full min-h-[48px] px-md rounded bg-surface border border-outline-strong text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-md">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-secondary">
              Quantity
            </span>
            <input
              type="number"
              min="0"
              value={formData.quantity}
              onChange={(e) => handleQtyOrPriceChange('quantity', e.target.value)}
              className="w-full min-h-[48px] px-md rounded bg-surface border border-outline-strong text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface-secondary">
              Unit price (₹)
            </span>
            <input
              type="number"
              min="0"
              value={formData.unitPrice}
              onChange={(e) => handleQtyOrPriceChange('unitPrice', e.target.value)}
              className="w-full min-h-[48px] px-md rounded bg-surface border border-outline-strong text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-surface-secondary">
            Total
          </span>
          <input
            type="text"
            value={formatINR(formData.total)}
            readOnly
            className="w-full min-h-[48px] px-md rounded bg-surface-canvas border border-outline-strong font-title text-title-md text-secondary tabular-nums focus:outline-none"
          />
        </label>
      </div>

      {savedMessageVisible && (
        <div className="bg-success-container border border-success rounded-lg p-md flex items-center gap-sm">
          <CheckCircle2 className="w-5 h-5 text-on-success-container shrink-0" aria-hidden="true" />
          <span className="font-label text-label-md text-on-success-container">
            Bill confirmed and saved to My Stock Records.
          </span>
        </div>
      )}
    </section>
  );
}
