'use client';

import { ReactNode } from 'react';
import dynamic from 'next/dynamic';

const Providers = dynamic(
  () => import('@/app/providers').then((mod) => mod.Providers),
  { ssr: false }
);

export function AppProviders({ children }: { children: ReactNode }) {
  return <Providers>{children}</Providers>;
}