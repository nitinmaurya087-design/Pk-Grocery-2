import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest, getToken } from '../../lib/api';
import { useCart } from '../../lib/cart-context';
import { formatPaise, getCategoryVisual, getDiscountPercent, resolveImageUrl } from '../../lib/format';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import type { Product, ProductVariant } from '../../lib/types';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ErrorStateView, LoadingView } from '../../components/StateViews';

export default function ProductDetailsScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [imageError, setImageError] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest<Product | null>(`/v1/products/${encodeURIComponent(slug)}`);
      if (!data) {
        setError('This product is no longer available.');
        setProduct(null);
      } else {
        setProduct(data);
        setSelectedVariant(data.variants?.[0] ?? null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load product details.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  async function handleAddToCart() {
    if (!product) return;
    setNotice('');
    if (!(await getToken())) {
      router.push('/auth/login');
      return;
    }
    setBusy(true);
    try {
      await addToCart(product.id, quantity, selectedVariant?.id ?? null);
      setNotice('Added to your cart.');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not add product to cart.');
    } finally {
      setBusy(false);
    }
  }

  const activePrice = selectedVariant?.pricePaise ?? product?.pricePaise ?? 0;
  const activeMrp = selectedVariant?.comparePaise ?? product?.comparePaise ?? null;
  const activeStock = selectedVariant?.stockQty ?? product?.stockQty ?? 0;
  const activeUnit = selectedVariant?.name ?? product?.unitLabel ?? '';
  const discountPct = getDiscountPercent(activePrice, activeMrp);

  const primaryUrl = product
    ? resolveImageUrl(product.imageUrl) ??
      resolveImageUrl(product.images?.find((i) => i.isPrimary)?.url ?? product.images?.[0]?.url)
    : null;
  const showImage = Boolean(primaryUrl) && !imageError;
  const catVisual = getCategoryVisual(product?.category?.slug ?? '');

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Product Details"
        rightSlot={
          <Pressable onPress={() => router.push('/(tabs)/cart')} hitSlop={8}>
            <Ionicons name="cart-outline" size={22} color={Colors.text} />
          </Pressable>
        }
      />

      {loading ? (
        <LoadingView message="Loading product..." />
      ) : error || !product ? (
        <ErrorStateView message={error || 'Product not found.'} onRetry={() => void loadProduct()} />
      ) : (
        <>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            <View style={[styles.hero, { backgroundColor: showImage ? Colors.surface : catVisual.bg }]}>
              {showImage ? (
                <Image
                  source={{ uri: primaryUrl! }}
                  style={styles.heroImg}
                  resizeMode="contain"
                  onError={() => setImageError(true)}
                />
              ) : (
                <View style={styles.placeholder}>
                  <MaterialCommunityIcons
                    name={catVisual.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                    size={64}
                    color={catVisual.tint}
                  />
                  <Text style={[styles.placeholderText, { color: catVisual.tint }]}>
                    {product.category?.name ?? 'PK Groceries'}
                  </Text>
                </View>
              )}
              {discountPct ? (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{discountPct}% OFF</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.card}>
              <View style={styles.pillRow}>
                {product.category ? (
                  <View style={styles.catPill}>
                    <Text style={styles.catPillText}>{product.category.name}</Text>
                  </View>
                ) : null}
                {product.brand ? <Text style={styles.brandText}>{product.brand}</Text> : null}
              </View>

              <Text style={styles.name}>{product.name}</Text>
              <Text style={styles.packText}>Pack Size: {activeUnit}</Text>

              {product.reviewStats && product.reviewStats.reviewCount > 0 ? (
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={15} color="#D97706" />
                  <Text style={styles.ratingText}>
                    {product.reviewStats.averageRating} ({product.reviewStats.reviewCount} reviews)
                  </Text>
                </View>
              ) : null}

              <View style={styles.priceRow}>
                <Text style={styles.price}>{formatPaise(activePrice)}</Text>
                {discountPct && activeMrp ? (
                  <Text style={styles.mrp}>MRP {formatPaise(activeMrp)}</Text>
                ) : null}
              </View>

              <View style={styles.stockRow}>
                <View
                  style={[
                    styles.stockDot,
                    { backgroundColor: activeStock > 0 ? Colors.success : Colors.danger },
                  ]}
                />
                <Text
                  style={[
                    styles.stockText,
                    { color: activeStock > 0 ? Colors.success : Colors.danger },
                  ]}
                >
                  {product.isDemo
                    ? 'Catalogue preview — not yet available for order'
                    : activeStock > 0
                      ? `In stock (${activeStock} available)`
                      : 'Currently out of stock'}
                </Text>
              </View>

              {product.variants && product.variants.length > 0 ? (
                <View style={styles.variantsWrap}>
                  <Text style={styles.sectionLabel}>Select Pack Size</Text>
                  <View style={styles.variantChips}>
                    {product.variants.map((v) => {
                      const active = selectedVariant?.id === v.id;
                      return (
                        <Pressable
                          key={v.id}
                          style={[styles.variantChip, active && styles.variantChipActive]}
                          onPress={() => {
                            setSelectedVariant(v);
                            setQuantity(1);
                          }}
                        >
                          <Text style={[styles.variantName, active && styles.variantNameActive]}>
                            {v.name}
                          </Text>
                          <Text style={[styles.variantPrice, active && styles.variantNameActive]}>
                            {formatPaise(v.pricePaise)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {product.description ? (
                <View style={styles.descWrap}>
                  <Text style={styles.sectionLabel}>About this product</Text>
                  <Text style={styles.desc}>{product.description}</Text>
                </View>
              ) : null}
            </View>

            {notice ? (
              <View style={styles.noticeCard}>
                <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />
                <Text style={styles.noticeText}>{notice}</Text>
              </View>
            ) : null}
          </ScrollView>

          <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <View style={styles.qtyBox}>
              <Pressable
                style={styles.qtyBtn}
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Ionicons name="remove" size={18} color={Colors.text} />
              </Pressable>
              <Text style={styles.qtyVal}>{quantity}</Text>
              <Pressable
                style={styles.qtyBtn}
                onPress={() => setQuantity((q) => Math.min(Math.max(1, activeStock), q + 1))}
              >
                <Ionicons name="add" size={18} color={Colors.text} />
              </Pressable>
            </View>

            <Pressable
              style={[
                styles.addBtn,
                (product.isDemo || activeStock < 1 || busy) && styles.addBtnDisabled,
              ]}
              disabled={product.isDemo || activeStock < 1 || busy}
              onPress={() => void handleAddToCart()}
            >
              {busy ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.addBtnText}>
                  {product.isDemo
                    ? 'Preview Only'
                    : activeStock < 1
                      ? 'Out of Stock'
                      : `Add to Cart • ${formatPaise(activePrice * quantity)}`}
                </Text>
              )}
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  hero: {
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  placeholderText: {
    fontSize: 13,
    fontWeight: '700',
  },
  discountBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.sm,
  },
  discountText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '800',
  },
  card: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  catPill: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  catPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  brandText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  name: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.text,
    lineHeight: 28,
  },
  packText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.md,
    marginTop: 4,
  },
  price: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.text,
  },
  mrp: {
    fontSize: 14,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stockText: {
    fontSize: 13,
    fontWeight: '700',
  },
  variantsWrap: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.text,
  },
  variantChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  variantChip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: Colors.bg,
  },
  variantChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  variantName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  variantPrice: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  variantNameActive: {
    color: Colors.primary,
  },
  descWrap: {
    marginTop: Spacing.md,
    gap: 6,
  },
  desc: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
  noticeCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radii.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  noticeText: {
    flex: 1,
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  bottomBar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.md,
    height: 48,
    paddingHorizontal: 6,
    gap: 8,
    backgroundColor: Colors.bg,
  },
  qtyBtn: {
    width: 30,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyVal: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
    minWidth: 18,
    textAlign: 'center',
  },
  addBtn: {
    flex: 1,
    height: 48,
    borderRadius: Radii.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: {
    backgroundColor: Colors.textMuted,
  },
  addBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
