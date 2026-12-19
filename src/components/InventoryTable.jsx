import React from 'react';
import { ChevronRight } from 'lucide-react';
import { formatINR } from '../services/bizKavachService.js';

export default function InventoryTable({ bills, onSelectBill }) {
  return (
    <section className="flex flex-col gap-sm">
      <h2 className="font-title text-title-md text-secondary">
        Confirmed purchase records
      </h2>
      <div className="bg-surface rounded-lg border border-outline divide-y divide-outline shadow-sm">
        {bills.length === 0 ? (
          <div className="p-lg text-center font-body text-body-md text-on-surface-muted">
            No purchase bills recorded yet. Add your first purchase bill to track stock.
          </div>
        ) : (
          bills.map((bill) => (
            <button
              key={bill.id}
              type="button"
              onClick={() => onSelectBill(bill)}
              className="w-full p-lg flex items-center justify-between gap-md hover:bg-surface-canvas transition-colors text-left"
            >
              <div className="flex flex-col gap-xs min-w-0">
                <span className="font-title text-title-sm text-secondary truncate">
                  {bill.itemName} ({bill.unitLabel || `${bill.quantity} units`})
                </span>
                <span className="font-body text-body-sm text-on-surface-muted tabular-nums truncate">
                  {bill.billNumber} · {bill.supplier} · {bill.billDate}
                </span>
              </div>
              <div className="flex items-center gap-xs shrink-0">
                <span className="font-title text-title-sm text-on-surface tabular-nums">
                  {formatINR(bill.total)}
                </span>
                <ChevronRight className="w-[18px] h-[18px] text-on-surface-muted" aria-hidden="true" />
              </div>
            </button>
          ))
        )}
      </div>
    </section>
  );
}
