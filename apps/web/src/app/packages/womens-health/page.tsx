'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { WomensHealthHub, PackageCard, TestPackage, api } from '@healthians/ui';
import { useAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default function WomensHealthPackagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuth();
  const category = searchParams.get('category') || 'ALL';

  const [packages, setPackages] = useState<TestPackage[]>([]);
  const [userProfile, setUserProfile] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const fetchPackages =
      category === 'ALL' ? api.getWomensHealthPackages() : api.getPackages({ category });

    Promise.all([
      fetchPackages,
      isAuthenticated ? api.getHealthProfile().catch(() => null) : Promise.resolve(null),
    ])
      .then(([pkgs, profile]) => {
        if (!active) return;
        setPackages(Array.isArray(pkgs) ? pkgs : []);
        if (profile) setUserProfile(profile);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, isAuthenticated]);

  return (
    <PublicLayout>
      <div className="py-12 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Women&apos;s Health Packages</h1>
          <p className="mt-2 text-text-secondary">
            Curated diagnostic panels for every life stage and health goal
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'WOMENS_HEALTH', 'PREGNANCY', 'FERTILITY', 'MENOPAUSE'].map((cat) => (
            <button
              key={cat}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                category === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-surface-tertiary text-text-secondary hover:text-text-primary'
              }`}
              onClick={() =>
                router.push(
                  cat === 'ALL'
                    ? '/packages/womens-health'
                    : `/packages/womens-health?category=${cat}`,
                )
              }
            >
              {cat === 'ALL' ? "All Women's Health" : cat.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-xl border border-border-primary bg-surface-primary animate-pulse" />
            ))}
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

        <WomensHealthHub
          userProfile={userProfile as never}
          onNavigate={(path) => router.push(path)}
        />
      </div>
    </PublicLayout>
  );
}
