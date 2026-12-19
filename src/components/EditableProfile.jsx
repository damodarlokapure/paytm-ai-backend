import React, { useRef } from 'react';
import { Pencil, Sparkles } from 'lucide-react';
import { formatINR, parseCurrencyInput } from '../services/bizKavachService.js';

export default function EditableProfile({ profile, onChange }) {
  const inputRefs = useRef({});

  const rows = [
    {
      key: 'businessName',
      label: 'Business name',
      value: profile.businessName,
      type: 'text',
      tabular: false,
    },
    {
      key: 'category',
      label: 'Category',
      value: profile.category,
      type: 'text',
      tabular: false,
    },
    {
      key: 'location',
      label: 'Location',
      value: profile.location,
      type: 'text',
      tabular: false,
    },
    {
      key: 'estimatedStock',
      label: 'Estimated stock',
      value: formatINR(profile.estimatedStock),
      type: 'currency',
      tabular: true,
    },
    {
      key: 'employees',
      label: 'Employees',
      value: String(profile.employees),
      type: 'number',
      tabular: true,
    },
    {
      key: 'equipment',
      label: 'Equipment',
      value: profile.equipment,
      type: 'text',
      tabular: false,
    },
    {
      key: 'monthlySales',
      label: 'Monthly sales',
      value: formatINR(profile.monthlySales),
      type: 'currency',
      tabular: true,
    },
  ];

  const handleFieldChange = (row, rawValue) => {
    if (row.type === 'currency') {
      onChange({ [row.key]: parseCurrencyInput(rawValue) });
    } else if (row.type === 'number') {
      const parsed = parseInt(rawValue.replace(/[^0-9]/g, ''), 10);
      onChange({ [row.key]: Number.isNaN(parsed) ? 0 : parsed });
    } else {
      onChange({ [row.key]: rawValue });
    }
  };

  return (
    <section className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-md">
      <div className="flex flex-col gap-xs">
        <h2 className="font-title text-title-md text-secondary">
          Review the details extracted from your voice input.
        </h2>
        <div className="inline-flex items-center gap-xs px-sm py-xs rounded bg-primary-container text-on-primary-container w-fit">
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-label text-label-sm">
            Details extracted using AI. Please verify before continuing.
          </span>
        </div>
      </div>

      <div className="divide-y divide-outline">
        {rows.map((row) => (
          <div key={row.key} className="py-md flex items-center justify-between gap-md">
            <div className="flex-1 min-w-0">
              <label
                htmlFor={`profile-${row.key}`}
                className="block font-label text-label-sm text-on-surface-muted"
              >
                {row.label}
              </label>
              <input
                id={`profile-${row.key}`}
                ref={(el) => {
                  inputRefs.current[row.key] = el;
                }}
                type="text"
                value={row.value}
                onChange={(e) => handleFieldChange(row, e.target.value)}
                className={`w-full border-0 p-0 bg-transparent font-title text-title-sm text-on-surface focus:ring-0 focus:outline-none ${
                  row.tabular ? 'tabular-nums' : ''
                }`}
              />
            </div>
            <button
              type="button"
              onClick={() => inputRefs.current[row.key]?.focus()}
              aria-label={`Edit ${row.label.toLowerCase()}`}
              className="w-9 h-9 rounded-full bg-surface-subtle text-secondary flex items-center justify-center shrink-0 hover:bg-primary-container transition-colors"
            >
              <Pencil className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
