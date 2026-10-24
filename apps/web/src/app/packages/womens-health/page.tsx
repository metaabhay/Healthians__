'use client';

import { PublicLayout } from '@/components/layout/PublicLayout';
import { WomensHealthHub } from '@healthians/ui';
import { useSearchParams } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function WomensHealthPackagesPage() {
  const searchParams = useSearchParams();
  const category = searchParams.get('category') || 'WOMENS_HEALTH';

  return (
    <PublicLayout>
      <main className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-text-primary">Women's Health Packages</h1>
            <p className="mt-2 text-text-secondary">Curated diagnostic panels for every life stage and health goal</p>
          </div>

          {/* Category Tabs */}
          <div className="mb-8 flex flex-wrap gap-2">
            {['WOMENS_HEALTH', 'PREGNANCY', 'FERTILITY', 'MENOPAUSE'].map((cat) => (
              <button
                key={cat}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  category === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-surface-tertiary text-text-secondary hover:text-text-primary'
                }`}
                onClick={() => (window.location.href = `/packages/womens-health?category=${cat}`)}
              >
                {cat.replace('_', ' ')}
              </button>
            ))}
          </div>

          <WomensHealthHub userProfile={{}} onNavigate={(path) => (window.location.href = path)} />
        </div>
      </main>
    </PublicLayout>
  );
}