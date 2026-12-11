'use client';

import { useEffect, useState, FormEvent } from 'react';
import {
  api,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  Textarea,
  TestPackage,
} from '@healthians/ui';

export const dynamic = 'force-dynamic';

interface PatientSummary {
  id: string;
  name: string;
  email: string;
  gender?: string;
}

interface ClinicalOrderSummary {
  id: string;
  status: string;
  clinicalNotes: string;
  createdAt: string;
  pkg: { name: string };
  patient: { name: string; email: string };
}

export default function ProviderDashboardPage() {
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [packages, setPackages] = useState<TestPackage[]>([]);
  const [orders, setOrders] = useState<ClinicalOrderSummary[]>([]);

  const [patientId, setPatientId] = useState('');
  const [packageId, setPackageId] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [ovaries, setOvaries] = useState(true);
  const [uterus, setUterus] = useState(true);
  const [prostate, setProstate] = useState(false);
  const [breasts, setBreasts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    const [pts, pkgs, ords] = await Promise.all([
      api.searchPatients().catch(() => []),
      api.getPackages().catch(() => []),
      api.getProviderClinicalOrders().catch(() => []),
    ]);
    const ptList = Array.isArray(pts) ? pts : [];
    const pkgList = Array.isArray(pkgs) ? pkgs : [];
    setPatients(ptList);
    setPackages(pkgList);
    setOrders(Array.isArray(ords) ? ords : []);
    if (ptList[0] && !patientId) setPatientId(ptList[0].id);
    if (pkgList[0] && !packageId) setPackageId(pkgList[0].id);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateOrder = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback('');
    try {
      await api.createClinicalOrder({
        patientId,
        packageId,
        clinicalNotes,
        organInventory: { ovaries, uterus, prostate, breasts },
      });
      setClinicalNotes('');
      setFeedback('Clinical order created successfully.');
      await loadData();
    } catch {
      setFeedback('Failed to create clinical order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Provider Dashboard</h1>
        <p className="mt-1 text-text-secondary">
          Create organ-inclusive clinical orders and track diagnostic progress.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Total Patients</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">{patients.length}</p>
        </div>
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Clinical Orders</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">{orders.length}</p>
        </div>
        <div className="rounded-xl border border-border-primary bg-surface-primary p-6">
          <p className="text-sm text-text-tertiary">Pending Orders</p>
          <p className="mt-2 text-3xl font-bold text-primary">
            {orders.filter((o) => o.status === 'PENDING').length}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Clinical Order</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateOrder} className="space-y-4">
            {feedback && (
              <div className="rounded-lg border border-border-primary bg-surface-secondary p-3 text-sm text-text-primary">
                {feedback}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="co-patient">Patient</Label>
                <Select
                  id="co-patient"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  required
                >
                  <option value="">Select patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.email})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="co-pkg">Diagnostic Package</Label>
                <Select
                  id="co-pkg"
                  value={packageId}
                  onChange={(e) => setPackageId(e.target.value)}
                  required
                >
                  <option value="">Select package</option>
                  {packages.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Organ Inventory (for inclusive reference ranges)</Label>
              <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={ovaries} onChange={(e) => setOvaries(e.target.checked)} />
                  Ovaries
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={uterus} onChange={(e) => setUterus(e.target.checked)} />
                  Uterus
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={prostate} onChange={(e) => setProstate(e.target.checked)} />
                  Prostate
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={breasts} onChange={(e) => setBreasts(e.target.checked)} />
                  Breasts
                </label>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="co-notes">Clinical Notes</Label>
              <Textarea
                id="co-notes"
                required
                rows={3}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Clinical indication, cycle timing notes, hormone therapy context..."
              />
            </div>

            <Button type="submit" disabled={submitting || !patientId || !packageId}>
              {submitting ? 'Creating Order...' : 'Submit Clinical Order'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Clinical Orders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {orders.length === 0 ? (
            <p className="text-sm text-text-secondary">No clinical orders yet.</p>
          ) : (
            orders.slice(0, 5).map((o) => (
              <div
                key={o.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border border-border-primary p-4"
              >
                <div>
                  <p className="font-medium text-text-primary">
                    {o.patient.name} — {o.pkg.name}
                  </p>
                  <p className="text-xs text-text-secondary">{o.clinicalNotes}</p>
                </div>
                <Badge variant="secondary">{o.status}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
