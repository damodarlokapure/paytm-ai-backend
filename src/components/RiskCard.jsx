import React from 'react';
import { Monitor, Package, Users } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

const ICON_MAP = {
  inventory: Package,
  pos: Monitor,
  staff: Users,
};

export default function RiskCard({ risk }) {
  const Icon = ICON_MAP[risk.icon] || Package;

  return (
    <article className="bg-surface rounded-lg border border-outline p-lg shadow-sm flex flex-col gap-sm">
      <div className="flex items-start justify-between gap-md">
        <div className="flex items-center gap-md">
          <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
            <Icon className="w-[22px] h-[22px]" aria-hidden="true" />
          </div>
          <h3 className="font-title text-title-md text-secondary">{risk.title}</h3>
        </div>
        <StatusBadge
          label={`Priority: ${risk.priority}`}
          tone={risk.priorityTone}
        />
      </div>
      <p className="font-body text-body-md text-on-surface">{risk.fact}</p>
      <p className="font-body text-body-sm text-on-surface-secondary">
        {risk.recommendation}
      </p>
    </article>
  );
}
