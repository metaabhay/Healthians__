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
import { CheckboxItem } from '../ui/CheckboxItem';
import { Separator } from '../ui/Separator';
import { healthProfileSchema, HealthProfileInput } from '@/lib/validations';
import { GENDERS, MENSTRUAL_STATUSES, PREGNANCY_STATUSES, LIFE_STAGES, COMMON_CONDITIONS } from '@/lib/constants';

interface HealthProfileFormProps {
  defaultValues?: Partial<HealthProfileInput>;
  onSubmit: (data: HealthProfileInput) => void;
  isSubmitting?: boolean;
}

export function HealthProfileForm({ defaultValues, onSubmit, isSubmitting }: HealthProfileFormProps) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<HealthProfileInput>({
    resolver: zodResolver(healthProfileSchema),
    defaultValues: {
      gender: 'FEMALE',
      pregnancyStatus: 'NOT_PREGNANT',
      conditions: [],
      privacyFlags: { discreetPackaging: false, privateResults: false, noSensitiveMarketing: false },
      ...defaultValues,
    },
  });

  const gender = watch('gender');
  const menstrualStatus = watch('menstrualStatus');
  const pregnancyStatus = watch('pregnancyStatus');
  const lifeStage = watch('lifeStage');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Help us personalize your health recommendations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                max={new Date().toISOString().split('T')[0]}
                {...register('dateOfBirth')}
                aria-invalid={!!errors.dateOfBirth}
              />
              {errors.dateOfBirth && <p className="text-sm text-red-600">{errors.dateOfBirth.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select id="gender" {...register('gender')} aria-invalid={!!errors.gender}>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>{g.replace('_', ' ')}</option>
                ))}
              </Select>
              {errors.gender && <p className="text-sm text-red-600">{errors.gender.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lifeStage">Life Stage</Label>
            <Select id="lifeStage" {...register('lifeStage')} aria-invalid={!!errors.lifeStage}>
              <option value="">Select life stage</option>
              {LIFE_STAGES.map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </Select>
            {errors.lifeStage && <p className="text-sm text-red-600">{errors.lifeStage.message}</p>}
          </div>

          <Separator />

          {gender === 'FEMALE' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Menstrual Status</Label>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {MENSTRUAL_STATUSES.map((status) => (
                    <CheckboxItem
                      key={status}
                      label={status.replace('_', ' ')}
                      value={status}
                      checked={menstrualStatus === status}
                      onChange={(v, c) => c && setValue('menstrualStatus', v as 'REGULAR' | 'IRREGULAR' | 'PERIMENOPAUSE' | 'POSTMENOPAUSE' | 'NOT_APPLICABLE')}
                    />
                  ))}
                </div>
              </div>

              {(menstrualStatus === 'REGULAR' || menstrualStatus === 'IRREGULAR') && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="lastMenstrualDate">Last Menstrual Period</Label>
                    <Input
                      id="lastMenstrualDate"
                      type="date"
                      max={new Date().toISOString().split('T')[0]}
                      {...register('lastMenstrualDate')}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cycleLength">Typical Cycle Length (days)</Label>
                    <Input
                      id="cycleLength"
                      type="number"
                      min="21"
                      max="45"
                      {...register('cycleLength', { valueAsNumber: true })}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="pregnancyStatus">Pregnancy Status</Label>
                <Select id="pregnancyStatus" {...register('pregnancyStatus')}>
                  {PREGNANCY_STATUSES.map((s) => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </Select>
              </div>

              {pregnancyStatus !== 'NOT_PREGNANT' && (
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input id="dueDate" type="date" {...register('dueDate')} />
                </div>
              )}
            </div>
          )}

          <Separator />

          <div className="space-y-2">
            <Label>Known Health Conditions</Label>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {COMMON_CONDITIONS.map((cond) => (
                <CheckboxItem
                  key={cond}
                  label={cond.replace('_', ' ')}
                  value={cond}
                  checked={watch('conditions')?.includes(cond) || false}
                  onChange={(v, c) => {
                    const current = watch('conditions') || [];
                    setValue('conditions', c ? [...current, v] : current.filter((x) => x !== v));
                  }}
                />
              ))}
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="customCondition">Other Condition</Label>
                <Input
                  id="customCondition"
                  placeholder="Type to add..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (e.currentTarget.value.trim()) {
                        const current = watch('conditions') || [];
                        setValue('conditions', [...current, e.currentTarget.value.trim()]);
                        e.currentTarget.value = '';
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="preparationNotes">Additional Notes</Label>
            <Textarea
              id="preparationNotes"
              placeholder="Any additional information for your care team..."
              {...register('preparationNotes')}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Privacy Preferences</CardTitle>
          <CardDescription>Control how your sensitive health data is handled</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <CheckboxItem
            label="Discreet Packaging"
            value="discreetPackaging"
            description="No Healthians branding on sensitive test kits"
            checked={watch('privacyFlags.discreetPackaging') || false}
            onChange={(v, c) => setValue('privacyFlags.discreetPackaging', c)}
          />
          <CheckboxItem
            label="Private Results"
            value="privateResults"
            description="Require PIN to view sensitive reports"
            checked={watch('privacyFlags.privateResults') || false}
            onChange={(v, c) => setValue('privacyFlags.privateResults', c)}
          />
          <CheckboxItem
            label="No Marketing for Sensitive Categories"
            value="noSensitiveMarketing"
            description="Opt out of promotional emails for fertility, STI, pregnancy, hormonal health"
            checked={watch('privacyFlags.noSensitiveMarketing') || false}
            onChange={(v, c) => setValue('privacyFlags.noSensitiveMarketing', c)}
          />
        </CardContent>
      </Card>

      <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting} size="lg">
        {isSubmitting ? 'Saving...' : 'Save Profile'}
      </Button>
    </form>
  );
}