import React from 'react';
import {
  BadgeCheck,
  Package,
  PauseCircle,
  Refrigerator,
  Scale,
  Store,
} from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { formatINR } from '../services/bizKavachService.js';

const MODULE_ICONS = {
  inventory: Package,
  shop: Store,
  devices: Refrigerator,
  staff: BadgeCheck,
  liability: Scale,
  interruption: PauseCircle,
};

export default function CoverageCard({ module, onToggle }) {
  const Icon = MODULE_ICONS[module.icon] || Package;

  return (
    <label
      className={`bg-surface rounded-lg p-lg shadow-sm flex items-start justify-between gap-md cursor-pointer transition-colors ${
        module.selected
          ? 'border-2 border-primary'
          : 'border border-outline hover:border-outline-strong'
      }`}
    >
      <div className="flex items-start gap-md">
        <div
          className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${
            module.selected
              ? 'bg-primary-container text-on-primary-container'
              : 'bg-surface-subtle text-secondary'
          }`}
        >
          <Icon className="w-[22px] h-[22px]" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-xs">
          <div className="flex items-center gap-sm flex-wrap">
            <span className="font-title text-title-md text-secondary">
              {module.name}
            </span>
            {module.id === 'stock' && module.recommended && (
              <StatusBadge label="Recommended" tone="primary" />
            )}
          </div>
          <p className="font-body text-body-sm text-on-surface-secondary">
            {module.description}
          </p>
          <p
            className={`font-label text-label-md tabular-nums ${
              module.selected ? 'text-secondary' : 'text-on-surface-muted'
            }`}
          >
            {module.illustrativeCover > 0
              ? `Illustrative cover: ${formatINR(module.illustrativeCover)} · ${formatINR(module.annualPremium)}/yr`
              : `Illustrative estimate: ${formatINR(module.annualPremium)}/yr`}
          </p>
        </div>
      </div>

      <input
        type="checkbox"
        checked={module.selected}
        onChange={() => onToggle(module.id)}
        aria-label={`Select ${module.name} coverage`}
        className="mt-xs w-5 h-5 rounded text-secondary border-outline-strong focus:ring-primary accent-[#002970] shrink-0"
      />
    </label>
  );
}
