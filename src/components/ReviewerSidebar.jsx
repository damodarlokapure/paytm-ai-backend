import React from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  Shield,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'all', label: 'Claims Queue', icon: ListChecks },
  { id: 'Under Review', label: 'Under Review', icon: ClipboardCheck },
  { id: 'Needs information', label: 'Needs Information', icon: HelpCircle },
  { id: 'Completed', label: 'Completed', icon: CheckCircle2 },
];

export default function ReviewerSidebar({ activeFilter = 'all', onSelectFilter }) {
  return (
    <aside className="w-60 bg-secondary text-on-secondary flex flex-col shrink-0 min-h-screen">
      <div className="px-xl py-lg border-b border-surface/10 flex items-center gap-sm">
        <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <p className="font-headline text-title-sm text-on-secondary">BizKavach</p>
          <p className="font-label text-label-sm text-primary-container">Review Desk</p>
        </div>
      </div>

      <nav aria-label="Reviewer navigation" className="flex-1 p-md flex flex-col gap-xs">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectFilter(item.id)}
              className={`w-full flex items-center gap-md px-md py-sm rounded font-label text-label-md text-left transition-colors ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'text-on-secondary/80 hover:bg-surface/10'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
