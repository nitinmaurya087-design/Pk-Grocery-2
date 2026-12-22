import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest, clearToken, getToken } from '../../lib/api';
import { useCart } from '../../lib/cart-context';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';

type Account = { id: string; name: string; email: string; phone: string; role: string };
type DeviceSession = { id: string; userAgent: string | null; current: boolean; lastUsedAt: string };

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { clearLocalCart } = useCart();

  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState<Account | null>(null);
  const [sessions, setSessions] = useState<DeviceSession[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [devicesOpen, setDevicesOpen] = useState(false);

  const [profilePassword, setProfilePassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setError('');
      void getToken().then(async (token) => {
        if (!active) return;
        setSignedIn(Boolean(token));
        if (!token) {
          setAccount(null);
          setLoading(false);
          return;
        }
        try {
          const [me, devices] = await Promise.all([
            apiRequest<Account>('/v1/auth/me', {}, true),
            apiRequest<DeviceSession[]>('/v1/auth/sessions', {}, true),
          ]);
          if (active) {
            setAccount(me);
            setSessions(devices);
          }
        } catch (e) {
          if (active) setError(e instanceof Error ? e.message : 'Account could not load.');
        } finally {
          if (active) setLoading(false);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  async function signOut() {
    setBusy(true);
    try {
      await apiRequest('/v1/auth/logout', { method: 'POST' }, true);
    } catch {
      // clear local credentials even when offline
    }
    await clearToken();
    clearLocalCart();
    setSignedIn(false);
    setAccount(null);
    setBusy(false);
  }

  async function saveProfile() {
    if (!account) return;
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const updated = await apiRequest<Account>(
        '/v1/auth/profile',
        {
          method: 'PATCH',
          body: JSON.stringify({
            name: account.name,
            email: account.email,
            phone: account.phone,
            ...(profilePassword ? { currentPassword: profilePassword } : {}),
          }),
        },
        true,
      );
      setAccount(updated);
      setProfilePassword('');
      setEditOpen(false);
      setMessage('Account details updated.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Account details could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  async function savePassword() {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await apiRequest(
        '/v1/auth/password',
        {
          method: 'PATCH',
          body: JSON.stringify({ currentPassword, newPassword }),
        },
        true,
      );
      setCurrentPassword('');
      setNewPassword('');
      setPasswordOpen(false);
      setMessage('Password updated successfully.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Password could not be updated.');
    } finally {
      setBusy(false);
    }
  }

  async function revokeDevice(device: DeviceSession) {
    try {
      await apiRequest(`/v1/auth/sessions/${device.id}`, { method: 'DELETE' }, true);
      setSessions((current) => current.filter((item) => item.id !== device.id));
      if (device.current) {
        await clearToken();
        clearLocalCart();
        setSignedIn(false);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign out this device.');
    }
  }

  const initials = account?.name
    ? account.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join('')
    : 'PK';

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 8 }]}>
        <Text style={styles.kicker}>PK GROCERIES</Text>
        <Text style={styles.title}>Profile & Account</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {message ? (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
            <Text style={styles.successText}>{message}</Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={Colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator color={Colors.primary} size="large" style={{ marginTop: 32 }} />
        ) : signedIn && account ? (
          <>
            {/* Customer Card */}
            <View style={styles.profileCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{account.name}</Text>
                <Text style={styles.profileMeta}>{account.email}</Text>
                <Text style={styles.profileMeta}>{account.phone}</Text>
              </View>
            </View>

            {/* Primary Shortcuts */}
            <View style={styles.menuCard}>
              <MenuRow
                icon="receipt-outline"
                label="My Orders"
                sub="Track orders, view items & invoices"
                onPress={() => router.push('/orders')}
              />
              <MenuRow
                icon="location-outline"
                label="Saved Addresses"
                sub="Manage delivery addresses"
                onPress={() => router.push('/addresses')}
              />
              <MenuRow
                icon="list-outline"
                label="Shopping Lists"
                sub="Quick reorder essentials"
                onPress={() => router.push('/lists')}
              />
              <MenuRow
                icon="heart-outline"
                label="Wishlist"
                sub="Saved products"
                onPress={() => router.push('/wishlist')}
              />
              <MenuRow
                icon="notifications-outline"
                label="Notifications"
                sub="Order updates & store alerts"
                onPress={() => router.push('/notifications')}
                last
              />
            </View>

            {/* Account Settings */}
            <View style={styles.menuCard}>
              <MenuRow
                icon="person-outline"
                label="Edit Profile"
                sub="Update name, email, or phone"
                onPress={() => setEditOpen((v) => !v)}
              />
              {editOpen ? (
                <View style={styles.expandBody}>
                  <TextInput
                    value={account.name}
                    onChangeText={(name) => setAccount({ ...account, name })}
                    placeholder="Full name"
                    style={styles.input}
                  />
                  <TextInput
                    value={account.email}
                    onChangeText={(email) => setAccount({ ...account, email })}
                    placeholder="Email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.input}
                  />
                  <TextInput
                    value={account.phone}
                    onChangeText={(phone) => setAccount({ ...account, phone })}
                    placeholder="Phone number"
                    keyboardType="phone-pad"
                    style={styles.input}
                  />
                  <TextInput
                    value={profilePassword}
                    onChangeText={setProfilePassword}
                    placeholder="Current password (only if changing email/phone)"
                    secureTextEntry
                    style={styles.input}
                  />
                  <Pressable
                    style={styles.primaryBtn}
                    onPress={() => void saveProfile()}
                    disabled={busy}
                  >
                    <Text style={styles.primaryBtnText}>
                      {busy ? 'Saving...' : 'Save Profile'}
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              <MenuRow
                icon="lock-closed-outline"
                label="Change Password"
                sub="Update your login password"
                onPress={() => setPasswordOpen((v) => !v)}
              />
              {passwordOpen ? (
                <View style={styles.expandBody}>
                  <View style={styles.passWrap}>
                    <TextInput
                      value={currentPassword}
                      onChangeText={setCurrentPassword}
                      placeholder="Current password"
                      secureTextEntry={!showPass}
                      style={styles.passInput}
                    />
                    <Pressable onPress={() => setShowPass((v) => !v)} hitSlop={8}>
                      <Ionicons
                        name={showPass ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={Colors.textMuted}
                      />
                    </Pressable>
                  </View>
                  <TextInput
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="New password (min 8 characters)"
                    secureTextEntry={!showPass}
                    style={styles.input}
                  />
                  <Pressable
                    style={styles.primaryBtn}
                    onPress={() => void savePassword()}
                    disabled={busy}
                  >
                    <Text style={styles.primaryBtnText}>
                      {busy ? 'Updating...' : 'Update Password'}
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              <MenuRow
                icon="phone-portrait-outline"
                label="Active Devices"
                sub={`${sessions.length} signed-in ${sessions.length === 1 ? 'device' : 'devices'}`}
                onPress={() => setDevicesOpen((v) => !v)}
                last={!devicesOpen}
              />
              {devicesOpen ? (
                <View style={styles.expandBody}>
                  {sessions.map((device) => (
                    <View key={device.id} style={styles.deviceRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.deviceTitle}>
                          {device.current ? 'This device (current)' : device.userAgent || 'Signed-in device'}
                        </Text>
                        <Text style={styles.deviceSub}>
                          Active {new Date(device.lastUsedAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <Pressable onPress={() => void revokeDevice(device)}>
                        <Text style={styles.revokeText}>Revoke</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          </>
        ) : (
          <View style={styles.guestCard}>
            <View style={styles.guestIcon}>
              <Ionicons name="person-outline" size={32} color={Colors.primary} />
            </View>
            <Text style={styles.guestTitle}>Welcome to PK Groceries</Text>
            <Text style={styles.guestSub}>
              Sign in to view your cart, place pickup orders, track order status, and manage your account.
            </Text>
            <View style={styles.guestActions}>
              <Pressable
                style={styles.primaryBtn}
                onPress={() => router.push('/auth/login')}
              >
                <Text style={styles.primaryBtnText}>Sign In</Text>
              </Pressable>
              <Pressable
                style={styles.outlineBtn}
                onPress={() => router.push('/auth/register')}
              >
                <Text style={styles.outlineBtnText}>Create Account</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Store & Legal Info */}
        <Text style={styles.sectionLabel}>STORE & INFORMATION</Text>
        <View style={styles.menuCard}>
          <MenuRow
            icon="information-circle-outline"
            label="About PK Groceries"
            onPress={() => router.push('/info/about' as Href)}
          />
          <MenuRow
            icon="storefront-outline"
            label="Store Info & Contact"
            onPress={() => router.push('/info/contact' as Href)}
          />
          <MenuRow
            icon="help-circle-outline"
            label="Help & Support"
            onPress={() => router.push('/info/help' as Href)}
          />
          <MenuRow
            icon="shield-checkmark-outline"
            label="Privacy Policy"
            onPress={() => router.push('/info/privacy' as Href)}
          />
          <MenuRow
            icon="document-text-outline"
            label="Terms & Conditions"
            onPress={() => router.push('/info/terms' as Href)}
          />
          <MenuRow
            icon="settings-outline"
            label="App Settings"
            onPress={() => router.push('/settings' as Href)}
            last
          />
        </View>

        {signedIn ? (
          <Pressable
            style={styles.logoutBtn}
            onPress={() => void signOut()}
            disabled={busy}
          >
            <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function MenuRow({
  icon,
  label,
  sub,
  onPress,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sub?: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.menuRow,
        !last && styles.menuBorder,
        pressed && { backgroundColor: Colors.surfaceAlt },
      ]}
      onPress={onPress}
    >
      <View style={styles.menuIcon}>
        <Ionicons name={icon} size={20} color={Colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.menuLabel}>{label}</Text>
        {sub ? <Text style={styles.menuSub}>{sub}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
    </Pressable>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  successBanner: {
    backgroundColor: Colors.successBg,
    borderRadius: Radii.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  successText: {
    flex: 1,
    color: Colors.success,
    fontSize: 13,
    fontWeight: '700',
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
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    ...Shadows.card,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '900',
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  profileMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  menuCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.card,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
    gap: Spacing.md,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  menuSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
  expandBody: {
    padding: Spacing.lg,
    backgroundColor: Colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.md,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    height: 46,
    fontSize: 14,
    color: Colors.text,
  },
  passWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    height: 46,
  },
  passInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
  outlineBtn: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Radii.md,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  deviceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  deviceSub: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  revokeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.danger,
  },
  guestCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
    ...Shadows.card,
  },
  guestIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.text,
  },
  guestSub: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  guestActions: {
    width: '100%',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.dangerBg,
    borderRadius: Radii.md,
    height: 48,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    color: Colors.danger,
    fontSize: 15,
    fontWeight: '800',
  },
});
