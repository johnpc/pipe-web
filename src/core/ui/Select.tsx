import type { ReactNode, SelectHTMLAttributes } from 'react';
import { Icon } from './Icon';

/**
 * A native <select> (a real combobox for assistive tech and tests) drawn the same in
 * every engine: no platform chrome, our chevron, a 44px touch target on phones.
 */
export function Select({
  className = '',
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>): ReactNode {
  return (
    <span className={`relative inline-flex ${className}`}>
      <select
        className="min-h-11 w-full appearance-none rounded-full border border-line bg-surface pr-9 pl-3 text-sm text-fg md:min-h-9"
        {...rest}
      >
        {children}
      </select>
      <Icon
        name="chevronDown"
        size={16}
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
      />
    </span>
  );
}
