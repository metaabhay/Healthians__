import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BiomarkerChip } from './BiomarkerChip';
import { formatPrice } from '@/lib/utils';

export interface TestPackage {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  targetLifeStages: string[];
  targetGenders: string[];
  basePrice: number;
  discountedPrice?: number;
  biomarkers: string[];
  cycleDayGuidance: Record<string, string>;
  pregnancyTrimester?: string;
  isSensitive: boolean;
  discreetPackaging: boolean;
  requiresFasting: boolean;
  preparationNotes?: string;
  isActive: boolean;
  sortOrder?: number;
}

interface PackageCardProps {
  package: TestPackage;
  variant?: 'default' | 'featured' | 'compact';
  showCycleGuidance?: boolean;
  onBook: (pkg: TestPackage) => void;
}

export function PackageCard({ package: pkg, variant = 'default', showCycleGuidance = true, onBook }: PackageCardProps) {
  const isSensitive = pkg.isSensitive;
  const cycleGuidance = pkg.cycleDayGuidance || {};

  return (
    <Card className={cn(
      'group relative overflow-hidden transition-all duration-normal',
      'hover:shadow-medium hover:-translate-y-0.5',
      variant === 'featured' && 'ring-2 ring-primary/20 border-primary/30',
      variant === 'compact' && 'p-4'
    )}>
      {isSensitive && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-wellness-100/90 dark:bg-wellness-900/90 text-wellness-700 dark:text-wellness-300 text-xs font-medium">
          <Lock className="h-3 w-3" />
          Discreet
        </div>
      )}

      <CardContent className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="secondary" className="text-xs">
            {pkg.category.replace('_', ' ')}
          </Badge>
          {pkg.pregnancyTrimester && (
            <Badge variant="outline" className="text-xs text-accent border-accent">
              {pkg.pregnancyTrimester.replace('_', ' ')}
            </Badge>
          )}
        </div>

        <div className="mb-4">
          <h3 className="text-lg font-semibold text-text-primary line-clamp-1">{pkg.name}</h3>
          <p className="text-text-secondary line-clamp-2 mt-1">{pkg.description}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {pkg.biomarkers.slice(0, 5).map((bio, i) => (
            <BiomarkerChip key={bio} code={bio} cycleDay={cycleGuidance[bio]} />
          ))}
          {pkg.biomarkers.length > 5 && (
            <Badge variant="outline" className="text-xs text-text-tertiary">
              +{pkg.biomarkers.length - 5} more
            </Badge>
          )}
        </div>

        {showCycleGuidance && Object.keys(cycleGuidance).length > 0 && (
          <div className="mb-4 p-3 rounded-md bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800">
            <p className="text-xs font-medium text-primary-700 dark:text-primary-300 mb-1">Optimal timing:</p>
            <div className="flex flex-wrap gap-1">
              {Object.entries(cycleGuidance).map(([bio, day]) => (
                <Badge key={bio} variant="outline" className="text-[10px] px-1.5 py-0.5">
                  {bio}: {day}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-border-primary">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-text-primary">₹{formatPrice(pkg.discountedPrice || pkg.basePrice)}</span>
            {pkg.discountedPrice && (
              <span className="text-sm line-through text-text-tertiary">₹{formatPrice(pkg.basePrice)}</span>
            )}
          </div>
          <Button size="sm" variant={isSensitive ? 'wellness' : 'default'} onClick={() => onBook(pkg)} className="w-full sm:w-auto">
            {isSensitive ? 'Book Discreetly' : 'Book Now'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

import { Lock } from 'lucide-react';