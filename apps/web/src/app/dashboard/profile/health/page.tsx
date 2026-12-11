'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import {
  HealthProfileForm,
  HealthProfileInput,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Button,
  api,
} from '@healthians/ui';

export const dynamic = 'force-dynamic';

export default function HealthProfilePage() {
  const { user, updateUser } = useAuth();
  const [defaultValues, setDefaultValues] = useState<Partial<HealthProfileInput> | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pin, setPin] = useState('');
  const [hasPin, setHasPin] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getHealthProfile()
      .then((profile) => {
        if (!active) return;
        if (profile) {
          setDefaultValues({
            name: user?.name,
            dateOfBirth: profile.dateOfBirth ? String(profile.dateOfBirth).split('T')[0] : '',
            gender: profile.gender || 'FEMALE',
            lifeStage: profile.lifeStage || undefined,
            menstrualStatus: profile.menstrualStatus || undefined,
            lastMenstrualDate: profile.lastMenstrualDate
              ? String(profile.lastMenstrualDate).split('T')[0]
              : '',
            cycleLength: profile.cycleLength || 28,
            conditions: Array.isArray(profile.conditions) ? profile.conditions : [],
            pregnancyStatus: profile.pregnancyStatus || 'NOT_PREGNANT',
            dueDate: profile.dueDate ? String(profile.dueDate).split('T')[0] : '',
            privacyFlags: profile.privacyFlags || {
              discreetPackaging: false,
              privateResults: false,
              noSensitiveMarketing: false,
            },
          });
          setHasPin(Boolean(profile.privacyFlags?.hasPin));
        } else {
          setDefaultValues({ name: user?.name, gender: 'FEMALE' });
        }
      })
      .catch(() => {
        if (active) setDefaultValues({ name: user?.name, gender: 'FEMALE' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.name]);

  const handleSubmit = async (data: HealthProfileInput) => {
    setSaving(true);
    setFeedback(null);
    try {
      const { name, preparationNotes: _notes, ...profilePayload } = data;
      const sanitized: Record<string, unknown> = {
        dateOfBirth: profilePayload.dateOfBirth,
        gender: profilePayload.gender,
        conditions: profilePayload.conditions || [],
        pregnancyStatus: profilePayload.pregnancyStatus || 'NOT_PREGNANT',
        privacyFlags: profilePayload.privacyFlags,
      };
      if (profilePayload.lifeStage) sanitized.lifeStage = profilePayload.lifeStage;
      if (profilePayload.menstrualStatus) sanitized.menstrualStatus = profilePayload.menstrualStatus;
      if (profilePayload.lastMenstrualDate) sanitized.lastMenstrualDate = profilePayload.lastMenstrualDate;
      if (profilePayload.cycleLength && !Number.isNaN(profilePayload.cycleLength)) {
        sanitized.cycleLength = profilePayload.cycleLength;
      }
      if (profilePayload.dueDate) sanitized.dueDate = profilePayload.dueDate;

      await api.updateHealthProfile(sanitized);
      if (name && name !== user?.name) {
        await api.updateMe({ name });
        updateUser({ name });
      }
      setFeedback({ type: 'success', message: 'Health profile saved successfully!' });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save health profile. Please check your inputs.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Health Profile</h1>
        <p className="mt-1 text-text-secondary">
          Manage your personal and health information for personalized recommendations.
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-green-300 bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-200'
              : 'border-red-300 bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-200'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {loading ? (
        <div className="h-96 rounded-xl border border-border-primary bg-surface-primary animate-pulse" />
      ) : (
        <>
          <HealthProfileForm onSubmit={handleSubmit} isSubmitting={saving} defaultValues={defaultValues} />

          <Card>
            <CardHeader>
              <CardTitle>Private Reports PIN {hasPin ? '(Configured)' : '(Not Set)'}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="space-y-1 flex-1">
                <Label htmlFor="privacy-pin">4–6 Digit Privacy PIN</Label>
                <Input
                  id="privacy-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter new 4-6 digit PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={!/^\d{4,6}$/.test(pin)}
                onClick={async () => {
                  setFeedback(null);
                  try {
                    await api.updateHealthProfile({
                      privacyFlags: { privateResults: true, pin },
                    });
                    setHasPin(true);
                    setPin('');
                    setFeedback({ type: 'success', message: 'Privacy PIN updated successfully.' });
                  } catch {
                    setFeedback({ type: 'error', message: 'Failed to update privacy PIN.' });
                  }
                }}
              >
                Save PIN
              </Button>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
