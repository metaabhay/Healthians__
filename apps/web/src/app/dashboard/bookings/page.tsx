'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  api,
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  formatDate,
  formatPrice,
} from '@healthians/ui';

export const dynamic = 'force-dynamic';

interface BookingItem {
  id: string;
  status: string;
  paymentStatus: string;
  scheduledAt?: string;
  totalAmount: number;
  cycleDayAtBooking?: number;
  optimalWindow: boolean;
  notes?: string;
  pkg: { code: string; name: string; discreetPackaging: boolean };
  address?: { label: string; line1: string; city: string };
  labInterpretation?: { id: string; reportId: string } | null;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTimeSlot, setNewTimeSlot] = useState('09:00-10:00');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await api.getBookings();
      setBookings(Array.isArray(data) ? data : []);
    } catch {
      setError('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handlePay = async (id: string) => {
    setBusyId(id);
    try {
      await api.confirmPayment(id, { paymentMethod: 'ONLINE' });
      await loadBookings();
    } catch {
      setError('Payment failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (id: string) => {
    setBusyId(id);
    try {
      await api.cancelBooking(id);
      await loadBookings();
    } catch {
      setError('Could not cancel booking.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReschedule = async (id: string) => {
    if (!newDate) return;
    setBusyId(id);
    try {
      await api.rescheduleBooking({ bookingId: id, newDate, newTimeSlot });
      setRescheduleId(null);
      await loadBookings();
    } catch {
      setError('Could not reschedule booking.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">My Bookings</h1>
          <p className="mt-1 text-text-secondary">Track sample collections, payments, and results</p>
        </div>
        <Link href="/booking">
          <Button>New Booking</Button>
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-xl border border-border-primary bg-surface-primary animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center space-y-4">
            <p className="text-text-secondary">You have no bookings yet.</p>
            <Link href="/packages">
              <Button>Explore Test Packages</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b.id}>
              <CardContent className="p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-text-primary">{b.pkg.name}</h2>
                      <Badge variant="secondary">{b.status}</Badge>
                      <Badge variant={b.paymentStatus === 'PAID' ? 'default' : 'outline'}>
                        {b.paymentStatus}
                      </Badge>
                      {b.optimalWindow && <Badge variant="secondary">Optimal Cycle Window</Badge>}
                      {b.pkg.discreetPackaging && <Badge variant="outline">Discreet</Badge>}
                    </div>
                    <p className="text-sm text-text-secondary">
                      {b.scheduledAt ? `Scheduled: ${formatDate(b.scheduledAt)}` : 'Date not scheduled'}
                      {b.cycleDayAtBooking ? ` • Cycle Day ${b.cycleDayAtBooking}` : ''}
                      {b.address ? ` • ${b.address.label} (${b.address.city})` : ''}
                    </p>
                    {b.notes && <p className="text-xs text-text-tertiary whitespace-pre-line">{b.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold text-text-primary mr-2">
                      ₹{formatPrice(b.totalAmount)}
                    </span>

                    {b.paymentStatus !== 'PAID' && b.status !== 'CANCELLED' && (
                      <Button size="sm" onClick={() => handlePay(b.id)} disabled={busyId === b.id}>
                        Pay Now
                      </Button>
                    )}

                    {!['COMPLETED', 'CANCELLED'].includes(b.status) && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setRescheduleId(rescheduleId === b.id ? null : b.id)}
                        >
                          Reschedule
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCancel(b.id)}
                          disabled={busyId === b.id}
                        >
                          Cancel
                        </Button>
                      </>
                    )}

                    {b.labInterpretation && (
                      <Link href={`/dashboard/reports?bookingId=${b.id}`}>
                        <Button size="sm">View Report</Button>
                      </Link>
                    )}
                  </div>
                </div>

                {rescheduleId === b.id && (
                  <div className="pt-4 border-t border-border-primary grid gap-3 sm:grid-cols-3 items-end">
                    <div className="space-y-1">
                      <Label>New Date</Label>
                      <Input
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Time Slot</Label>
                      <Input
                        value={newTimeSlot}
                        onChange={(e) => setNewTimeSlot(e.target.value)}
                        placeholder="09:00-10:00"
                      />
                    </div>
                    <Button onClick={() => handleReschedule(b.id)} disabled={!newDate || busyId === b.id}>
                      Save New Slot
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
