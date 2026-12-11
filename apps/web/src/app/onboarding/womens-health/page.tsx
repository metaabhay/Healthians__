'use client';

import { useState } from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { LifeStageWizard, api } from '@healthians/ui';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function WomensHealthOnboardingPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [statusMessage, setStatusMessage] = useState('');

  const handleComplete = async (data: {
    age: number;
    menstrualStatus?: string;
    lastMenstrualDate?: string;
    cycleLength?: number;
    lifeStage?: string;
    goal?: string;
    conditions: string[];
    pregnancyTrimester?: string;
  }) => {
    const payload = {
      step: 4,
      step1: {
        age: data.age,
        menstrualStatus: data.menstrualStatus,
        lastMenstrualDate: data.lastMenstrualDate || undefined,
        cycleLength: data.cycleLength,
      },
      step2: {
        lifeStage: data.lifeStage,
        goal: data.goal,
        pregnancyTrimester: data.pregnancyTrimester,
      },
      step3: {
        conditions: data.conditions,
      },
    };

    if (!isAuthenticated) {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('pending_wizard_profile', JSON.stringify(payload));
      }
      router.push('/register');
      return;
    }

    try {
      await api.lifeStageWizard(payload);
      router.push('/dashboard');
    } catch {
      setStatusMessage('Could not save your profile right now. Please try again.');
    }
  };

  return (
    <PublicLayout showFooter={false}>
      <div className="min-h-screen py-12">
        <div className="mx-auto max-w-3xl px-4">
          {statusMessage && (
            <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {statusMessage}
            </div>
          )}
          <LifeStageWizard
            onComplete={handleComplete}
            onBookPackage={(packageCode) =>
              router.push(`/booking?package=${encodeURIComponent(packageCode)}`)
            }
          />
        </div>
      </div>
    </PublicLayout>
  );
}
