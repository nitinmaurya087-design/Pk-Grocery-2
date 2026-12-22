import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import { APP_ICON } from '../../lib/assets';
import { ScreenHeader } from '../../components/ScreenHeader';

export default function AboutScreen() {
  return (
    <View style={styles.screen}>
      <ScreenHeader title="About PK Groceries" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroCard}>
          <View style={styles.logoCard}>
            <Image
              source={APP_ICON}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>PK Groceries</Text>
          <Text style={styles.sub}>
            Owned by Ghanshyam Maurya • Musafirkhana, Amethi, UP 227813
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Our Promise</Text>
          <Text style={styles.body}>
            PK Groceries brings everyday Indian kitchen staples, grains, pulses, spices, dairy,
            snacks, and household essentials into a simple mobile ordering experience connected
            directly to our local store inventory.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.pointRow}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
            <Text style={styles.pointText}>Verified pack sizes and transparent store prices</Text>
          </View>
          <View style={styles.pointRow}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
            <Text style={styles.pointText}>Real-time stock availability from store inventory</Text>
          </View>
          <View style={styles.pointRow}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
            <Text style={styles.pointText}>Convenient store pickup & Pay at Store counter</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  heroCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.xs,
    ...Shadows.card,
  },
  logoCard: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: Colors.white,
    padding: 10,
    marginBottom: Spacing.xs,
  },
  logo: { width: '100%', height: '100%' },
  title: { fontSize: 22, fontWeight: '900', color: Colors.white },
  sub: { fontSize: 13, color: '#D4EBDD' },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.card,
  },
  heading: { fontSize: 16, fontWeight: '800', color: Colors.text },
  body: { fontSize: 14, color: Colors.textSecondary, lineHeight: 21 },
  pointRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  pointText: { flex: 1, fontSize: 14, color: Colors.text, fontWeight: '600' },
});
