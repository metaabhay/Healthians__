import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Separator } from '../ui/Separator';
import { CyclePhaseBadge } from './CyclePhaseBadge';
import { calculateCycleDay, getCyclePhase, BIOMARKER_CYCLE_GUIDANCE } from '@/lib/utils';

interface WomensHealthHubProps {
  userProfile?: {
    age?: number;
    lifeStage?: string;
    menstrualStatus?: string;
    lastMenstrualDate?: string;
    cycleLength?: number;
  };
  onNavigate?: (path: string) => void;
}

export function WomensHealthHub({ userProfile, onNavigate }: WomensHealthHubProps) {
  const cycleDay = userProfile?.lastMenstrualDate ? calculateCycleDay(userProfile.lastMenstrualDate, userProfile?.cycleLength) : null;
  const phase = cycleDay ? getCyclePhase(cycleDay, userProfile?.cycleLength) : null;

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="rounded-2xl bg-gradient-to-br from-primary-50 via-background-primary to-wellness-50 dark:from-primary-900/20 dark:via-background-primary dark:to-wellness-900/20 p-8">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Women&apos;s Health Center</h1>
          <p className="text-text-secondary mb-6">
            Personalized test packages, cycle-aware scheduling, and expert insights for every life stage.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={() => onNavigate?.('/packages/womens-health')}>
              Explore Packages
            </Button>
            <Button variant="outline" size="lg" onClick={() => onNavigate?.('/onboarding/womens-health')}>
              Get Personalized Plan
            </Button>
          </div>
        </div>
      </div>

      {/* Cycle Status Card */}
      {cycleDay && phase && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <CyclePhaseBadge phase={phase} cycleDay={cycleDay} size="lg" />
                <div>
                  <p className="text-sm text-text-tertiary">Your Cycle Status</p>
                  <p className="font-medium text-text-primary">Cycle Day {cycleDay} • {phase}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => onNavigate?.('/booking')}>
                Find Optimal Test Dates
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Category Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { category: 'WOMENS_HEALTH', title: 'General Wellness', description: 'PCOS, Thyroid, Hormonal panels', icon: '🩺', count: 8 },
          { category: 'FERTILITY', title: 'Fertility & Preconception', description: 'AMH, Hormonal, Genetic screening', icon: '🌱', count: 5 },
          { category: 'PREGNANCY', title: 'Pregnancy Care', description: 'Trimester-wise panels, NIPT', icon: '🤰', count: 6 },
          { category: 'MENOPAUSE', title: 'Menopause Wellness', description: 'Hormonal, Bone, Metabolic health', icon: '🌙', count: 4 },
        ].map((cat) => (
          <Card key={cat.category} className="group hover:shadow-medium transition-shadow cursor-pointer" onClick={() => onNavigate?.(`/packages?category=${cat.category}`)}>
            <CardContent className="p-6">
              <div className="text-3xl mb-3">{cat.icon}</div>
              <h3 className="font-semibold text-text-primary mb-1">{cat.title}</h3>
              <p className="text-sm text-text-secondary mb-3">{cat.description}</p>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">{cat.count} packages</Badge>
                <span className="text-text-tertiary">View all →</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { title: 'Cycle Calculator', description: 'Find optimal test days', icon: '📅', action: '/booking/cycle-calculator' },
          { title: 'Health Risk Quiz', description: 'AI-powered assessment', icon: '🧠', action: '/quiz' },
          { title: 'Book for Family', description: 'Manage dependents\' tests', icon: '👨‍👩‍👧‍👦', action: '/family' },
        ].map((action) => (
          <Card key={action.title} className="group hover:shadow-medium transition-shadow cursor-pointer" onClick={() => onNavigate?.(action.action)}>
            <CardContent className="p-6 text-center">
              <div className="text-3xl mb-3">{action.icon}</div>
              <h3 className="font-semibold text-text-primary mb-1">{action.title}</h3>
              <p className="text-sm text-text-secondary">{action.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Educational Content */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Health Guides</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Understanding PCOS', category: 'Condition Guide', readTime: '5 min', href: '/packages/womens-health?category=WOMENS_HEALTH' },
              { title: 'Thyroid & Fertility', category: 'Condition Guide', readTime: '4 min', href: '/packages/womens-health?category=FERTILITY' },
              { title: 'Preparing for AMH Test', category: 'Test Prep', readTime: '3 min', href: '/booking/cycle-calculator' },
              { title: 'Pregnancy Trimester Guide', category: 'Life Stage', readTime: '7 min', href: '/packages/womens-health?category=PREGNANCY' },
            ].map((guide) => (
              <button key={guide.title} className="text-left p-3 rounded-lg hover:bg-surface-secondary transition-colors" onClick={() => onNavigate?.(guide.href)}>
                <p className="font-medium text-text-primary">{guide.title}</p>
                <div className="flex items-center gap-2 mt-1 text-xs">
                  <Badge variant="secondary">{guide.category}</Badge>
                  <span className="text-text-tertiary">{guide.readTime}</span>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}