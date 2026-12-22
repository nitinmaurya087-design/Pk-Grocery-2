import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { apiRequest, getToken } from '../lib/api';
import { Colors, Radii, Shadows, Spacing } from '../lib/theme';
import { ScreenHeader } from '../components/ScreenHeader';

export default function SettingsScreen() {
  const [signedIn, setSignedIn] = useState(false);
  const [notifyOrders, setNotifyOrders] = useState(true);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getToken().then((t) => setSignedIn(Boolean(t)));
  }, []);

  async function updatePref(field: 'notifyOrderUpdates' | 'marketingOptIn', value: boolean) {
    if (!signedIn || busy) return;
    if (field === 'notifyOrderUpdates') setNotifyOrders(value);
    else setMarketingOptIn(value);

    setBusy(true);
    setStatus('');
    try {
      await apiRequest(
        '/v1/notifications/preferences',
        {
          method: 'PATCH',
          body: JSON.stringify({ [field]: value }),
        },
        true,
      );
      setStatus('Notification preference updated.');
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Could not update preference.');
    } finally {
      setBusy(false);
    }
  }

  const version = Constants.expoConfig?.version ?? '0.1.0';

  return (
    <View style={styles.screen}>
      <ScreenHeader title="App Settings" subtitle="Preferences & app info" />
      <ScrollView contentContainerStyle={styles.content}>
        {status ? (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>{status}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Order Status Updates</Text>
              <Text style={styles.sub}>Receive updates when your order is packed or ready</Text>
            </View>
            <Switch
              value={notifyOrders}
              disabled={!signedIn || busy}
              onValueChange={(v) => void updatePref('notifyOrderUpdates', v)}
              trackColor={{ false: Colors.border, true: Colors.primary }}
            />
          </View>

          <View style={[styles.row, styles.borderTop]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Store Offers &amp; Announcements</Text>
              <Text style={styles.sub}>Occasional updates from PK Groceries</Text>
            </View>
            <Switch
              value={marketingOptIn}
              disabled={!signedIn || busy}
              onValueChange={(v) => void updatePref('marketingOptIn', v)}
              trackColor={{ false: Colors.border, true: Colors.primary }}
            />
          </View>
          {!signedIn ? (
            <Text style={styles.hint}>Sign in to customize notification preferences.</Text>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Application</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Version</Text>
            <Text style={styles.infoVal}>{version}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Package ID</Text>
            <Text style={styles.infoVal}>in.pkgroceries.customer</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Store Location</Text>
            <Text style={styles.infoVal}>Musafirkhana, Amethi (227813)</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  banner: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  bannerText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.card,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: Colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: 4 },
  borderTop: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: Spacing.md },
  label: { fontSize: 14, fontWeight: '700', color: Colors.text },
  sub: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  hint: { fontSize: 12, color: Colors.textMuted },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { fontSize: 13, color: Colors.textSecondary },
  infoVal: { fontSize: 13, fontWeight: '700', color: Colors.text },
});
