import type { ReactNode } from 'react';

interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
}

export function FilterSelect({ value, onChange, disabled, children, className, 'aria-label': ariaLabel }: FilterSelectProps) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      className={`h-9 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-40 disabled:cursor-not-allowed ${className ?? ''}`}
    >
      {children}
    </select>
  );
}
