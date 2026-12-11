'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@healthians/ui';
import { Loader2 } from 'lucide-react';

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  footer?: ReactNode;
  isLoading?: boolean;
}

export function AuthLayout({ children, title, description, footer, isLoading }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-bold text-text-primary">Healthians</Link>
          <p className="text-sm text-text-tertiary mt-1">Women&apos;s Health Platform</p>
        </div>

        {/* Card */}
        <div className="bg-surface-primary border border-border-primary rounded-xl p-8 shadow-soft">
          {title && (
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
              {description && <p className="text-text-secondary mt-2">{description}</p>}
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            children
          )}

          {footer && (
            <div className="mt-6 text-center text-sm text-text-secondary">
              {footer}
            </div>
          )}
        </div>

        <p className="text-center text-xs text-text-tertiary mt-6">
          By continuing, you agree to our{' '}
          <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
        </p>
      </div>
    </div>
  );
}