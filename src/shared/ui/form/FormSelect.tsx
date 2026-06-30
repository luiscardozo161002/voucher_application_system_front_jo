import { forwardRef } from 'react';
import { cn } from '@/shared/lib/cn';
import { FormField } from './FormField';
import type { SelectHTMLAttributes, ReactNode } from 'react';

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  placeholder?: string;
  children: ReactNode;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
  ({ label, error, placeholder, className, children, ...props }, ref) => (
    <FormField label={label} error={error}>
      <select
        ref={ref}
        className={cn(
          'h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900',
          'focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent',
          'disabled:opacity-50 disabled:bg-gray-50',
          error && 'border-red-400 focus:ring-red-400',
          className,
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {children}
      </select>
    </FormField>
  )
);
FormSelect.displayName = 'FormSelect';
