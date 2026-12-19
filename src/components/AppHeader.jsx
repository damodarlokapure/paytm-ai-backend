import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function AppHeader({
  title,
  subtitle,
  kicker,
  backTo,
  backLabel = 'Back',
  variant = 'light',
  leftSlot,
  rightSlot,
}) {
  const navigate = useNavigate();

  if (variant === 'navy') {
    return (
      <header className="bg-secondary text-on-secondary px-lg py-md flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-md min-w-0">
          {backTo ? (
            <button
              type="button"
              onClick={() => navigate(backTo)}
              aria-label={backLabel}
              className="w-9 h-9 rounded-full flex items-center justify-center text-on-secondary hover:bg-surface/10 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          ) : (
            leftSlot
          )}
          <div className="min-w-0">
            {kicker && (
              <p className="font-label text-label-sm text-primary-container truncate">
                {kicker}
              </p>
            )}
            <h1 className="font-headline text-title-lg text-on-secondary truncate">
              {title}
            </h1>
          </div>
        </div>
        {rightSlot && <div className="flex items-center gap-sm shrink-0">{rightSlot}</div>}
      </header>
    );
  }

  return (
    <header className="bg-surface border-b border-outline px-lg py-md flex items-center justify-between gap-md sticky top-0 z-20">
      <div className="flex items-center gap-md min-w-0 flex-1">
        {backTo && (
          <button
            type="button"
            onClick={() => navigate(backTo)}
            aria-label={backLabel}
            className="w-10 h-10 rounded-full flex items-center justify-center text-secondary hover:bg-surface-subtle shrink-0"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          {kicker && (
            <p className="font-label text-label-sm text-on-surface-muted truncate">
              {kicker}
            </p>
          )}
          <h1 className="font-headline text-title-lg text-secondary truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="font-body text-body-sm text-on-surface-muted truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </header>
  );
}
