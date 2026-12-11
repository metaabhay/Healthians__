'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PackageCard, Input, TestPackage, api } from '@healthians/ui';
import { Search } from 'lucide-react';

export const dynamic = 'force-dynamic';

const CATEGORIES = ['ALL', 'WOMENS_HEALTH', 'FERTILITY', 'PREGNANCY', 'MENOPAUSE', 'GENERAL'];

export default function PackagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'ALL';

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [packages, setPackages] = useState<TestPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getPackages({
        category: category === 'ALL' ? undefined : category,
        search: search.trim() || undefined,
      })
      .then((res) => {
        if (active) setPackages(Array.isArray(res) ? res : []);
      })
      .catch(() => {
        if (active) setError('Unable to load test packages right now. Ensure the API server is running.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, search]);

  return (
    <PublicLayout>
      <div className="py-12 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text-primary">Diagnostic Test Packages</h1>
            <p className="mt-2 text-text-secondary">
              Browse preventive health and women&apos;s diagnostic panels with transparent pricing
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search packages or tests..."
              className="pl-9"
            />
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                category === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-surface-tertiary text-text-secondary hover:text-text-primary'
              }`}
            >
              {cat === 'ALL' ? 'All Packages' : cat.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-900/20 p-4 text-sm text-amber-800 dark:text-amber-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-xl border border-border-primary bg-surface-primary animate-pulse" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="rounded-xl border border-border-primary bg-surface-primary p-12 text-center">
            <p className="text-text-secondary">No test packages matched your filters.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                package={pkg}
                onBook={(selected) => router.push(`/booking?package=${encodeURIComponent(selected.code)}`)}
              />
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
