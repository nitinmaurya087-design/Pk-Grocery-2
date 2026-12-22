import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiRequest } from '../../lib/api';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import type { StorePolicies } from '../../lib/types';
import { ScreenHeader } from '../../components/ScreenHeader';
import { LoadingView } from '../../components/StateViews';

const DEFAULT_PRIVACY =
  'PK Groceries collects only the account, contact, and order details needed to prepare your grocery orders and provide customer support. Your authentication tokens are stored securely on your device.';

export default function PrivacyScreen() {
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<StorePolicies>('/v1/store/policies')
      .then((res) => setText(res.privacyPolicyText?.trim() || DEFAULT_PRIVACY))
      .catch(() => setText(DEFAULT_PRIVACY))
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Privacy Policy" />
      {loading ? (
        <LoadingView message="Loading privacy policy..." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <Text style={styles.heading}>PK Groceries Privacy Policy</Text>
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
