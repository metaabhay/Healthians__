import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Checkbox } from '../ui/Checkbox';
import { Label } from '../ui/Label';
import { Separator } from '../ui/Separator';
import { Lock, EyeOff, Package, Bell } from 'lucide-react';

interface PrivacyFlags {
  discreetPackaging: boolean;
  privateResults: boolean;
  noSensitiveMarketing: boolean;
}

interface PrivacyTogglesProps {
  flags: PrivacyFlags;
  onChange: (flags: PrivacyFlags) => void;
}

export function PrivacyToggles({ flags, onChange }: PrivacyTogglesProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Privacy & Discretion</h3>
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4 p-4 rounded-lg border border-border-primary bg-surface-secondary">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Package className="h-5 w-5 text-text-tertiary" />
                <span className="font-medium text-text-primary">Discreet Packaging</span>
              </div>
              <p className="text-sm text-text-secondary">
                No Healthians branding on sample collection kits for sensitive tests (fertility, STI, pregnancy, hormonal).
              </p>
            </div>
            <Checkbox
              checked={flags.discreetPackaging}
              onChange={(e) => onChange({ ...flags, discreetPackaging: e.target.checked })}
              className="mt-1 flex-shrink-0"
            />
          </div>

          <div className="flex items-start justify-between gap-4 p-4 rounded-lg border border-border-primary bg-surface-secondary">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <EyeOff className="h-5 w-5 text-text-tertiary" />
                <span className="font-medium text-text-primary">Private Results</span>
              </div>
              <p className="text-sm text-text-secondary">
                Require PIN to view sensitive reports. Hidden from family dashboard unless explicitly shared.
              </p>
            </div>
            <Checkbox
              checked={flags.privateResults}
              onChange={(e) => onChange({ ...flags, privateResults: e.target.checked })}
              className="mt-1 flex-shrink-0"
            />
          </div>

          <div className="flex items-start justify-between gap-4 p-4 rounded-lg border border-border-primary bg-surface-secondary">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Bell className="h-5 w-5 text-text-tertiary" />
                <span className="font-medium text-text-primary">No Marketing for Sensitive Categories</span>
              </div>
              <p className="text-sm text-text-secondary">
                Opt out of promotional emails for fertility, STI, pregnancy, and hormonal health categories.
              </p>
            </div>
            <Checkbox
              checked={flags.noSensitiveMarketing}
              onChange={(e) => onChange({ ...flags, noSensitiveMarketing: e.target.checked })}
              className="mt-1 flex-shrink-0"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}