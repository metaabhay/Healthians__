import React from 'react';
import { cn } from '@/lib/utils';

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'default' | 'muted';
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ className, variant = 'default', children, ...props }, ref) => (
    <a
      ref={ref}
      className={cn(
        'transition-colors duration-fast',
        variant === 'default' ? 'text-primary hover:underline' : 'text-text-secondary hover:text-primary',
        className
      )}
      {...props}
    >
      {children}
    </a>
  )
);
Link.displayName = 'Link';