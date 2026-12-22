import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import { ScreenHeader } from '../../components/ScreenHeader';

const FAQS = [
  {
    q: 'How do I place an order?',
    a: 'Add items to your cart, go to Checkout, select Store Pickup (Pay at Store), and tap Place Order.',
  },
  {
    q: 'When can I cancel an order?',
    a: 'Orders can be cancelled online while in Pending or Confirmed status before payment is marked Paid.',
  },
  {
    q: 'Why is Delivery or UPI unavailable?',
    a: 'Delivery, COD, UPI, and online card payments only appear when configured and enabled by the store owner.',
  },
  {
    q: 'Forgot your password?',
    a: 'Please contact PK Groceries store staff for account recovery assistance.',
  },
];

export default function HelpScreen() {
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Help & Support" />
      <ScrollView contentContainerStyle={styles.content}>
        {FAQS.map((item) => (
          <View key={item.q} style={styles.card}>
            <Text style={styles.q}>{item.q}</Text>
            <Text style={styles.a}>{item.a}</Text>
          </View>
        ))}

        <Pressable style={styles.cta} onPress={() => router.push('/notifications')}>
          <Ionicons name="chatbox-ellipses-outline" size={18} color={Colors.white} />
          <Text style={styles.ctaText}>Open Support Tickets</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxxl },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.xs,
    ...Shadows.card,
  },
  q: { fontSize: 15, fontWeight: '800', color: Colors.text },
  a: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },
  cta: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { color: Colors.white, fontSize: 15, fontWeight: '800' },
});
