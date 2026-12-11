'use client';

import React from 'react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { Badge } from '../ui/Badge';
import { CheckboxItem } from '../ui/CheckboxItem';
import { Separator } from '../ui/Separator';
import { formatPrice } from '@/lib/utils';
import { ChevronRight, Check, Loader2 } from 'lucide-react';

const WIZARD_STEPS = [
  { id: 1, title: 'Age & Cycle', description: 'Basic information' },
  { id: 2, title: 'Life Stage', description: 'Where you are in your journey' },
  { id: 3, title: 'Health Goals', description: 'What you want to achieve' },
  { id: 4, title: 'Your Plan', description: 'Personalized recommendations' },
];

interface LifeStageWizardProps {
  onComplete?: (data: WizardData) => void | Promise<void>;
  onBookPackage?: (packageCode: string) => void;
  initialData?: Partial<WizardData>;
}

interface WizardData {
  age: number;
  menstrualStatus?: string;
  lastMenstrualDate?: string;
  cycleLength?: number;
  lifeStage?: string;
  goal?: string;
  conditions: string[];
  pregnancyTrimester?: string;
}

export function LifeStageWizard({ onComplete, onBookPackage, initialData }: LifeStageWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<WizardData>({
    age: initialData?.age || 28,
    menstrualStatus: initialData?.menstrualStatus,
    lastMenstrualDate: initialData?.lastMenstrualDate,
    cycleLength: initialData?.cycleLength || 28,
    lifeStage: initialData?.lifeStage,
    goal: initialData?.goal,
    conditions: initialData?.conditions || [],
    pregnancyTrimester: initialData?.pregnancyTrimester,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateData = (updates: Partial<WizardData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onComplete?.(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRecommendations = (): TestPackage[] => {
    // Simplified recommendation logic - would be API call in real app
    const recommendations: TestPackage[] = [];
    if (data.lifeStage === 'REPRODUCTIVE' || data.goal === 'TRYING_TO_CONCEIVE') {
      recommendations.push(
        { code: 'PCOS_PANEL', name: 'PCOS Hormonal Panel', price: 2499 },
        { code: 'FERTILITY_PRECONCEPTION', name: 'Fertility & Preconception', price: 3999 },
      );
    }
    if (data.lifeStage === 'PREGNANT') {
      recommendations.push(
        { code: 'PREGNANCY_TRIMESTER_1', name: 'First Trimester Panel', price: 2999 },
      );
    }
    if (data.lifeStage === 'PERIMENOPAUSE' || data.lifeStage === 'POSTMENOPAUSE') {
      recommendations.push(
        { code: 'MENOPAUSE_WELLNESS', name: 'Perimenopause & Menopause Wellness', price: 3499 },
      );
    }
    recommendations.push({ code: 'THYROID_DEEP_DIVE', name: 'Thyroid Comprehensive', price: 1899 });
    return recommendations;
  };

  const recommendations = getRecommendations();

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {WIZARD_STEPS.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'relative flex h-10 w-10 items-center justify-center rounded-full font-medium transition-all',
                    currentStep >= step.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-surface-tertiary text-text-tertiary'
                  )}
                >
                  {currentStep > step.id ? <Check className="h-5 w-5" /> : step.id}
                </div>
                <span className="mt-1 text-xs text-text-tertiary text-center max-w-[80px]">
                  {step.title}
                </span>
              </div>
              {index < WIZARD_STEPS.length - 1 && (
                <div
                  className={cn(
                    'hidden h-0.5 flex-1 max-w-20 transition-colors',
                    currentStep > step.id ? 'bg-primary' : 'bg-border-primary'
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="animate-fade-in">
        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Age & Cycle</CardTitle>
              <CardDescription>Help us personalize your health recommendations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  min="10"
                  max="100"
                  value={data.age}
                  onChange={(e) => updateData({ age: parseInt(e.target.value) || 28 })}
                />
              </div>
              <div className="space-y-2">
                <Label>Menstrual Cycle</Label>
                <div className="space-y-3">
                  <CheckboxItem
                    label="Regular cycles (21-35 days)"
                    value="REGULAR"
                    checked={data.menstrualStatus === 'REGULAR'}
                    onChange={(v, c) => c && updateData({ menstrualStatus: v })}
                  />
                  <CheckboxItem
                    label="Irregular cycles"
                    value="IRREGULAR"
                    checked={data.menstrualStatus === 'IRREGULAR'}
                    onChange={(v, c) => c && updateData({ menstrualStatus: v })}
                  />
                  <CheckboxItem
                    label="Perimenopause (irregular, changing cycles)"
                    value="PERIMENOPAUSE"
                    checked={data.menstrualStatus === 'PERIMENOPAUSE'}
                    onChange={(v, c) => c && updateData({ menstrualStatus: v })}
                  />
                  <CheckboxItem
                    label="Postmenopause (no periods for 12+ months)"
                    value="POSTMENOPAUSE"
                    checked={data.menstrualStatus === 'POSTMENOPAUSE'}
                    onChange={(v, c) => c && updateData({ menstrualStatus: v })}
                  />
                  <CheckboxItem
                    label="Not applicable"
                    value="NOT_APPLICABLE"
                    checked={data.menstrualStatus === 'NOT_APPLICABLE'}
                    onChange={(v, c) => c && updateData({ menstrualStatus: v })}
                  />
                </div>
              </div>
              {data.menstrualStatus !== 'NOT_APPLICABLE' && data.menstrualStatus !== 'POSTMENOPAUSE' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="lmp">Last Period Date</Label>
                    <Input
                      id="lmp"
                      type="date"
                      max={new Date().toISOString().split('T')[0]}
                      value={data.lastMenstrualDate || ''}
                      onChange={(e) => updateData({ lastMenstrualDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cycle-length">Typical Cycle Length</Label>
                    <Input
                      id="cycle-length"
                      type="number"
                      min="21"
                      max="45"
                      value={data.cycleLength || 28}
                      onChange={(e) => updateData({ cycleLength: Math.max(21, Math.min(45, parseInt(e.target.value) || 28)) })}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {currentStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 2: Life Stage & Goal</CardTitle>
              <CardDescription>Where are you in your health journey?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Current Life Stage</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {['REPRODUCTIVE', 'PRECONCEPTION', 'PREGNANT', 'POSTPARTUM', 'PERIMENOPAUSE', 'POSTMENOPAUSE'].map((stage) => (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => updateData({ lifeStage: stage })}
                      className={cn(
                        'p-4 rounded-lg border-2 text-left transition-all',
                        data.lifeStage === stage
                          ? 'border-primary bg-primary-50 dark:bg-primary-900/20'
                          : 'border-border-primary hover:border-primary/50'
                      )}
                    >
                      <p className="font-medium text-text-primary">{stage.replace('_', ' ')}</p>
                      <p className="text-xs text-text-tertiary mt-1">
                        {stage === 'REPRODUCTIVE' && 'Regular cycles, not trying to conceive'}
                        {stage === 'PRECONCEPTION' && 'Actively trying to get pregnant'}
                        {stage === 'PREGNANT' && 'Currently pregnant'}
                        {stage === 'POSTPARTUM' && 'Within 1 year of delivery'}
                        {stage === 'PERIMENOPAUSE' && 'Transitioning to menopause (40s-50s)'}
                        {stage === 'POSTMENOPAUSE' && 'Post-menopause (55+)'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
              {data.lifeStage === 'PREGNANT' && (
                <div className="space-y-2">
                  <Label>Which Trimester?</Label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {['TRIMESTER_1', 'TRIMESTER_2', 'TRIMESTER_3'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => updateData({ pregnancyTrimester: t })}
                        className={cn(
                          'p-4 rounded-lg border-2 text-center transition-all',
                          data.pregnancyTrimester === t
                            ? 'border-primary bg-primary-50 dark:bg-primary-900/20'
                            : 'border-border-primary hover:border-primary/50'
                        )}
                      >
                        {t.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {currentStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 3: Health Goals & Conditions</CardTitle>
              <CardDescription>What are you looking to achieve?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Primary Goal</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {['WELLNESS', 'TRYING_TO_CONCEIVE', 'PREGNANT', 'POSTPARTUM', 'MANAGING_CONDITION'].map((goal) => (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => updateData({ goal })}
                      className={cn(
                        'p-4 rounded-lg border-2 text-left transition-all',
                        data.goal === goal
                          ? 'border-primary bg-primary-50 dark:bg-primary-900/20'
                          : 'border-border-primary hover:border-primary/50'
                      )}
                    >
                      <p className="font-medium text-text-primary">{goal.replace('_', ' ')}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Known Conditions (select all that apply)</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {['PCOS', 'THYROID', 'ENDOMETRIOSIS', 'DIABETES', 'HYPERTENSION', 'ANEMIA', 'VITAMIN_D_DEFICIENCY', 'B12_DEFICIENCY', 'INFERTILITY'].map((cond) => (
                    <CheckboxItem
                      key={cond}
                      label={cond.replace('_', ' ')}
                      value={cond}
                      checked={data.conditions.includes(cond)}
                      onChange={(v, c) => updateData({ conditions: c ? [...data.conditions, v] : data.conditions.filter((x) => x !== v) })}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {currentStep === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 4: Your Personalized Plan</CardTitle>
              <CardDescription>Based on your profile, here are our top recommendations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-lg bg-surface-secondary border border-border-primary">
                <h4 className="font-medium text-text-primary mb-3">Your Profile Summary</h4>
                <dl className="grid gap-2 sm:grid-cols-2 text-sm">
                  <dt className="text-text-tertiary">Age</dt>
                  <dd className="text-text-primary">{data.age}</dd>
                  <dt className="text-text-tertiary">Life Stage</dt>
                  <dd className="text-text-primary">{data.lifeStage?.replace('_', ' ') || 'Not specified'}</dd>
                  <dt className="text-text-tertiary">Goal</dt>
                  <dd className="text-text-primary">{data.goal?.replace('_', ' ') || 'Not specified'}</dd>
                  <dt className="text-text-tertiary">Conditions</dt>
                  <dd className="text-text-primary">{data.conditions.length > 0 ? data.conditions.join(', ') : 'None'}</dd>
                </dl>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-text-primary">Recommended Packages</h4>
                {recommendations.map((pkg) => (
                  <div
                    key={pkg.code}
                    className="flex items-center justify-between p-4 rounded-lg border border-border-primary bg-surface-primary hover:bg-surface-secondary transition-colors"
                  >
                    <div>
                      <p className="font-medium text-text-primary">{pkg.name}</p>
                      <p className="text-sm text-text-tertiary">{pkg.code.replace('_', ' ')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-text-primary">₹{pkg.price.toLocaleString()}</span>
                      <Button size="sm" onClick={() => onBookPackage ? onBookPackage(pkg.code) : onComplete?.(data)}>Book</Button>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-text-tertiary">
                Click &quot;Save &amp; Continue&quot; below to save your profile and explore personalized packages.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Navigation */}
      <div className="mt-6 flex justify-between">
        <Button variant="ghost" onClick={handleBack} disabled={currentStep === 1}>
          Back
        </Button>
        <div className="flex gap-2">
          {currentStep < 4 && <Button onClick={handleNext}>Next</Button>}
          {currentStep === 4 && (
            <Button onClick={handleSubmit} disabled={isSubmitting} size="lg">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save & Continue'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

interface TestPackage { code: string; name: string; price: number; }