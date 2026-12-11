'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProviderLayout } from '@/components/layout/ProviderLayout';
import { useAuth } from '@/lib/auth';
import { Button, Card, CardContent } from '@healthians/ui';

export const dynamic = 'force-dynamic';

export default function ProviderLayoutWrapper({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/provider');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  if (user?.role !== 'PROVIDER' && user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background-primary">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center space-y-4">
            <h1 className="text-xl font-bold text-text-primary">Provider Access Required</h1>
            <p className="text-sm text-text-secondary">
              This portal is restricted to verified healthcare providers and administrators.
            </p>
            <Link href="/dashboard">
              <Button>Go to Patient Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <ProviderLayout
      provider={{ name: user.name, email: user.email, avatar: user.avatar }}
      onLogout={handleLogout}
    >
      {children}
    </ProviderLayout>
  );
}
