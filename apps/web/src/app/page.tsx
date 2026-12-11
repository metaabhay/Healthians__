'use client';

import { PublicLayout } from '@/components/layout/PublicLayout';
import { WomensHealthHub, Button } from '@healthians/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const router = useRouter();

  return (
    <PublicLayout>
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 via-background-primary to-wellness-50 dark:from-primary-900/20 dark:via-background-primary dark:to-wellness-900/20 py-20 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
                Preventive Healthcare,
                <br />
                <span className="text-primary">Personalized for Women</span>
              </h1>
              <p className="mt-6 text-lg text-text-secondary max-w-2xl mx-auto">
                From PCOS screening to pregnancy care and menopause wellness — book diagnostic tests with
                cycle-aware scheduling, discreet packaging, and expert interpretations.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/onboarding/womens-health">
                  <Button size="lg" className="w-full sm:w-auto">
                    Get Your Personalized Plan
                  </Button>
                </Link>
                <Link href="/packages/womens-health">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Explore Packages
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Indicators */}
        <section className="py-16 bg-surface-primary border-y border-border-primary">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-primary">500+</div>
                <div className="text-text-secondary">Biomarkers Tested</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">50+</div>
                <div className="text-text-secondary">Cities Covered</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">24h</div>
                <div className="text-text-secondary">Report Turnaround</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">100%</div>
                <div className="text-text-secondary">Discreet Options</div>
              </div>
            </div>
          </div>
        </section>

        {/* Women's Health Hub */}
        <section className="py-20 lg:py-28 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <WomensHealthHub onNavigate={(path) => router.push(path)} />
        </section>

        {/* CTA */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to Take Control of Your Health?
            </h2>
            <p className="mt-4 text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              Start with a 2-minute health assessment and get personalized test recommendations
              tailored to your life stage and goals.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/onboarding/womens-health">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  Start Health Assessment
                </Button>
              </Link>
              <Link href="/packages">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto bg-transparent border-primary-foreground/50 hover:bg-primary-foreground/10"
                >
                  Browse All Packages
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
