import React from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';

export function LoadingStateCard({ message = 'Loading BizKavach records...' }) {
  return (
    <div className="bg-surface rounded-lg border border-outline p-xl shadow-sm flex items-center justify-center gap-sm text-secondary">
      <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
      <span className="font-body text-body-md text-on-surface-secondary">
        {message}
      </span>
    </div>
  );
}

export function ErrorStateCard({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="bg-error-container/70 rounded-lg border border-error p-lg flex flex-col gap-md"
    >
      <div className="flex items-start gap-sm">
        <AlertCircle
          className="w-5 h-5 text-on-error-container shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-xs">
          <p className="font-title text-title-sm text-on-error-container">
            Unable to load data
          </p>
          <p className="font-body text-body-sm text-on-error-container">
            {message || 'Could not connect to the BizKavach backend.'}
          </p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-xs min-h-[40px] px-md rounded bg-secondary text-on-secondary font-label text-label-md hover:opacity-95 transition-opacity self-start"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}
