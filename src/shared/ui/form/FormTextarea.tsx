import { forwardRef } from 'react';
import { cn } from '@/shared/lib/cn';
import { FormField } from './FormField';
import type { TextareaHTMLAttributes } from 'react';

interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ label, error, className, ...props }, ref) => (
    <FormField label={label} error={error}>
      <textarea
        ref={ref}
        className={cn(
          'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900',
          'placeholder:text-gray-400',
          'focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent',
          'disabled:opacity-50 disabled:bg-gray-50',
          error && 'border-red-400 focus:ring-red-400',
          className,
        )}
        {...props}
      />
    </FormField>
  )
);
FormTextarea.displayName = 'FormTextarea';
