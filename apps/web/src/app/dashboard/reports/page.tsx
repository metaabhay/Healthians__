'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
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
  InterpretationCard,
  BiomarkerInterpretation,
  formatDate,
} from '@healthians/ui';
import { Download, Lock } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface ReportItem {
  id: string;
  bookingId: string;
  reportId: string;
  receivedAt: string;
  payload: {
    interpretations?: BiomarkerInterpretation[];
  };
  booking?: {
    pkg?: { name: string; category: string; isSensitive: boolean };
  };
}

export default function ReportsPage() {
  const searchParams = useSearchParams();
  const focusBookingId = searchParams.get('bookingId');

  const [reports, setReports] = useState<ReportItem[]>([]);
  const [selected, setSelected] = useState<ReportItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const [pinRequired, setPinRequired] = useState(false);
  const [unlockedIds, setUnlockedIds] = useState<Record<string, boolean>>({});
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([api.getMyReports(), api.getHealthProfile().catch(() => null)])
      .then(([res, profile]) => {
        if (!active) return;
        const list = Array.isArray(res) ? (res as ReportItem[]) : [];
        setReports(list);
        const flags = profile?.privacyFlags as { privateResults?: boolean; hasPin?: boolean } | undefined;
        setPinRequired(Boolean(flags?.privateResults && flags?.hasPin));
        if (focusBookingId) {
          setSelected(list.find((r) => r.bookingId === focusBookingId) || list[0] || null);
        } else {
          setSelected(list[0] || null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [focusBookingId]);

  const isSelectedLocked = Boolean(
    selected &&
      pinRequired &&
      selected.booking?.pkg?.isSensitive &&
      !unlockedIds[selected.bookingId],
  );

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setPinError('');
    setVerifyingPin(true);
    try {
      const res = await api.verifyReportPin(pinInput);
      if (res.valid) {
        setUnlockedIds((prev) => ({ ...prev, [selected.bookingId]: true }));
        setPinInput('');
      } else {
        setPinError('Incorrect PIN. Please try again.');
      }
    } catch {
      setPinError('Unable to verify PIN. Enter 4-6 digits.');
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleDownload = async (bookingId: string) => {
    setDownloading(true);
    try {
      const blob = await api.downloadReport(bookingId);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `healthians-report-${bookingId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Lab Reports &amp; Interpretations</h1>
        <p className="mt-1 text-text-secondary">
          Structured biomarker insights with cycle-aware context and downloadable PDF reports
        </p>
      </div>

      {loading ? (
        <div className="h-64 rounded-xl border border-border-primary bg-surface-primary animate-pulse" />
      ) : reports.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-text-secondary">
            No lab reports have been received yet. Once a lab partner submits results for a booking, they will appear here.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3">
            {reports.map((rep) => (
              <button
                key={rep.id}
                onClick={() => {
                  setSelected(rep);
                  setPinError('');
                }}
                className={`w-full text-left rounded-xl border p-4 transition-colors ${
                  selected?.id === rep.id
                    ? 'border-primary bg-primary-50/40 dark:bg-primary-900/20'
                    : 'border-border-primary bg-surface-primary hover:bg-surface-secondary'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-text-primary">
                    {rep.booking?.pkg?.name || 'Diagnostic Report'}
                  </p>
                  <Badge variant="secondary">{rep.reportId}</Badge>
                </div>
                <p className="text-xs text-text-tertiary mt-1">
                  Received {formatDate(rep.receivedAt)}
                  {rep.booking?.pkg?.isSensitive ? ' • Sensitive' : ''}
                </p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 space-y-4">
            {selected && (
              <>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>{selected.booking?.pkg?.name || 'Report Details'}</CardTitle>
                      <p className="text-sm text-text-secondary mt-1">
                        Report ID: {selected.reportId} • {formatDate(selected.receivedAt)}
                      </p>
                    </div>
                    {!isSelectedLocked && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(selected.bookingId)}
                        disabled={downloading}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        {downloading ? 'Downloading...' : 'Download PDF'}
                      </Button>
                    )}
                  </CardHeader>
                </Card>

                {isSelectedLocked ? (
                  <Card>
                    <CardContent className="p-8 max-w-sm mx-auto text-center space-y-4">
                      <div className="mx-auto w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center">
                        <Lock className="h-6 w-6 text-primary" />
                      </div>
                      <h2 className="text-lg font-semibold text-text-primary">
                        Sensitive Report Protected
                      </h2>
                      <p className="text-sm text-text-secondary">
                        Enter your privacy PIN to view and download this sensitive diagnostic report.
                      </p>
                      <form onSubmit={handleUnlock} className="space-y-3 text-left">
                        {pinError && <p className="text-sm text-red-600">{pinError}</p>}
                        <div className="space-y-1">
                          <Label htmlFor="report-pin">Privacy PIN</Label>
                          <Input
                            id="report-pin"
                            type="password"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="4-6 digit PIN"
                            value={pinInput}
                            onChange={(e) => setPinInput(e.target.value)}
                            required
                          />
                        </div>
                        <Button type="submit" className="w-full" disabled={verifyingPin}>
                          {verifyingPin ? 'Verifying...' : 'Unlock Report'}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {(selected.payload?.interpretations || []).map((item, idx) => (
                      <InterpretationCard key={`${item.biomarkerCode}-${idx}`} data={item} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
