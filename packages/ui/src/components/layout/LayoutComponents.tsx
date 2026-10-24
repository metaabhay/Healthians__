'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ContainerProps {
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

export function Container({ children, size = 'lg', className }: ContainerProps) {
  const sizeClasses = {
    sm: 'max-w-3xl',
    md: 'max-w-5xl',
    lg: 'max-w-7xl',
    xl: 'max-w-[90rem]',
    full: 'max-w-full',
  };

  return <div className={cn('mx-auto px-4 sm:px-6 lg:px-8', sizeClasses[size], className)}>{children}</div>;
}

export function Section({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn('py-12 sm:py-16 lg:py-20', className)}>{children}</section>;
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-text-primary tracking-tight">{title}</h1>
      {description && <p className="mt-2 text-text-secondary max-w-2xl">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function CardGrid({ children, columns = 3, gap = 6, className }: { children: ReactNode; columns?: 1 | 2 | 3 | 4; gap?: 4 | 6 | 8; className?: string }) {
  return (
    <div className={cn('grid', `grid-cols-1 sm:grid-cols-2 lg:grid-cols-${columns}`, `gap-${gap}`, className)}>
      {children}
    </div>
  );
}

export function FlexBetween({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex items-center justify-between flex-wrap gap-4', className)}>{children}</div>;
}

export function FlexCenter({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex items-center justify-center', className)}>{children}</div>;
}