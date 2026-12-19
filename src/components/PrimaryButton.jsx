import React from 'react';

export default function PrimaryButton({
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
      className={`w-full inline-flex items-center justify-center gap-sm min-h-[48px] px-xl rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-150 hover:bg-primary-container active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
