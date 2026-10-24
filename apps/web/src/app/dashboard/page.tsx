'use client';

import { useAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Welcome back, {user?.name?.split(' ')[0] || 'User'}!</h1>
        <p className="mt-1 text-text-secondary">Here's an overview of your health dashboard.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Upcoming Bookings</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">0</p>
        </div>
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Recent Reports</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">0</p>
        </div>
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Family Members</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">0</p>
        </div>
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Health Score</p>
          <p className="mt-2 text-3xl font-bold text-primary">—</p>
        </div>
      </div>

      <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <button className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
            Book a Test
          </button>
          <button className="px-4 py-2 rounded-lg border border-border-primary bg-surface-primary font-medium hover:bg-surface-tertiary transition-colors">
            View Reports
          </button>
          <button className="px-4 py-2 rounded-lg border border-border-primary bg-surface-primary font-medium hover:bg-surface-tertiary transition-colors">
            Add Family Member
          </button>
          <button className="px-4 py-2 rounded-lg border border-border-primary bg-surface-primary font-medium hover:bg-surface-tertiary transition-colors">
            Update Health Profile
          </button>
        </div>
      </div>
    </div>
  );
}