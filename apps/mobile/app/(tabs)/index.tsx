import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest, getToken } from '../../lib/api';
import { APP_ICON } from '../../lib/assets';
import { useCart } from '../../lib/cart-context';
import { getCategoryVisual } from '../../lib/format';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import type { Category, CheckoutConfig, Product } from '../../lib/types';
import { ProductCard } from '../../components/ProductCard';
import { ErrorStateView, LoadingView } from '../../components/StateViews';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.max(154, Math.min(182, (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2));

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { itemCount, getProductQuantity, addToCart, setItemQuantity, refreshCart } = useCart();

  const [categories, setCategories] = useState<Category[]>([]);
  const [popular, setPopular] = useState<Product[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [recent, setRecent] = useState<Product[]>([]);
  const [storeConfig, setStoreConfig] = useState<CheckoutConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [searchText, setSearchText] = useState('');

  const loadHome = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setError('');
    try {
      const [cats, popRes, featRes, newRes, cfg] = await Promise.all([
        apiRequest<Category[]>('/v1/categories'),
        apiRequest<{ items: Product[] }>('/v1/products?sort=popular&pageSize=10'),
        apiRequest<{ items: Product[] }>('/v1/products?sort=featured&pageSize=10'),
        apiRequest<{ items: Product[] }>('/v1/products?sort=newest&pageSize=10'),
        apiRequest<CheckoutConfig>('/v1/store/checkout-config').catch(() => null),
      ]);
      setCategories(cats);
      setPopular(popRes.items);
      setFeatured(featRes.items);
      setRecent(newRes.items);
      setStoreConfig(cfg);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to load PK Groceries catalogue right now.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadHome();
  }, [loadHome]);

  const offers = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of [...popular, ...featured, ...recent]) {
      if (p.comparePaise && p.comparePaise > p.pricePaise && !map.has(p.id)) {
        map.set(p.id, p);
      }
    }
    return [...map.values()].slice(0, 10);
  }, [popular, featured, recent]);

  const topCategories = useMemo(
    () => categories.filter((c) => !c.parentId).slice(0, 8),
    [categories],
  );

  async function handleAdd(product: Product) {
    setNotice('');
    if (!(await getToken())) {
      router.push('/auth/login');
      return;
    }
    try {
      await addToCart(product.id, 1);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not add item to cart.');
    }
  }

  async function handleChangeQty(product: Product, nextQty: number) {
    setNotice('');
    try {
      await setItemQuantity(product.id, nextQty);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not update quantity.');
    }
  }

  function submitSearch() {
    const q = searchText.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  }

  function renderProductRow(title: string, data: Product[], sortParam: string) {
    if (data.length === 0) return null;
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Pressable
            onPress={() => router.push(`/search?sort=${encodeURIComponent(sortParam)}`)}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAll}>See all</Text>
            <Ionicons name="chevron-forward" size={14} color={Colors.primary} />
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {data.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              quantityInCart={getProductQuantity(item.id)}
              onPress={() => router.push(`/products/${encodeURIComponent(item.slug)}`)}
              onAdd={() => handleAdd(item)}
              onChangeQuantity={(qty) => handleChangeQty(item, qty)}
              style={{ width: CARD_WIDTH }}
            />
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Top Branded Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <View style={styles.brandRow}>
          <View style={styles.brandLeft}>
            <View style={styles.logoBadge}>
              <Image
                source={APP_ICON}
                style={styles.logoImg}
                resizeMode="contain"
              />
            </View>
            <View>
              <Text style={styles.brandName}>PK Groceries</Text>
              <View style={styles.storeLocRow}>
                <Ionicons name="storefront-outline" size={12} color={Colors.primary} />
                <Text style={styles.storeLocText}>
                  {storeConfig?.deliveryEnabled
                    ? 'Store Pickup & Local Delivery'
                    : 'Store Pickup • Pay at Store'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.iconBtn}
              onPress={() => router.push('/notifications')}
              accessibilityLabel="Notifications"
            >
              <Ionicons name="notifications-outline" size={21} color={Colors.text} />
            </Pressable>
            <Pressable
              style={styles.iconBtn}
              onPress={() => router.push('/(tabs)/cart')}
              accessibilityLabel="Open cart"
            >
              <Ionicons name="cart-outline" size={21} color={Colors.text} />
              {itemCount > 0 ? (
                <View style={styles.cartDot}>
                  <Text style={styles.cartDotText}>{itemCount > 9 ? '9+' : itemCount}</Text>
                </View>
              ) : null}
            </Pressable>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={Colors.textMuted} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={submitSearch}
            returnKeyType="search"
            placeholder="Search atta, dal, oil, spices, snacks..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
          {searchText.length > 0 ? (
            <Pressable onPress={() => setSearchText('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {loading ? (
        <LoadingView message="Loading store catalogue..." />
      ) : error ? (
        <ErrorStateView message={error} onRetry={() => void loadHome()} />
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void refreshCart();
                void loadHome(true);
              }}
              tintColor={Colors.primary}
            />
          }
        >
          {notice ? (
            <View style={styles.noticeBanner}>
              <Ionicons name="information-circle" size={18} color={Colors.danger} />
              <Text style={styles.noticeText}>{notice}</Text>
            </View>
          ) : null}

          {/* Store Banner */}
          <Pressable style={styles.promoBanner} onPress={() => router.push('/(tabs)/categories')}>
            <View style={styles.promoContent}>
              <View style={styles.promoPill}>
                <Text style={styles.promoPillText}>NEIGHBOURHOOD STORE</Text>
              </View>
              <Text style={styles.promoTitle}>Daily Essentials & Fresh Groceries</Text>
              <Text style={styles.promoSub}>
                Order online & pick up at the PK Groceries counter with zero extra fees.
              </Text>
              <View style={styles.promoCta}>
                <Text style={styles.promoCtaText}>Browse Aisles</Text>
                <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
              </View>
            </View>
            <View style={styles.promoArt}>
              <Ionicons name="basket" size={44} color="#D4EBDD" />
            </View>
          </Pressable>

          {/* Featured Categories */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Shop by Category</Text>
              <Pressable
                onPress={() => router.push('/(tabs)/categories')}
                style={styles.seeAllBtn}
              >
                <Text style={styles.seeAll}>All {categories.length}</Text>
                <Ionicons name="chevron-forward" size={14} color={Colors.primary} />
              </Pressable>
            </View>

            <View style={styles.catGrid}>
              {topCategories.map((cat) => {
                const visual = getCategoryVisual(cat.slug);
                return (
                  <Pressable
                    key={cat.id}
                    style={styles.catCard}
                    onPress={() =>
                      router.push(
                        `/search?categoryId=${encodeURIComponent(cat.id)}&title=${encodeURIComponent(cat.name)}`,
                      )
                    }
                  >
                    <View style={[styles.catIconBox, { backgroundColor: visual.bg }]}>
                      <MaterialCommunityIcons
                        name={visual.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                        size={24}
                        color={visual.tint}
                      />
                    </View>
                    <Text style={styles.catName} numberOfLines={2}>
                      {cat.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {offers.length > 0 ? renderProductRow('Special Offers', offers, 'popular') : null}
          {renderProductRow('Popular Essentials', popular, 'popular')}
          {renderProductRow('Best Sellers', featured, 'featured')}
          {renderProductRow('Recently Added', recent, 'newest')}
        </ScrollView>
      )}
    </View>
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
    gap: Spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  brandName: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  storeLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  storeLocText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartDotText: {
    color: Colors.white,
    fontSize: 9,
    fontWeight: '800',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    height: 44,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    paddingVertical: 0,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: Spacing.lg,
    gap: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  noticeBanner: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.dangerBg,
    borderRadius: Radii.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    color: Colors.danger,
    fontWeight: '600',
  },
  promoBanner: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    ...Shadows.card,
  },
  promoContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  promoPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  promoPillText: {
    color: '#D4EBDD',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  promoTitle: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 23,
    marginTop: 2,
  },
  promoSub: {
    color: '#D4EBDD',
    fontSize: 12,
    lineHeight: 17,
  },
  promoCta: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
  },
  promoCtaText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  promoArt: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: Spacing.md,
  },
  sectionHeader: {
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  catGrid: {
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  catCard: {
    width: '23%',
    minWidth: 74,
    flexGrow: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  catIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 14,
  },
  horizontalList: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
});
