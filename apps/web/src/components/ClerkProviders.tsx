'use client';

import { ReactNode } from 'react';

export function ClerkProviders({ children }: { children: React.ReactNode }) {
  // Skip ClerkProvider entirely during build to avoid createContext issues
  return <>{children}</>;
}