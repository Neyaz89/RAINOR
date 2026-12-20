import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      className,
      label,
      error,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <div className="flex flex-col gap-1">
        <label className="flex items-center gap-3 cursor-pointer">
          <div className="relative">
            <input
              ref={ref}
              type="checkbox"
              className={cn(
                'peer sr-only',
                className
              )}
              disabled={disabled}
              {...props}
            />
            <div
              className={cn(
                'w-5 h-5 border-2 rounded transition-all',
                'border-gray-300 bg-white',
                'peer-checked:bg-brand-blue peer-checked:border-brand-blue',
                'peer-focus:ring-2 peer-focus:ring-brand-blue-500 peer-focus:ring-offset-2',
                'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed',
                error && 'border-red-500'
              )}
            >
              <Check
                className={cn(
                  'w-4 h-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity absolute inset-0.5',
                )}
              />
            </div>
          </div>
          {label && (
            <span
              className={cn(
                'text-sm text-gray-700',
                disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {label}
            </span>
          )}
        </label>
        {error && (
          <p className="error-message ml-8">{error}</p>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export default Checkbox;
