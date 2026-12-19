import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const TONE_MAP = {
  success: 'bg-success-container text-on-success-container',
  primary: 'bg-primary-container text-on-primary-container',
  secondary: 'bg-secondary-container text-on-secondary-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-surface-subtle text-on-surface-secondary',
};

export function resolveStatusTone(status) {
  const normalized = String(status || '').toLowerCase();
  if (
    normalized === 'active' ||
    normalized === 'confirmed' ||
    normalized === 'completed' ||
    normalized === 'referred to insurer' ||
    normalized === 'reviewer review complete'
  ) {
    return 'success';
  }
  if (normalized === 'needs information' || normalized === 'action needed') {
    return 'warning';
  }
  if (normalized === 'new') {
    return 'secondary';
  }
  if (normalized === 'under review' || normalized === 'updated' || normalized === 'recommended') {
    return 'primary';
  }
  if (normalized === 'priority: high') {
    return 'error';
  }
  if (normalized === 'priority: medium') {
    return 'warning';
  }
  return 'neutral';
}

export default function StatusBadge({ label, tone, showCheck = false, className = '' }) {
  const resolvedTone = tone || resolveStatusTone(label);
  const styleClass = TONE_MAP[resolvedTone] || TONE_MAP.neutral;

  return (
    <span
      className={`inline-flex items-center gap-xs px-sm py-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${styleClass} ${className}`}
    >
      {showCheck && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}
