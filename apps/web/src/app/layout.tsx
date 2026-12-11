import type { Metadata } from 'next';
import './globals.css';
import { AppProviders } from '@/components/AppProviders';

export const metadata: Metadata = {
  title: "Healthians - Women's Health Platform",
  description: 'Personalized diagnostic testing and preventive healthcare for women at every life stage.',
  keywords: ['healthcare', 'diagnostics', 'women health', 'preventive care', 'lab tests'],
};

export const dynamic = 'force-dynamic';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background-primary text-text-primary antialiased font-sans">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
