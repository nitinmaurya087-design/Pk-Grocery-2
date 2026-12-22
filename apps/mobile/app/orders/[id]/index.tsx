import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../../lib/api';
import { useCart } from '../../../lib/cart-context';
import { formatPaise } from '../../../lib/format';
import { Colors, Radii, Shadows, Spacing } from '../../../lib/theme';
import type { Order } from '../../../lib/types';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { ErrorStateView, LoadingView } from '../../../components/StateViews';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { refreshCart } = useCart();

  const [order, setOrder] = useState<(Order & { refundedPaise?: number }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest<Order & { refundedPaise?: number }>(
        `/v1/orders/${encodeURIComponent(id)}`,
        {},
        true,
      );
      setOrder(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Order details could not load.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  async function cancelOrder() {
    if (!id || busy) return;
    setBusy(true);
    setError('');
    try {
      await apiRequest(`/v1/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' }, true);
      await loadOrder();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Order could not be cancelled.');
    } finally {
      setBusy(false);
    }
  }

  async function reorderItems() {
    if (!id || busy) return;
    setBusy(true);
    setError('');
    try {
      await apiRequest(`/v1/orders/${encodeURIComponent(id)}/reorder`, { method: 'POST' }, true);
      await refreshCart();
      router.push('/(tabs)/cart');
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
    <View style={styles.screen}>
      <ScreenHeader
        title={order ? order.orderNumber : 'Order Details'}
        subtitle={order ? order.status.replaceAll('_', ' ') : 'Loading'}
      />

      {loading ? (
        <LoadingView message="Loading order details..." />
      ) : error && !order ? (
        <ErrorStateView message={error} onRetry={() => void loadOrder()} />
      ) : !order ? (
        <ErrorStateView message="Order not found." onRetry={() => void loadOrder()} />
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          {error ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <View style={styles.statusRow}>
              <Text style={styles.label}>Order Status</Text>
              <Text style={styles.statusVal}>{order.status.replaceAll('_', ' ')}</Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.label}>Payment Method</Text>
              <Text style={styles.val}>{order.paymentMethod.replaceAll('_', ' ')}</Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.label}>Payment Status</Text>
              <Text style={styles.val}>{order.paymentStatus}</Text>
            </View>
            {(order.refundedPaise ?? 0) > 0 ? (
              <View style={styles.statusRow}>
                <Text style={styles.label}>Refunded</Text>
                <Text style={[styles.val, { color: Colors.success }]}>
                  {formatPaise(order.refundedPaise ?? 0)}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Items ({order.items.length})</Text>
            {order.items.map((item, idx) => (
              <View key={item.id} style={[styles.itemRow, idx > 0 && styles.itemBorder]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{item.productName}</Text>
                  <Text style={styles.itemMeta}>
                    Qty {item.quantity}
                    {item.unitLabel ? ` • ${item.unitLabel}` : ''}
                  </Text>
                </View>
                <Text style={styles.itemTotal}>{formatPaise(item.lineTotalPaise)}</Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Order Total</Text>
              <Text style={styles.totalVal}>{formatPaise(order.totalPaise)}</Text>
            </View>
          </View>

          {order.events && order.events.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Order Timeline</Text>
              {order.events.map((ev) => (
                <View key={ev.id} style={styles.eventRow}>
                  <View style={styles.eventDot} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.eventStatus}>{ev.status.replaceAll('_', ' ')}</Text>
                    {ev.note ? <Text style={styles.eventNote}>{ev.note}</Text> : null}
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.actions}>
            <Pressable
              style={styles.reorderBtn}
              onPress={() => void reorderItems()}
              disabled={busy}
            >
              {busy ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.reorderText}>Reorder Items</Text>
              )}
            </Pressable>

            {canCancel ? (
              <Pressable
                style={styles.cancelBtn}
                onPress={() => void cancelOrder()}
                disabled={busy}
              >
                <Text style={styles.cancelText}>Cancel Order</Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  errorBanner: {
    backgroundColor: Colors.dangerBg,
    borderRadius: Radii.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  errorText: {
    flex: 1,
    color: Colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 4,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statusVal: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primary,
  },
  val: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
  },
  itemBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  itemMeta: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.primary,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingVertical: 4,
  },
  eventDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    marginTop: 4,
  },
  eventStatus: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  eventNote: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  actions: {
    gap: Spacing.md,
  },
  reorderBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  cancelBtn: {
    backgroundColor: Colors.dangerBg,
    borderRadius: Radii.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  cancelText: {
    color: Colors.danger,
    fontSize: 15,
    fontWeight: '800',
  },
});
