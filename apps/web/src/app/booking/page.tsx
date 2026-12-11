'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { useAuth } from '@/lib/auth';
import {
  BookingForm,
  BookingInput,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  TestPackage,
  formatPrice,
  api,
} from '@healthians/ui';
import { CheckCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function BookingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const packageCodeParam = searchParams.get('package');
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [packages, setPackages] = useState<TestPackage[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<TestPackage | null>(null);
  const [slots, setSlots] = useState<Array<{ id: string; startTime: string; endTime: string; date: string; cycleDay?: number | null; isOptimalWindow?: boolean }>>([]);
  const [addresses, setAddresses] = useState<Array<{ id: string; label: string; line1: string; city: string }>>([]);
  const [familyMembers, setFamilyMembers] = useState<Array<{ id: string; name: string; relationship: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState<{
    id: string;
    totalAmount: number;
    pkg?: { name: string };
  } | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getPackages()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : [];
        setPackages(list);
        if (packageCodeParam) {
          const found = list.find((p: TestPackage) => p.code === packageCodeParam) || null;
          setSelectedPkg(found);
        } else if (list.length > 0) {
          setSelectedPkg(list[0]);
        }
      })
      .catch(() => {
        if (active) setError('Could not load diagnostic packages.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [packageCodeParam]);

  useEffect(() => {
    if (!isAuthenticated || !selectedPkg) return;
    let active = true;
    Promise.all([
      api.getOptimalSlots(selectedPkg.code).catch(() => []),
      api.getAddresses().catch(() => []),
      api.getFamilyMembers().catch(() => []),
    ]).then(([slotList, addrList, famList]) => {
      if (!active) return;
      setSlots(Array.isArray(slotList) ? slotList : []);
      setAddresses(Array.isArray(addrList) ? addrList : []);
      const mappedFamily = Array.isArray(famList)
        ? famList.map((f: { member: { id: string; name: string }; relationship: string }) => ({
            id: f.member.id,
            name: f.member.name,
            relationship: f.relationship,
          }))
        : [];
      setFamilyMembers(mappedFamily as never);
    });
    return () => {
      active = false;
    };
  }, [isAuthenticated, selectedPkg]);

  const handleCreateBooking = async (data: BookingInput) => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/booking?package=${data.packageCode}`)}`);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const booking = await api.createBooking({
        packageCode: data.packageCode,
        targetUserId: data.targetUserId || undefined,
        preferredDate: data.preferredDate || undefined,
        preferredTimeSlot: data.preferredTimeSlot || undefined,
        addressId: data.addressId || undefined,
        notes: data.notes || undefined,
      });
      setCreatedBooking(booking);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Booking creation failed';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!createdBooking) return;
    setSubmitting(true);
    try {
      await api.confirmPayment(createdBooking.id, { paymentMethod: 'ONLINE' });
      router.push('/dashboard/bookings');
    } catch {
      setError('Payment confirmation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="py-12 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Book a Diagnostic Test</h1>
          <p className="mt-1 text-text-secondary">
            Select your test package and pick a cycle-aware collection slot
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {!authLoading && !isAuthenticated && (
          <Card>
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-sm text-text-secondary">
                Sign in to unlock cycle-aware optimal slots, saved addresses, and instant booking.
              </p>
              <Link href={`/login?redirect=${encodeURIComponent(`/booking${selectedPkg ? `?package=${selectedPkg.code}` : ''}`)}`}>
                <Button size="sm">Sign In to Book</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {createdBooking ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Booking Created — Complete Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-text-secondary">
                Package: <span className="font-medium text-text-primary">{createdBooking.pkg?.name || selectedPkg?.name}</span>
              </p>
              <p className="text-lg font-bold text-text-primary">
                Amount Due: ₹{formatPrice(createdBooking.totalAmount)}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleConfirmPayment} disabled={submitting}>
                  {submitting ? 'Confirming...' : 'Pay & Confirm Booking'}
                </Button>
                <Button variant="outline" onClick={() => router.push('/dashboard/bookings')}>
                  Pay Later (View Bookings)
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : loading ? (
          <div className="h-80 rounded-xl border border-border-primary bg-surface-primary animate-pulse" />
        ) : selectedPkg ? (
          <>
            {packages.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {packages.map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => setSelectedPkg(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedPkg.code === p.code
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-surface-tertiary text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}

            {selectedPkg && (selectedPkg.requiresFasting || selectedPkg.discreetPackaging || selectedPkg.preparationNotes) && (
              <Card>
                <CardContent className="p-4 text-sm space-y-1 text-text-secondary">
                  {selectedPkg.requiresFasting && (
                    <p className="font-medium text-text-primary">Fasting Required (10–12 hours before collection)</p>
                  )}
                  {selectedPkg.discreetPackaging && (
                    <p>Discreet packaging enabled — unbranded kit and confidential handling.</p>
                  )}
                  {selectedPkg.preparationNotes && <p>{selectedPkg.preparationNotes}</p>}
                </CardContent>
              </Card>
            )}

            <BookingForm
              key={selectedPkg.code}
              packageCode={selectedPkg.code}
              packageName={selectedPkg.name}
              packagePrice={selectedPkg.discountedPrice ?? selectedPkg.basePrice}
              availableSlots={slots}
              addresses={addresses}
              familyMembers={familyMembers}
              onAddNewAddress={() => router.push('/dashboard/settings')}
              onSubmit={handleCreateBooking}
              isSubmitting={submitting}
            />
          </>
        ) : (
          <Card>
            <CardContent className="p-8 text-center text-text-secondary">
              No packages available. Seed the database first with <code className="font-mono">pnpm db:seed</code>.
            </CardContent>
          </Card>
        )}
      </div>
    </PublicLayout>
  );
}
