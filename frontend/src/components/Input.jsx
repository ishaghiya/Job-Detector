import { forwardRef } from 'react';
import { clsx } from 'clsx';

const Input = forwardRef(({ label, error, className, id, ...props }, ref) => {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-white/70">
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        className={clsx('input-field', error && 'error', className)}
        {...props}
      />
      {error && (
        <p className="text-xs text-danger font-medium mt-0.5">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
