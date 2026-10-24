import React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[80px] w-full rounded-md border border-border-primary bg-background-primary px-3 py-2 ' +
          'text-sm text-text-primary placeholder:text-text-tertiary ' +
          'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ' +
          'disabled:cursor-not-allowed disabled:opacity-50 ' +
          'transition-colors duration-fast',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';