'use client';

import { useEffect, useState } from 'react';
import { api, Badge, Card, CardContent, Input } from '@healthians/ui';
import { Search } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface PatientRecord {
  id: string;
  name: string;
  email: string;
  gender?: string;
  healthProfile?: {
    lifeStage?: string;
    pregnancyStatus?: string;
    conditions?: string[];
  } | null;
}

export default function ProviderPatientsPage() {
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .searchPatients(search.trim() || undefined)
      .then((res) => {
        if (active) setPatients(Array.isArray(res) ? res : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Patients</h1>
          <p className="mt-1 text-text-secondary">Search registered patients and view clinical context</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="h-48 rounded-xl border border-border-primary bg-surface-primary animate-pulse" />
      ) : patients.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-text-secondary">
            No patients found.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {patients.map((p) => (
            <Card key={p.id}>
              <CardContent className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-text-primary">{p.name}</p>
                  {p.gender && <Badge variant="outline">{p.gender}</Badge>}
                </div>
                <p className="text-sm text-text-secondary">{p.email}</p>
                {p.healthProfile && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {p.healthProfile.lifeStage && (
                      <Badge variant="secondary">{p.healthProfile.lifeStage}</Badge>
                    )}
                    {(p.healthProfile.conditions || []).map((c) => (
                      <Badge key={c} variant="outline">
                        {c}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
