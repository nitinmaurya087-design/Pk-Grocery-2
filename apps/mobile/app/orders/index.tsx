import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest, getToken } from '../../lib/api';
import { formatPaise } from '../../lib/format';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import type { Order } from '../../lib/types';
import { ScreenHeader } from '../../components/ScreenHeader';
import { EmptyStateView, ErrorStateView, LoadingView } from '../../components/StateViews';

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setError('');
    const token = await getToken();
    if (!token) {
      router.replace('/auth/login');
      return;
    }
    try {
      const data = await apiRequest<Order[]>('/v1/orders', {}, true);
      setOrders(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Orders could not load.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="My Orders" subtitle="Order history & status" />

      {loading ? (
        <LoadingView message="Loading your orders..." />
      ) : error ? (
        <ErrorStateView message={error} onRetry={() => void load()} />
      ) : !orders || orders.length === 0 ? (
        <EmptyStateView
          icon="receipt-outline"
          title="No orders yet"
          message="Your placed pickup orders and receipts will appear here."
          actionLabel="Start Shopping"
          onAction={() => router.replace('/(tabs)')}
        />
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void load(true);
              }}
              tintColor={Colors.primary}
            />
          }
        >
          {orders.map((order) => {
            const cancelled = order.status === 'CANCELLED';
            const delivered = order.status === 'DELIVERED';
            return (
              <Pressable
                key={order.id}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.94 }]}
                onPress={() => router.push(`/orders/${order.id}`)}
              >
                <View style={styles.topRow}>
                  <Text style={styles.orderNum}>{order.orderNumber}</Text>
                  <View
                    style={[
                      styles.badge,
                      cancelled
                        ? { backgroundColor: Colors.dangerBg }
                        : delivered
                          ? { backgroundColor: Colors.successBg }
                          : { backgroundColor: Colors.primaryLight },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        cancelled
                          ? { color: Colors.danger }
                          : delivered
                            ? { color: Colors.success }
                            : { color: Colors.primary },
                      ]}
                    >
                      {order.status.replaceAll('_', ' ')}
                    </Text>
                  </View>
                </View>

                <Text style={styles.meta}>
                  {new Date(order.createdAt).toLocaleDateString()} • Payment:{' '}
                  {order.paymentStatus}
                </Text>

                <View style={styles.bottomRow}>
                  <Text style={styles.total}>{formatPaise(order.totalPaise)}</Text>
                  <View style={styles.viewRow}>
                    <Text style={styles.viewText}>View Details</Text>
                    <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
                  </View>
                </View>
              </Pressable>
            );
          })}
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
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  orderNum: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  meta: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  total: {
    fontSize: 17,
    fontWeight: '900',
    color: Colors.text,
  },
  viewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
});
