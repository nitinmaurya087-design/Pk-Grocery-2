import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../lib/api';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import type { CheckoutConfig } from '../../lib/types';
import { ScreenHeader } from '../../components/ScreenHeader';

export default function ContactScreen() {
  const [config, setConfig] = useState<CheckoutConfig | null>(null);

  useEffect(() => {
    apiRequest<CheckoutConfig>('/v1/store/checkout-config')
      .then(setConfig)
      .catch(() => null);
  }, []);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Store Info & Contact" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name="storefront-outline" size={22} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Store Name & Location</Text>
              <Text style={styles.val}>
                PK Groceries • Musafirkhana, Amethi, Uttar Pradesh 227813
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name="time-outline" size={22} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Business Hours</Text>
              <Text style={styles.val}>Daily, 06:00 – 22:00 (Asia/Kolkata)</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name="call-outline" size={22} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Support Phone & Email</Text>
              <Text style={styles.val}>+91 8317010462 • nitinmaurya087@gmail.com</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name="bag-check-outline" size={22} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Fulfilment</Text>
              <Text style={styles.val}>
                {config?.pickupEnabled !== false ? 'Store Pickup Enabled' : 'Pickup Paused'}
                {config?.deliveryEnabled ? ' • Local Delivery Enabled' : ' • Delivery Not Enabled Yet'}
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name="card-outline" size={22} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Accepted Payments</Text>
              <Text style={styles.val}>
                Pay at Store
                {config?.upiEnabled ? ' • Store UPI' : ''}
                {config?.razorpayEnabled ? ' • Razorpay' : ''}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Need Assistance?</Text>
          <Text style={styles.body}>
            For order changes, billing questions, or product availability inquiries, visit the PK
            Groceries store counter or raise a support ticket from Notifications & Support when
            signed in.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.lg,
    ...Shadows.card,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 12, color: Colors.textMuted, fontWeight: '600' },
  val: { fontSize: 14, color: Colors.text, fontWeight: '700', marginTop: 2 },
  heading: { fontSize: 16, fontWeight: '800', color: Colors.text },
  body: { fontSize: 14, color: Colors.textSecondary, lineHeight: 21 },
});
