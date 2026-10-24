'use client';

import { PublicLayout } from '@/components/layout/PublicLayout';
import { LifeStageWizard } from '@healthians/ui';
import { useRouter } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function WomensHealthOnboardingPage() {
  const router = useRouter();

  const handleComplete = (data: any) => {
    console.log('Wizard completed:', data);
    router.push('/packages/womens-health');
  };

  return (
    <PublicLayout showFooter={false}>
      <main className="min-h-screen py-12">
        <div className="mx-auto max-w-3xl px-4">
          <LifeStageWizard onComplete={handleComplete} />
        </div>
      </main>
    </PublicLayout>
  );
}