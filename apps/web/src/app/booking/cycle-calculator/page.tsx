'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { CycleDayCalculator, Button, Card, CardContent } from '@healthians/ui';

export const dynamic = 'force-dynamic';

export default function CycleCalculatorPage() {
  const [phase, setPhase] = useState<string | null>(null);

  return (
    <PublicLayout>
      <div className="py-12 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Cycle-Aware Test Timing</h1>
          <p className="mt-2 text-text-secondary">
            Hormone levels fluctuate across your menstrual cycle. Calculate your current cycle day to find which biomarkers are optimal today.
          </p>
        </div>

        <CycleDayCalculator onCalculate={(res) => setPhase(res.phase)} />

        {phase && (
          <Card>
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="font-semibold text-text-primary">Ready to schedule your test?</h2>
                <p className="text-sm text-text-secondary">
                  Book a hormone or fertility panel and choose an optimal collection slot.
                </p>
              </div>
              <Link href="/packages/womens-health">
                <Button>Browse Women&apos;s Health Packages</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </PublicLayout>
  );
}
