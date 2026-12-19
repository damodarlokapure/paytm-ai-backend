import React from 'react';

export default function SecondaryButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full inline-flex items-center justify-center gap-sm min-h-[44px] px-lg rounded bg-surface text-secondary border border-outline-strong font-label text-label-md transition-colors duration-150 hover:bg-surface-subtle active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
