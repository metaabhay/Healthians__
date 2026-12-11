import { PublicLayout } from '@/components/layout/PublicLayout';

export const dynamic = 'force-dynamic';

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="py-12 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold text-text-primary">Privacy Policy</h1>
        <p className="text-text-secondary">
          Your menstrual cycle data, health profile, and diagnostic interpretations are encrypted in transit and access-controlled on a per-user basis.
        </p>
        <p className="text-text-secondary">
          You can enable discreet packaging, PIN-protected sensitive reports, and opt out of sensitive category communications at any time in your Health Profile.
        </p>
      </div>
    </PublicLayout>
  );
}
