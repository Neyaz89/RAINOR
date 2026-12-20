import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  label?: string;
}

export default function Spinner({
  size = 'md',
  label,
  className,
  ...props
}: SpinnerProps) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
  };
  
  return (
    <div
      className={cn('flex flex-col items-center justify-center gap-2', className)}
      role="status"
      aria-live="polite"
      {...props}
    >
      <Loader2 className={cn('animate-spin text-brand-blue', sizes[size])} />
      {label && <span className="text-sm text-gray-600">{label}</span>}
      <span className="sr-only">Loading...</span>
    </div>
  );
}
