import { cn } from '@/lib/utils';
import { Label } from './Label';
import { Checkbox } from './Checkbox';

interface CheckboxItemProps {
  label: string;
  description?: string;
  value: string;
  checked: boolean;
  onChange: (value: string, checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function CheckboxItem({ label, description, value, checked, onChange, disabled, className }: CheckboxItemProps) {
  return (
    <label className={cn('flex items-start gap-3 cursor-pointer', className)}>
      <Checkbox
        type="checkbox"
        value={value}
        checked={checked}
        onChange={(e) => onChange(value, e.target.checked)}
        disabled={disabled}
        className="mt-1"
      />
      <div className="flex-1">
        <span className="text-sm font-medium text-text-primary">{label}</span>
        {description && <p className="text-xs text-text-tertiary mt-0.5">{description}</p>}
      </div>
    </label>
  );
}