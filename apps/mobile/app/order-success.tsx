import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatPaise } from '../lib/format';
import { Colors, Radii, Shadows, Spacing } from '../lib/theme';

export default function OrderSuccessScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    orderId?: string;
    orderNumber?: string;
    totalPaise?: string;
    paymentMethod?: string;
  }>();

  const totalPaise = Number(params.totalPaise ?? 0);
  const isPickup = params.paymentMethod === 'PAY_AT_STORE';

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: Math.max(insets.top, 24), paddingBottom: Math.max(insets.bottom, 24) },
      ]}
    >
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark-circle" size={64} color={Colors.primary} />
        </View>
        <Text style={styles.kicker}>ORDER PLACED</Text>
        <Text style={styles.title}>Thank you for your order!</Text>
        {params.orderNumber ? (
          <Text style={styles.orderNum}>Order #{params.orderNumber}</Text>
        ) : null}

        {totalPaise > 0 ? (
          <View style={styles.amountPill}>
            <Text style={styles.amountLabel}>Order Total</Text>
            <Text style={styles.amountVal}>{formatPaise(totalPaise)}</Text>
          </View>
        ) : null}

        <Text style={styles.body}>
          {isPickup
            ? 'Your order has been sent to PK Groceries for store pickup. Payment remains pending until you pay at the store counter.'
            : 'Your order has been received by PK Groceries. Track its preparation status in real time.'}
        </Text>

        <View style={styles.actions}>
          {params.orderId ? (
            <Pressable
              style={styles.primaryBtn}
              onPress={() => router.replace(`/orders/${encodeURIComponent(params.orderId!)}` as Href)}
            >
              <Text style={styles.primaryText}>Track Order</Text>
            </Pressable>
          ) : null}

          <Pressable style={styles.outlineBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.outlineText}>Continue Shopping</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.md,
    ...Shadows.card,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: Colors.primary,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.text,
    textAlign: 'center',
  },
  orderNum: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textSecondary,
  },
  amountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
  },
  amountLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  amountVal: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.primary,
  },
  body: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },
  actions: {
    width: '100%',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  outlineBtn: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Radii.md,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '800',
  },
});
