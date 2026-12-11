'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cn, formatPrice } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Label } from '../ui/Label';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Separator } from '../ui/Separator';
import { bookingSchema, BookingInput } from '@/lib/validations';

export interface BookingSlotOption {
  id: string;
  startTime: string;
  endTime: string;
  date: string;
  cycleDay?: number | null;
  isOptimalWindow?: boolean;
}

export interface SavedAddressOption {
  id: string;
  label: string;
  line1: string;
  city: string;
}

export interface FamilyMemberOption {
  id: string;
  name: string;
  relationship: string;
}

interface BookingFormProps {
  packageCode: string;
  packageName: string;
  packagePrice: number; // in paise
  onSubmit: (data: BookingInput) => void;
  isSubmitting?: boolean;
  availableSlots?: BookingSlotOption[];
  addresses?: SavedAddressOption[];
  familyMembers?: FamilyMemberOption[];
  onAddNewAddress?: () => void;
}

export function BookingForm({
  packageCode,
  packageName,
  packagePrice,
  onSubmit,
  isSubmitting,
  availableSlots = [],
  addresses = [],
  familyMembers = [],
  onAddNewAddress,
}: BookingFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { packageCode },
  });

  const selectedSlot = watch('preferredTimeSlot');
  const selectedDate = watch('preferredDate');

  const filteredSlots = selectedDate
    ? availableSlots.filter((s) => s.date === selectedDate)
    : availableSlots.slice(0, 6);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <input type="hidden" {...register('packageCode')} />

      <Card>
        <CardHeader>
          <CardTitle>{packageName}</CardTitle>
          <CardDescription>
            ₹{formatPrice(packagePrice)} • Select your preferred date and collection slot
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {familyMembers.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="targetUserId">Booking For</Label>
              <Select id="targetUserId" {...register('targetUserId')}>
                <option value="">Myself</option>
                {familyMembers.map((fm) => (
                  <option key={fm.id} value={fm.id}>
                    {fm.name} ({fm.relationship})
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="preferredDate">Preferred Date</Label>
            <Select id="preferredDate" {...register('preferredDate')} aria-invalid={!!errors.preferredDate}>
              <option value="">Select date</option>
              {['Today', 'Tomorrow', '+2 days', '+3 days', '+4 days', '+5 days', '+6 days', '+7 days'].map((d, i) => {
                const date = new Date();
                date.setDate(date.getDate() + i);
                const iso = date.toISOString().split('T')[0];
                return (
                  <option key={d} value={iso}>
                    {d} ({date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })})
                  </option>
                );
              })}
            </Select>
            {errors.preferredDate && <p className="text-sm text-red-600">{errors.preferredDate.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Preferred Time Slot</Label>
            {filteredSlots.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {filteredSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => {
                      setValue('preferredTimeSlot', `${slot.startTime}-${slot.endTime}`);
                      if (!selectedDate) {
                        setValue('preferredDate', slot.date);
                      }
                    }}
                    className={cn(
                      'p-3 rounded-lg border-2 text-left transition-all',
                      selectedSlot === `${slot.startTime}-${slot.endTime}` && (!selectedDate || selectedDate === slot.date)
                        ? 'border-primary bg-primary-50 dark:bg-primary-900/20'
                        : 'border-border-primary hover:border-primary/50',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-text-primary">
                        {slot.startTime} – {slot.endTime}
                      </p>
                      {slot.isOptimalWindow && (
                        <Badge variant="secondary" className="text-[10px]">
                          Optimal
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-text-tertiary">
                      {new Date(slot.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                      {slot.cycleDay ? ` • Cycle Day ${slot.cycleDay}` : ''}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <Select {...register('preferredTimeSlot')}>
                <option value="">Select time window</option>
                <option value="07:00-09:00">Early Morning (7 AM – 9 AM)</option>
                <option value="09:00-12:00">Morning (9 AM – 12 PM)</option>
                <option value="12:00-16:00">Afternoon (12 PM – 4 PM)</option>
                <option value="16:00-20:00">Evening (4 PM – 8 PM)</option>
              </Select>
            )}
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="addressId">Collection Address</Label>
              {onAddNewAddress && (
                <button
                  type="button"
                  onClick={onAddNewAddress}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  + Manage addresses
                </button>
              )}
            </div>
            <Select id="addressId" {...register('addressId')}>
              <option value="">
                {addresses.length > 0 ? 'Select saved address' : 'No saved addresses (optional or add in Settings)'}
              </option>
              {addresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.label} - {addr.line1}, {addr.city}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Special Instructions (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="e.g., Gate code, landmark, preferred female phlebotomist, etc."
              {...register('notes')}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between p-4 rounded-lg bg-surface-secondary border border-border-primary">
        <div>
          <p className="text-sm text-text-secondary">Total Payable</p>
          <p className="text-2xl font-bold text-text-primary">₹{formatPrice(packagePrice)}</p>
        </div>
        <Button type="submit" disabled={isSubmitting} size="lg">
          {isSubmitting ? 'Processing...' : 'Confirm & Pay'}
        </Button>
      </div>
    </form>
  );
}
