import { PublicLayout } from '@/components/layout/PublicLayout';

export const dynamic = 'force-dynamic';

export default function TermsPage() {
  return (
    <PublicLayout>
      <div className="py-12 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-bold text-text-primary">Terms of Service</h1>
        <p className="text-text-secondary">
          Healthians diagnostic bookings, sample collections, and laboratory interpretations are provided for preventive health and clinical support in partnership with certified diagnostic laboratories.
        </p>
        <p className="text-text-secondary">
          Always consult a qualified healthcare provider before making medical decisions based on diagnostic test results.
        </p>
      </div>
    </PublicLayout>
  );
}
