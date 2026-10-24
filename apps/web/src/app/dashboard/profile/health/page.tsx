'use client';

import { useAuth } from '@/lib/auth';
import { HealthProfileForm } from '@healthians/ui';

export const dynamic = 'force-dynamic';

export default function HealthProfilePage() {
  const { user, updateUser, isLoading } = useAuth();

  const handleSubmit = (data: any) => {
    console.log('Saving profile:', data);
    updateUser?.({ name: data.name || user?.name });
    alert('Profile saved successfully!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Health Profile</h1>
        <p className="mt-1 text-text-secondary">Manage your personal and health information for personalized recommendations.</p>
      </div>

      <HealthProfileForm onSubmit={handleSubmit} isSubmitting={isLoading} defaultValues={{ name: user?.name }} />
    </div>
  );
}