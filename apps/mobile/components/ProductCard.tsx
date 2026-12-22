import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '../lib/theme';
import { formatPaise, getCategoryVisual, getDiscountPercent, resolveImageUrl } from '../lib/format';
import type { Product } from '../lib/types';

type Props = {
  product: Product;
  quantityInCart?: number;
  onPress: () => void;
  onAdd: () => Promise<void> | void;
  onChangeQuantity?: (nextQty: number) => Promise<void> | void;
  style?: ViewStyle;
};

export function ProductCard({
  product,
  quantityInCart = 0,
  onPress,
  onAdd,
  onChangeQuantity,
  style,
}: Props) {
  const [imageError, setImageError] = useState(false);
  const [busy, setBusy] = useState(false);

  const primaryUrl =
    resolveImageUrl(product.imageUrl) ??
    resolveImageUrl(product.images?.find((img) => img.isPrimary)?.url ?? product.images?.[0]?.url);
  const showImage = Boolean(primaryUrl) && !imageError;

  const discountPct = getDiscountPercent(product.pricePaise, product.comparePaise);
  const outOfStock = product.stockQty < 1;
  const lowStock = !outOfStock && product.stockQty <= (product.lowStockAt ?? 5);
  const canOrder = !product.isDemo && !outOfStock;
  const catVisual = getCategoryVisual(product.category?.slug ?? '');

  async function handleAction(fn: () => Promise<void> | void) {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed, style]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${product.unitLabel}, ${formatPaise(product.pricePaise)}`}
    >
      <View style={[styles.imageWrap, { backgroundColor: showImage ? Colors.surfaceAlt : catVisual.bg }]}>
        {showImage ? (
          <Image
            source={{ uri: primaryUrl! }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.placeholderWrap}>
            <MaterialCommunityIcons
              name={catVisual.icon as keyof typeof MaterialCommunityIcons.glyphMap}
              size={34}
              color={catVisual.tint}
            />
            <Text style={[styles.placeholderTag, { color: catVisual.tint }]} numberOfLines={1}>
              {product.category?.name ?? 'Grocery'}
            </Text>
          </View>
        )}

        {discountPct ? (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discountPct}% OFF</Text>
          </View>
        ) : null}

        {product.isDemo ? (
          <View style={styles.demoBadge}>
            <Text style={styles.demoText}>CATALOGUE PREVIEW</Text>
          </View>
        ) : outOfStock ? (
          <View style={styles.outBadge}>
            <Text style={styles.outText}>OUT OF STOCK</Text>
          </View>
        ) : lowStock ? (
          <View style={styles.lowBadge}>
            <Text style={styles.lowText}>ONLY {product.stockQty} LEFT</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.unitLabel} numberOfLines={1}>
          {product.unitLabel}
          {product.brand ? ` • ${product.brand}` : ''}
        </Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.footer}>
          <View style={styles.priceBlock}>
            <Text style={styles.price}>{formatPaise(product.pricePaise)}</Text>
            {discountPct && product.comparePaise ? (
              <Text style={styles.mrp}>{formatPaise(product.comparePaise)}</Text>
            ) : null}
          </View>

          {!canOrder ? (
            <View style={styles.disabledBtn}>
              <Text style={styles.disabledBtnText}>{product.isDemo ? 'Preview' : 'Sold out'}</Text>
            </View>
          ) : quantityInCart > 0 && onChangeQuantity ? (
            <View style={styles.stepper}>
              <Pressable
                style={styles.stepBtn}
                onPress={() => handleAction(() => onChangeQuantity(quantityInCart - 1))}
                hitSlop={6}
                accessibilityLabel="Decrease quantity"
              >
                <Ionicons name="remove" size={14} color={Colors.white} />
              </Pressable>
              {busy ? (
                <ActivityIndicator size="small" color={Colors.white} style={styles.stepLoader} />
              ) : (
                <Text style={styles.stepQty}>{quantityInCart}</Text>
              )}
              <Pressable
                style={styles.stepBtn}
                onPress={() => handleAction(() => onChangeQuantity(quantityInCart + 1))}
                hitSlop={6}
                accessibilityLabel="Increase quantity"
              >
                <Ionicons name="add" size={14} color={Colors.white} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              style={({ pressed }) => [styles.addBtn, pressed && styles.addBtnPressed]}
              onPress={() => handleAction(onAdd)}
              hitSlop={6}
              accessibilityLabel={`Add ${product.name} to cart`}
            >
              {busy ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <Text style={styles.addBtnText}>ADD</Text>
              )}
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.card,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  imageWrap: {
    height: 118,
    width: '100%',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
    gap: 4,
  },
  placeholderTag: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  discountText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '800',
  },
  demoBadge: {
    position: 'absolute',
    bottom: 6,
    left: 8,
    backgroundColor: Colors.accentLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  demoText: {
    color: '#92400E',
    fontSize: 9,
    fontWeight: '800',
  },
  outBadge: {
    position: 'absolute',
    bottom: 6,
    left: 8,
    backgroundColor: Colors.dangerBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  outText: {
    color: Colors.danger,
    fontSize: 9,
    fontWeight: '800',
  },
  lowBadge: {
    position: 'absolute',
    bottom: 6,
    left: 8,
    backgroundColor: Colors.accentLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  lowText: {
    color: '#92400E',
    fontSize: 9,
    fontWeight: '800',
  },
  body: {
    padding: Spacing.md,
    gap: 4,
    flex: 1,
    justifyContent: 'space-between',
  },
  unitLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 19,
    minHeight: 38,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    gap: 6,
  },
  priceBlock: {
    flexShrink: 1,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },
  mrp: {
    fontSize: 11,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    minWidth: 62,
    height: 32,
    borderRadius: Radii.sm,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  addBtnPressed: {
    backgroundColor: '#D4EBDD',
  },
  addBtnText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: Radii.sm,
    height: 32,
    paddingHorizontal: 4,
    gap: 4,
  },
  stepBtn: {
    width: 24,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepQty: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '800',
    minWidth: 16,
    textAlign: 'center',
  },
  stepLoader: {
    minWidth: 16,
  },
  disabledBtn: {
    paddingHorizontal: 8,
    height: 30,
    borderRadius: Radii.sm,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
  },
});
