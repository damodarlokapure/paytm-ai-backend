import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { RotateCcw, Shield, Smartphone, Monitor } from 'lucide-react';
import { useBizKavachStore } from '../hooks/useBizKavachStore.jsx';

const MERCHANT_SCREENS = [
  { path: '/merchant', label: '1. Paytm Home' },
  { path: '/merchant/onboarding', label: '2. Voice Onboarding' },
  { path: '/merchant/risk-assessment', label: '3. AI Risk' },
  { path: '/merchant/coverage', label: '4. Coverage' },
  { path: '/merchant/dashboard', label: '5. Dashboard' },
  { path: '/merchant/bills/new', label: '6. Scan Bill' },
  { path: '/merchant/inventory', label: '7. Stock Records' },
  { path: '/merchant/claims/new', label: '8. Report Loss' },
  { path: '/merchant/claims/CLM-1001', label: '9. Claim File' },
  { path: '/merchant/claims/CLM-1001/status', label: '10. Claim Status' },
];

export default function WorkspaceBar({ activeMode = 'merchant' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetDemo } = useBizKavachStore();

  return (
    <div className="bg-surface border-b border-outline px-lg py-xs flex flex-wrap items-center justify-between gap-md text-label-sm z-30">
      <div className="flex items-center gap-sm">
        <span className="inline-flex items-center gap-xs font-title text-label-md text-secondary whitespace-nowrap">
          <Shield className="w-4 h-4 text-primary" aria-hidden="true" />
          BizKavach Workspace
        </span>
        <div className="flex items-center gap-xs p-0.5 bg-surface-subtle rounded-lg">
          <Link
            to="/merchant"
            className={`inline-flex items-center gap-xs px-sm py-xs rounded font-label text-label-sm whitespace-nowrap transition-colors ${
              activeMode === 'merchant'
                ? 'bg-surface text-secondary shadow-sm'
                : 'text-on-surface-secondary hover:text-secondary'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Merchant App</span>
          </Link>
          <Link
            to="/reviewer"
            className={`inline-flex items-center gap-xs px-sm py-xs rounded font-label text-label-sm whitespace-nowrap transition-colors ${
              activeMode === 'reviewer'
                ? 'bg-surface text-secondary shadow-sm'
                : 'text-on-surface-secondary hover:text-secondary'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Review Desk</span>
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-sm">
        {activeMode === 'merchant' && (
          <select
            aria-label="Jump to screen"
            value={
              MERCHANT_SCREENS.find((s) => s.path === location.pathname)?.path || ''
            }
            onChange={(e) => {
              if (e.target.value) navigate(e.target.value);
            }}
            className="h-8 pl-sm pr-lg rounded border border-outline bg-surface-canvas text-label-sm text-secondary focus:border-primary focus:outline-none"
          >
            <option value="" disabled>
              Jump to screen...
            </option>
            {MERCHANT_SCREENS.map((s) => (
              <option key={s.path} value={s.path}>
                {s.label}
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          onClick={() => {
            resetDemo();
            navigate(activeMode === 'reviewer' ? '/reviewer' : '/merchant');
          }}
          className="inline-flex items-center gap-xs px-sm py-xs rounded border border-outline bg-surface text-on-surface-secondary hover:text-secondary hover:bg-surface-subtle font-label text-label-sm whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset demo</span>
        </button>
      </div>
    </div>
  );
}
