import React from 'react';
import { NavLink } from 'react-router-dom';
import { ClipboardList, CreditCard, Home, Menu, Package, Shield } from 'lucide-react';

export default function BottomNavigation({ variant = 'bizkavach', activeClaimId = 'CLM-1001' }) {
  const paytmItems = [
    { to: '/merchant', label: 'Home', icon: Home, end: true },
    { to: '/merchant/dashboard', label: 'Payments', icon: CreditCard, stateOnly: false },
    { to: '/merchant/dashboard', label: 'BizKavach', icon: Shield },
    { to: '/merchant/onboarding', label: 'More', icon: Menu },
  ];

  const bizKavachItems = [
    { to: '/merchant', label: 'Paytm', icon: Home, end: true },
    { to: '/merchant/dashboard', label: 'BizKavach', icon: Shield },
    { to: '/merchant/inventory', label: 'Stock', icon: Package },
    { to: `/merchant/claims/${activeClaimId}/status`, label: 'Claims', icon: ClipboardList },
  ];

  const items = variant === 'paytm' ? paytmItems : bizKavachItems;

  return (
    <nav
      aria-label={variant === 'paytm' ? 'Merchant navigation' : 'BizKavach navigation'}
      className="bg-surface border-t border-outline px-lg py-sm grid grid-cols-4 gap-xs sticky bottom-0 z-20"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-xs py-xs transition-colors ${
                isActive && !(variant === 'paytm' && item.label === 'Payments')
                  ? 'text-secondary'
                  : 'text-on-surface-muted hover:text-secondary'
              }`
            }
          >
            <Icon className="w-[22px] h-[22px]" aria-hidden="true" />
            <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
