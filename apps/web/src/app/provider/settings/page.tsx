'use client';

import { useTheme } from '@/lib/theme';
import { useAuth } from '@/lib/auth';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@healthians/ui';

export const dynamic = 'force-dynamic';

export default function ProviderSettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Provider Settings</h1>
        <p className="mt-1 text-text-secondary">Manage your provider profile and portal theme</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Provider Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><span className="text-text-tertiary">Name:</span> {user?.name}</p>
          <p><span className="text-text-tertiary">Email:</span> {user?.email}</p>
          <p><span className="text-text-tertiary">Role:</span> {user?.role}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-3">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <Button
              key={t}
              type="button"
              variant={theme === t ? 'default' : 'outline'}
              onClick={() => setTheme?.(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
