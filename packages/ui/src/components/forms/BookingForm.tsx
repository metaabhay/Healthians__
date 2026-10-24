'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Separator } from '../ui/Separator';
import { bookingSchema, BookingInput } from '@/lib/validations';

interface BookingFormProps {
  packageCode: string;
  packageName: string;
  packagePrice: number;
  onSubmit: (data: BookingInput) => void;
  isSubmitting?: boolean;
  availableSlots?: { id: string; startTime: string; endTime: string; date: string }[];
}

export function BookingForm({ packageCode, packageName, packagePrice, onSubmit, isSubmitting, availableSlots = [] }: BookingFormProps) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { packageCode },
  });

  const selectedSlot = watch('preferredTimeSlot');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <input type="hidden" {...register('packageCode')} />

      <Card>
        <CardHeader>
          <CardTitle>{packageName}</CardTitle>
          <CardDescription>₹{packagePrice.toLocaleString()} • Select your preferred date and time</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Preferred Date</Label>
            <Select {...register('preferredDate')} aria-invalid={!!errors.preferredDate}>
              <option value="">Select date</option>
              {['Today', 'Tomorrow', '+2 days', '+3 days', '+4 days', '+5 days', '+6 days', '+7 days'].map((d, i) => {
                const date = new Date();
                date.setDate(date.getDate() + i);
                return <option key={d} value={date.toISOString().split('T')[0]}>{d} ({date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })})</option>;
              })}
            </Select>
            {errors.preferredDate && <p className="text-sm text-red-600">{errors.preferredDate.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Preferred Time Slot</Label>
            {availableSlots.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {availableSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setValue('preferredTimeSlot', slot.id)}
                    className={cn(
                      'p-3 rounded-lg border-2 text-left transition-all',
                      selectedSlot === slot.id
                        ? 'border-primary bg-primary-50 dark:bg-primary-900/20'
                        : 'border-border-primary hover:border-primary/50'
                    )}
                  >
                    <p className="font-medium text-text-primary">{slot.startTime} – {slot.endTime}</p>
                    <p className="text-xs text-text-tertiary">{new Date(slot.date).toLocaleDateString('en-IN', { weekday: 'short' })}</p>
                  </button>
                ))}
              </div>
            ) : (
              <Select {...register('preferredTimeSlot')} disabled>
                <option value="">Select date first</option>
                <option value="morning">Morning (8 AM – 12 PM)</option>
                <option value="afternoon">Afternoon (12 PM – 4 PM)</option>
                <option value="evening">Evening (4 PM – 8 PM)</option>
              </Select>
            )}
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="addressId">Collection Address</Label>
            <Select id="addressId" {...register('addressId')}>
              <option value="">Select saved address</option>
              <option value="home">Home - 123 Main St, Bangalore</option>
              <option value="office">Office - 456 Tech Park, Bangalore</option>
              <option value="new">+ Add new address</option>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Special Instructions (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="e.g., Gate code, landmark, preferred phlebotomist gender, etc."
              {...register('notes')}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between p-4 rounded-lg bg-surface-secondary border border-border-primary">
        <div>
          <p className="text-sm text-text-secondary">Total</p>
          <p className="text-2xl font-bold text-text-primary">₹{packagePrice.toLocaleString()}</p>
        </div>
        <Button type="submit" disabled={isSubmitting} size="lg">
          {isSubmitting ? 'Processing...' : 'Continue to Payment'}
        </Button>
      </div>
    </form>
  );
}