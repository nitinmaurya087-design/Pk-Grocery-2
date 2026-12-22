import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Colors, Spacing } from '../lib/theme';
import { APP_ICON } from '../lib/assets';

const ONBOARDED_KEY = 'pk-onboarded-v1';

export default function SplashScreen() {
  const router = useRouter();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();

    let active = true;
    const timer = setTimeout(async () => {
      try {
        const seen = await SecureStore.getItemAsync(ONBOARDED_KEY);
        if (!active) return;
        router.replace((seen ? '/(tabs)' : '/onboarding') as Href);
      } catch {
        if (active) router.replace('/(tabs)');
      }
    }, 950);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fade, router, scale]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.brandWrap, { opacity: fade, transform: [{ scale }] }]}>
        <View style={styles.logoCard}>
          <Image source={APP_ICON} style={styles.logo} resizeMode="contain" />
        </View>
        <Text style={styles.title}>PK Groceries</Text>
        <Text style={styles.tagline}>Fresh essentials from your neighbourhood store</Text>
      </Animated.View>
      <Text style={styles.footer}>Trusted local quality • Transparent pricing</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  brandWrap: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  logoCard: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: Colors.white,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: -0.4,
  },
  tagline: {
    fontSize: 15,
    color: '#D4EBDD',
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 22,
  },
  footer: {
    position: 'absolute',
    bottom: 42,
    fontSize: 12,
    fontWeight: '600',
    color: '#A7D7BA',
    letterSpacing: 0.4,
  },
});
