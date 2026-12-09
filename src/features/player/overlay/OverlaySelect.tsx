import type { ReactNode, SelectHTMLAttributes } from 'react';

/** A compact dark <select> for the control bar (speed, caption language). */
export function OverlaySelect({
  className = '',
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>): ReactNode {
  return (
    <select
      className={`h-8 max-w-28 appearance-none rounded-md border border-white/30 bg-black/50 px-2 text-xs text-white hover:bg-white/15 ${className}`}
      {...rest}
    />
  );
}
