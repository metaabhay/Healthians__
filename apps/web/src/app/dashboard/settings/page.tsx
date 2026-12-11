'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/lib/theme';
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
} from '@healthians/ui';
import { MapPin, Trash2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface AddressItem {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileMsg, setProfileMsg] = useState('');

  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [label, setLabel] = useState('Home');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(true);

  const loadAddresses = async () => {
    const res = await api.getAddresses().catch(() => []);
    setAddresses(Array.isArray(res) ? res : []);
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleSaveAccount = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    const updated = await api.updateMe({ name, phone });
    updateUser(updated);
    setProfileMsg('Account details updated.');
  };

  const handleAddAddress = async (e: FormEvent) => {
    e.preventDefault();
    await api.createAddress({
      label,
      line1,
      city,
      state: stateName,
      postalCode,
      isDefault,
    });
    setLine1('');
    setCity('');
    setStateName('');
    setPostalCode('');
    await loadAddresses();
  };

  const handleDeleteAddress = async (id: string) => {
    await api.deleteAddress(id);
    await loadAddresses();
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Settings</h1>
        <p className="mt-1 text-text-secondary">
          Manage your account details, appearance, and home sample collection addresses.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveAccount} className="space-y-4">
            {profileMsg && (
              <div className="rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-800">
                {profileMsg}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="acct-name">Name</Label>
                <Input id="acct-name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="acct-phone">Phone</Label>
                <Input
                  id="acct-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>
            <Button type="submit">Save Changes</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-3">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <Button
              key={t}
              type="button"
              variant={theme === t ? 'default' : 'outline'}
              onClick={() => setTheme?.(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Collection Addresses
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleAddAddress} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="addr-label">Label</Label>
                <Input id="addr-label" value={label} onChange={(e) => setLabel(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-line1">Address Line 1</Label>
                <Input id="addr-line1" value={line1} onChange={(e) => setLine1(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-city">City</Label>
                <Input id="addr-city" value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-state">State</Label>
                <Input id="addr-state" value={stateName} onChange={(e) => setStateName(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-pin">Postal Code</Label>
                <Input id="addr-pin" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm text-text-secondary">
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                  />
                  Set as default address
                </label>
              </div>
            </div>
            <Button type="submit">Add Address</Button>
          </form>

          <div className="space-y-3">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="flex items-center justify-between rounded-lg border border-border-primary p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-text-primary">{addr.label}</p>
                    {addr.isDefault && <Badge variant="secondary">Default</Badge>}
                  </div>
                  <p className="text-sm text-text-secondary">
                    {addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDeleteAddress(addr.id)}
                  aria-label="Delete address"
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
