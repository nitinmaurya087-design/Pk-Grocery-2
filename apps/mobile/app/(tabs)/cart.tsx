import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest, getToken } from '../../lib/api';
import { useCart } from '../../lib/cart-context';
import { formatPaise } from '../../lib/format';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import { EmptyStateView, ErrorStateView, LoadingView } from '../../components/StateViews';

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cart, refreshCart, setItemQuantity } = useCart();

  const [signedOut, setSignedOut] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadCart = useCallback(
    async (isRefresh = false) => {
      if (!isRefresh) setLoading(true);
      setError('');
      const token = await getToken();
      if (!token) {
        setSignedOut(true);
        setLoading(false);
        setRefreshing(false);
        return;
      }
      setSignedOut(false);
      try {
        await refreshCart();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Cart could not be loaded.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [refreshCart],
  );

  useFocusEffect(
    useCallback(() => {
      void loadCart();
    }, [loadCart]),
  );

  async function handleQuantity(
    itemId: string,
    productId: string,
    nextQty: number,
    variantId?: string | null,
  ) {
    setBusyId(itemId);
    setError('');
    try {
      if (nextQty <= 0) {
        await apiRequest(
          '/v1/cart/items',
          {
            method: 'DELETE',
            body: JSON.stringify({ productId, ...(variantId ? { variantId } : {}) }),
          },
          true,
        );
        await refreshCart();
      } else {
        await setItemQuantity(productId, nextQty, variantId);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update cart.');
    } finally {
      setBusyId(null);
    }
  }

  const items = cart?.items ?? [];
  const subtotalPaise = items.reduce(
    (sum, item) => sum + (item.variant?.pricePaise ?? item.product.pricePaise) * item.quantity,
    0,
  );
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 8 }]}>
        <Text style={styles.kicker}>PK GROCERIES</Text>
        <Text style={styles.title}>Your Cart</Text>
        {!signedOut && items.length > 0 ? (
          <Text style={styles.subtitle}>
            {totalUnits} {totalUnits === 1 ? 'item' : 'items'} ready for checkout
          </Text>
        ) : null}
      </View>

      {loading && !cart ? (
        <LoadingView message="Loading your cart..." />
      ) : signedOut ? (
        <EmptyStateView
          icon="person-circle-outline"
          title="Sign in to view your cart"
          message="Keep your grocery basket synced across sessions and place pickup orders."
          actionLabel="Sign In"
          onAction={() => router.push('/auth/login')}
        />
      ) : error && items.length === 0 ? (
        <ErrorStateView message={error} onRetry={() => void loadCart()} />
      ) : items.length === 0 ? (
        <EmptyStateView
          icon="cart-outline"
          title="Your cart is empty"
          message="Add fresh staples, spices, snacks, or daily essentials from the catalogue."
          actionLabel="Browse Catalogue"
          onAction={() => router.push('/(tabs)')}
        />
      ) : (
        <>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  void loadCart(true);
                }}
                tintColor={Colors.primary}
              />
            }
          >
            {error ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={Colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.listCard}>
              {items.map((item, idx) => {
                const unitPrice = item.variant?.pricePaise ?? item.product.pricePaise;
                const lineTotal = unitPrice * item.quantity;
                const isBusy = busyId === item.id;
                return (
                  <View
                    key={item.id}
                    style={[styles.itemRow, idx > 0 && styles.itemBorder]}
                  >
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {item.product.name}
                      </Text>
                      <Text style={styles.itemMeta}>
                        {item.variant?.name ?? item.product.unitLabel ?? 'Unit'} •{' '}
                        {formatPaise(unitPrice)} each
                      </Text>
                      <Pressable
                        onPress={() =>
                          void handleQuantity(item.id, item.productId, 0, item.variantId)
                        }
                        disabled={isBusy}
                        style={styles.removeBtn}
                      >
                        <Ionicons name="trash-outline" size={14} color={Colors.danger} />
                        <Text style={styles.removeText}>Remove</Text>
                      </Pressable>
                    </View>

                    <View style={styles.itemRight}>
                      <Text style={styles.lineTotal}>{formatPaise(lineTotal)}</Text>
                      <View style={styles.stepper}>
                        <Pressable
                          style={styles.stepBtn}
                          disabled={isBusy}
                          onPress={() =>
                            void handleQuantity(
                              item.id,
                              item.productId,
                              item.quantity - 1,
                              item.variantId,
                            )
                          }
                        >
                          <Ionicons name="remove" size={16} color={Colors.primary} />
                        </Pressable>
                        {isBusy ? (
                          <ActivityIndicator size="small" color={Colors.primary} style={styles.qtyLoader} />
                        ) : (
                          <Text style={styles.qtyText}>{item.quantity}</Text>
                        )}
                        <Pressable
                          style={styles.stepBtn}
                          disabled={isBusy}
                          onPress={() =>
                            void handleQuantity(
                              item.id,
                              item.productId,
                              item.quantity + 1,
                              item.variantId,
                            )
                          }
                        >
                          <Ionicons name="add" size={16} color={Colors.primary} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Order Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Items ({totalUnits})</Text>
                <Text style={styles.summaryVal}>{formatPaise(subtotalPaise)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Store Pickup Fee</Text>
                <Text style={styles.freeTag}>FREE</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Estimated Subtotal</Text>
                <Text style={styles.totalVal}>{formatPaise(subtotalPaise)}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.checkoutBar}>
            <View>
              <Text style={styles.barLabel}>Subtotal</Text>
              <Text style={styles.barTotal}>{formatPaise(subtotalPaise)}</Text>
            </View>
            <Pressable style={styles.checkoutBtn} onPress={() => router.push('/checkout')}>
              <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
              <Ionicons name="arrow-forward" size={18} color={Colors.white} />
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  kicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: Colors.primary,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.text,
    marginTop: 2,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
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
  listCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    ...Shadows.card,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
  },
  itemBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  itemInfo: {
    flex: 1,
    gap: 4,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  itemMeta: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  removeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.danger,
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  lineTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
    height: 34,
    paddingHorizontal: 4,
    gap: 6,
  },
  stepBtn: {
    width: 28,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primary,
    minWidth: 18,
    textAlign: 'center',
  },
  qtyLoader: {
    minWidth: 18,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryVal: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  freeTag: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },
  totalVal: {
    fontSize: 17,
    fontWeight: '900',
    color: Colors.primary,
  },
  checkoutBar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  barLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  barTotal: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.text,
  },
  checkoutBtn: {
    flex: 1,
    maxWidth: 220,
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkoutBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
