'use client';

import { useEffect, useState, FormEvent } from 'react';
import Link from 'next/link';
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
  GENDERS,
} from '@healthians/ui';
import { Trash2, UserPlus } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface FamilyItem {
  id: string;
  relationship: string;
  canManage: boolean;
  member: {
    id: string;
    name: string;
    email: string;
    gender?: string;
    dateOfBirth?: string;
  };
}

export default function FamilyPage() {
  const [members, setMembers] = useState<FamilyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('Sister');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('FEMALE');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getFamilyMembers();
      setMembers(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.addFamilyMember({
        name,
        relationship,
        email: email.trim() || undefined,
        gender,
        dateOfBirth: dateOfBirth || undefined,
        canManage: true,
      });
      setName('');
      setEmail('');
      setDateOfBirth('');
      await load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not add family member';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (id: string) => {
    await api.removeFamilyMember(id);
    await load();
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Family Members</h1>
        <p className="mt-1 text-text-secondary">
          Add parents, partners, or dependents so you can book tests on their behalf.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Add Family Member
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="fm-name">Full Name</Label>
                <Input
                  id="fm-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ananya Sharma"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="fm-rel">Relationship</Label>
                <Select
                  id="fm-rel"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                >
                  {['Mother', 'Sister', 'Daughter', 'Partner', 'Father', 'Other'].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="fm-email">Email (optional)</Label>
                <Input
                  id="fm-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="member@example.com"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="fm-gender">Gender</Label>
                <Select id="fm-gender" value={gender} onChange={(e) => setGender(e.target.value)}>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g.replace(/_/g, ' ')}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="fm-dob">Date of Birth (optional)</Label>
                <Input
                  id="fm-dob"
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Member'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {loading ? (
          <div className="h-32 rounded-xl border border-border-primary bg-surface-primary animate-pulse" />
        ) : members.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-text-secondary">
              No family members added yet.
            </CardContent>
          </Card>
        ) : (
          members.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-text-primary">{item.member.name}</p>
                    <Badge variant="secondary">{item.relationship}</Badge>
                  </div>
                  <p className="text-xs text-text-tertiary mt-1">
                    {item.member.email.endsWith('@family.local') ? 'Managed dependent' : item.member.email}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href="/booking">
                    <Button size="sm" variant="outline">
                      Book Test
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRemove(item.id)}
                    aria-label={`Remove ${item.member.name}`}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
