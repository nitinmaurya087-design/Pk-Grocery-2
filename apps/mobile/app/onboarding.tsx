import { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radii, Spacing } from '../lib/theme';

const ONBOARDED_KEY = 'pk-onboarded-v1';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    icon: 'basket' as const,
    accent: '#E7F3EC',
    iconColor: '#18683C',
    title: 'Everyday Indian Groceries',
    body: 'Browse verified staples, grains, spices, dairy, snacks, and fresh produce from PK Groceries.',
  },
  {
    id: '2',
    icon: 'pricetag' as const,
    accent: '#FEF3C7',
    iconColor: '#B45309',
    title: 'Clear Pack Sizes & Pricing',
    body: 'See exact pack weights, live stock availability, and transparent MRP vs. store prices.',
  },
  {
    id: '3',
    icon: 'storefront' as const,
    accent: '#E0F2FE',
    iconColor: '#0369A1',
    title: 'Quick Store Pickup & Tracking',
    body: 'Order from your phone, pay at the store counter, and track every step until ready for pickup.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ index?: number | null | undefined }> }) => {
      if (viewableItems[0]?.index !== undefined && viewableItems[0].index !== null) {
        setIndex(viewableItems[0].index);
      }
    },
  ).current;

  async function finish() {
    await SecureStore.setItemAsync(ONBOARDED_KEY, '1').catch(() => null);
    router.replace('/(tabs)');
  }

  function handleNext() {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    } else {
      void finish();
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 20) }]}>
      <View style={styles.topRow}>
        <Text style={styles.brand}>PK GROCERIES</Text>
        <Pressable onPress={() => void finish()} hitSlop={10}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
            <View style={[styles.illustration, { backgroundColor: item.accent }]}>
              <Ionicons name={item.icon} size={68} color={item.iconColor} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <View key={s.id} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>

        <Pressable style={styles.cta} onPress={handleNext}>
          <Text style={styles.ctaText}>
            {index === SLIDES.length - 1 ? 'Start Shopping' : 'Continue'}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={Colors.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
  },
  brand: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: Colors.primary,
  },
  skip: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxxl,
    gap: Spacing.lg,
  },
  illustration: {
    width: 156,
    height: 156,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.text,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.lg,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  cta: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
