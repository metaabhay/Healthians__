'use client';

import { ReactNode } from 'react';
import { ThemeProvider } from '@/lib/theme';
import { AuthProvider } from '@/lib/auth';
import { ClerkProviders } from '@/components/ClerkProviders';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ClerkProviders>
          {children}
        </ClerkProviders>
      </AuthProvider>
    </ThemeProvider>
  );
}