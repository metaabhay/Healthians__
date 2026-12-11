'use client';

import { useEffect, useState } from 'react';
import { api, Badge, Card, CardContent, ORDER_STATUSES, Select, formatDate } from '@healthians/ui';

export const dynamic = 'force-dynamic';

interface OrderItem {
  id: string;
  status: string;
  clinicalNotes: string;
  createdAt: string;
  pkg: { name: string };
  patient: { name: string; email: string };
}

export default function ProviderOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getProviderClinicalOrders();
      setOrders(Array.isArray(res) ? res : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    await api.updateClinicalOrderStatus(id, status);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Clinical Orders</h1>
        <p className="mt-1 text-text-secondary">Manage and update status of ordered diagnostic panels</p>
      </div>

      {loading ? (
        <div className="h-48 rounded-xl border border-border-primary bg-surface-primary animate-pulse" />
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-text-secondary">
            No clinical orders created yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-text-primary">{order.pkg.name}</p>
                    <Badge variant="secondary">{order.status}</Badge>
                  </div>
                  <p className="text-sm text-text-secondary">
                    Patient: {order.patient.name} ({order.patient.email}) • {formatDate(order.createdAt)}
                  </p>
                  <p className="text-xs text-text-tertiary mt-1">{order.clinicalNotes}</p>
                </div>
                <div className="w-48">
                  <Select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </Select>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
