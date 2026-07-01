import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
  {
    variants: {
      variant: {
        default: 'bg-gray-100 text-gray-700',
        success: 'bg-green-100 text-green-700 rounded-full cursor-pointer hover:bg-green-200 hover:text-green-800 hover:shadow-xl border border-green-400',
        warning: 'bg-yellow-100 text-yellow-700 rounded-full cursor-pointer hover:bg-yellow-200 hover:text-yellow-800 hover:shadow-xl border border-yellow-400',
        danger: 'bg-red-100 text-red-700 rounded-full cursor-pointer hover:bg-red-200 hover:text-red-800 hover:shadow-xl border border-red-400',
        info: 'bg-blue-100 text-blue-700 rounded-full cursor-pointer hover:bg-blue-200 hover:text-blue-800 hover:shadow-xl border border-blue-400',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

interface BadgeProps extends VariantProps<typeof badgeVariants> {
  className?: string;
  children: React.ReactNode;
}

export function Badge({ variant, className, children }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)}>
      {children}

    </span>
  );
}
