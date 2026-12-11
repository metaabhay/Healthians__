'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { api, Badge, Button, Card, CardContent, CardHeader, CardTitle, formatPrice } from '@healthians/ui';

export const dynamic = 'force-dynamic';

interface DashboardBooking {
  id: string;
  status: string;
  pkg?: { name: string };
}

interface ClinicalOrderItem {
  id: string;
  status: string;
  clinicalNotes: string;
  pkg: { code: string; name: string; discountedPrice?: number; basePrice: number };
  provider?: { name: string };
}

interface RecommendedPkg {
  id: string;
  code: string;
  name: string;
  basePrice: number;
  discountedPrice?: number;
  matchReasons?: string[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [bookingsCount, setBookingsCount] = useState(0);
  const [reportsCount, setReportsCount] = useState(0);
  const [familyCount, setFamilyCount] = useState(0);
  const [hasProfile, setHasProfile] = useState(false);
  const [recommended, setRecommended] = useState<RecommendedPkg[]>([]);
  const [clinicalOrders, setClinicalOrders] = useState<ClinicalOrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getBookings().catch(() => []),
      api.getMyReports().catch(() => []),
      api.getFamilyMembers().catch(() => []),
      api.getHealthProfile().catch(() => null),
      api.getHealthRecommendations().catch(() => []),
      api.getMyClinicalOrders().catch(() => []),
    ])
      .then(([bookings, reports, family, profile, recs, orders]) => {
        if (!active) return;
        const bookingList = Array.isArray(bookings) ? (bookings as DashboardBooking[]) : [];
        const activeBookings = bookingList.filter(
          (b) => !['COMPLETED', 'CANCELLED'].includes(b.status),
        );
        setBookingsCount(activeBookings.length);
        setReportsCount(Array.isArray(reports) ? reports.length : 0);
        setFamilyCount(Array.isArray(family) ? family.length : 0);
        setHasProfile(!!profile);
        setRecommended(Array.isArray(recs) ? recs.slice(0, 3) : []);
        setClinicalOrders(Array.isArray(orders) ? orders : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">
          Welcome back, {user?.name?.split(' ')[0] || 'User'}!
        </h1>
        <p className="mt-1 text-text-secondary">Here&apos;s an overview of your health dashboard.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Active Bookings</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">{loading ? '…' : bookingsCount}</p>
        </div>
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Completed Reports</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">{loading ? '…' : reportsCount}</p>
        </div>
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Family Members</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">{loading ? '…' : familyCount}</p>
        </div>
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Health Profile</p>
          <p className="mt-2 text-xl font-bold text-primary">
            {loading ? '…' : hasProfile ? 'Complete' : 'Setup Needed'}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/booking">
            <Button>Book a Test</Button>
          </Link>
          <Link href="/dashboard/reports">
            <Button variant="outline">View Reports</Button>
          </Link>
          <Link href="/dashboard/family">
            <Button variant="outline">Manage Family</Button>
          </Link>
          <Link href="/dashboard/profile/health">
            <Button variant="outline">Update Health Profile</Button>
          </Link>
          <Link href="/booking/cycle-calculator">
            <Button variant="outline">Cycle Calculator</Button>
          </Link>
        </div>
      </div>

      {clinicalOrders.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Doctor-Recommended Panels</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {clinicalOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-border-primary p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-text-primary">{order.pkg.name}</p>
                    <Badge variant="secondary">{order.status}</Badge>
                  </div>
                  <p className="text-sm text-text-secondary mt-1">{order.clinicalNotes}</p>
                  {order.provider && (
                    <p className="text-xs text-text-tertiary mt-1">Ordered by Dr. {order.provider.name}</p>
                  )}
                </div>
                <Button
                  size="sm"
                  onClick={() => router.push(`/booking?package=${encodeURIComponent(order.pkg.code)}`)}
                >
                  Schedule Now
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {recommended.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recommended for You</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            {recommended.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-lg border border-border-primary p-4"
              >
                <div>
                  <p className="font-semibold text-text-primary">{pkg.name}</p>
                  {pkg.matchReasons && pkg.matchReasons.length > 0 && (
                    <p className="text-xs text-text-secondary mt-1">{pkg.matchReasons[0]}</p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-bold text-text-primary">
                    ₹{formatPrice(pkg.discountedPrice ?? pkg.basePrice)}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => router.push(`/booking?package=${encodeURIComponent(pkg.code)}`)}
                  >
                    Book
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
