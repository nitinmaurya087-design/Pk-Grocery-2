import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiRequest } from '../../lib/api';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import type { StorePolicies } from '../../lib/types';
import { ScreenHeader } from '../../components/ScreenHeader';
import { LoadingView } from '../../components/StateViews';

const DEFAULT_TERMS =
  'All product prices, pack sizes, and stock availability are verified by the PK Groceries backend at checkout. Store pickup orders are payable at the counter unless online payment is enabled by the store.';

export default function TermsScreen() {
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<StorePolicies>('/v1/store/policies')
      .then((res) => setText(res.termsText?.trim() || DEFAULT_TERMS))
      .catch(() => setText(DEFAULT_TERMS))
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Terms & Conditions" />
      {loading ? (
        <LoadingView message="Loading terms..." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <Text style={styles.heading}>PK Groceries Terms & Conditions</Text>
            <Text style={styles.body}>{text}</Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.card,
  },
  heading: { fontSize: 17, fontWeight: '800', color: Colors.text },
  body: { fontSize: 14, color: Colors.textSecondary, lineHeight: 22 },
});
