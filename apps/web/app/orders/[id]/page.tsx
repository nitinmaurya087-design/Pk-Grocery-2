'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  totalPaise: number;
  deliveryPaise: number;
  refundedPaise?: number;
  items: Array<{ id: string; productName: string; quantity: number; lineTotalPaise: number }>;
  events: Array<{ id: string; status: string; note: string | null; createdAt: string }>;
};

export default function OrderDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadOrder = useCallback(() => {
    apiRequest<Order>(`/v1/orders/${encodeURIComponent(params.id)}`, {}, true)
      .then((value) => {
        if (!value) {
          setError('Order not found.');
          return;
        }
        setOrder(value);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Order status could not be loaded.'));
  }, [params.id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  async function cancelOrder() {
    if (!order || busy) return;
    setBusy(true);
    setError('');
    try {
      await apiRequest(`/v1/orders/${encodeURIComponent(order.id)}/cancel`, { method: 'POST' }, true);
      loadOrder();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Order could not be cancelled.');
    } finally {
      setBusy(false);
    }
  }

  async function reorder() {
    if (!order || busy) return;
    setBusy(true);
    setError('');
    try {
      await apiRequest(`/v1/orders/${encodeURIComponent(order.id)}/reorder`, { method: 'POST' }, true);
      router.push('/cart');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reorder items.');
    } finally {
      setBusy(false);
    }
  }

  const canCancel =
    order &&
    (order.status === 'PENDING' || order.status === 'CONFIRMED') &&
    order.paymentStatus !== 'PAID';

  return (
    <main className="wrap section">
      <Link href="/orders">← Your orders</Link>
      {error && (
        <p className="apierror" role="alert">
          {error}
        </p>
      )}
      {!order && !error && <p>Loading order status…</p>}
      {order && (
        <>
          <h1 style={{ marginTop: 24 }}>Order {order.orderNumber}</h1>
          <p className="demo">
            Payment status: {order.paymentStatus}. No payment is marked successful until staff
            verify it.
          </p>
          {(order.refundedPaise ?? 0) > 0 && (
            <p className="status" style={{ display: 'inline-block', marginBottom: 12 }}>
              Refunded: ₹{((order.refundedPaise ?? 0) / 100).toFixed(2)}
            </p>
          )}
          <section className="panel">
            <h2>Status: {order.status.replaceAll('_', ' ')}</h2>
            <h3>Items</h3>
            {order.items.map((item) => (
              <p key={item.id}>
                {item.productName} × {item.quantity}{' '}
                <strong>₹{(item.lineTotalPaise / 100).toFixed(2)}</strong>
              </p>
            ))}
            <p>Delivery: ₹{(order.deliveryPaise / 100).toFixed(2)}</p>
            <p>
              Total: <strong>₹{(order.totalPaise / 100).toFixed(2)}</strong>
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 14 }}>
              <a
                className="cta"
                href={`${API}/api/v1/orders/${encodeURIComponent(order.id)}/invoice.pdf`}
                target="_blank"
                rel="noreferrer"
              >
                Download NON-GST Invoice (PDF)
              </a>
              <button type="button" disabled={busy} onClick={() => void reorder()}>
                {busy ? 'Please wait…' : 'Reorder Items'}
              </button>
              {canCancel && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void cancelOrder()}
                  style={{ background: '#fef2f2', color: '#b91c1c', borderColor: '#fecaca' }}
                >
                  Cancel Order
                </button>
              )}
            </div>
          </section>
          <section className="panel" style={{ marginTop: 14 }}>
            <h2>Order updates</h2>
            {order.events.map((event) => (
              <p key={event.id}>
                {event.status.replaceAll('_', ' ')} ·{' '}
                {new Date(event.createdAt).toLocaleString('en-IN')}
                <br />
                <small>{event.note}</small>
              </p>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
