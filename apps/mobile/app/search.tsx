import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest, getToken } from '../lib/api';
import { useCart } from '../lib/cart-context';
import { Colors, Radii, Spacing } from '../lib/theme';
import type { Product } from '../lib/types';
import { ProductCard } from '../components/ProductCard';
import { EmptyStateView, ErrorStateView, LoadingView } from '../components/StateViews';

const SORTS = [
  { key: 'popular', label: 'Popular' },
  { key: 'price_asc', label: 'Price: Low-High' },
  { key: 'price_desc', label: 'Price: High-Low' },
  { key: 'newest', label: 'Newest' },
] as const;

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; categoryId?: string; title?: string; sort?: string }>();
  const { getProductQuantity, addToCart, setItemQuantity } = useCart();

  const [query, setQuery] = useState(params.q ?? '');
  const [sort, setSort] = useState<string>(params.sort ?? 'popular');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchProducts = useCallback(
    async (targetPage = 1, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError('');
      try {
        const qs = new URLSearchParams();
        if (query.trim()) qs.set('q', query.trim());
        if (params.categoryId) qs.set('categoryId', params.categoryId);
        if (sort) qs.set('sort', sort);
        if (inStockOnly) qs.set('inStock', 'true');
        qs.set('page', String(targetPage));
        qs.set('pageSize', '20');

        const res = await apiRequest<{ items: Product[]; total: number }>(
          `/v1/products?${qs.toString()}`,
        );
        setTotal(res.total);
        setPage(targetPage);
        setProducts((prev) => (append ? [...prev, ...res.items] : res.items));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to load products.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [inStockOnly, params.categoryId, query, sort],
  );

  useEffect(() => {
    void fetchProducts(1, false);
  }, [fetchProducts]);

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

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 4 }]}>
        <View style={styles.searchRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={styles.backBtn}
            hitSlop={8}
          >
            <Ionicons name="arrow-back" size={20} color={Colors.text} />
          </Pressable>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={17} color={Colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => void fetchProducts(1, false)}
              returnKeyType="search"
              placeholder={params.title ? `Search in ${params.title}...` : 'Search groceries...'}
              placeholderTextColor={Colors.textMuted}
              style={styles.searchInput}
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={17} color={Colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {params.title ? (
          <Text style={styles.categoryHeading} numberOfLines={1}>
            {params.title} ({total})
          </Text>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          <Pressable
            style={[styles.chip, inStockOnly && styles.chipActive]}
            onPress={() => setInStockOnly((v) => !v)}
          >
            <Text style={[styles.chipText, inStockOnly && styles.chipTextActive]}>In Stock</Text>
          </Pressable>

          {SORTS.map((item) => {
            const active = sort === item.key;
            return (
              <Pressable
                key={item.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSort(item.key)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {notice ? (
        <View style={styles.noticeBanner}>
          <Text style={styles.noticeText}>{notice}</Text>
        </View>
      ) : null}

      {loading ? (
        <LoadingView message="Searching catalogue..." />
      ) : error ? (
        <ErrorStateView message={error} onRetry={() => void fetchProducts(1, false)} />
      ) : products.length === 0 ? (
        <EmptyStateView
          icon="search-outline"
          title="No products found"
          message="Try another keyword or clear your filters to browse more items."
          actionLabel="Browse Categories"
          onAction={() => router.replace('/(tabs)/categories')}
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          initialNumToRender={10}
          windowSize={5}
          removeClippedSubviews
          onEndReached={() => {
            if (!loadingMore && products.length < total) {
              void fetchProducts(page + 1, true);
            }
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator color={Colors.primary} style={{ marginVertical: 16 }} />
            ) : undefined
          }
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <ProductCard
                product={item}
                quantityInCart={getProductQuantity(item.id)}
                onPress={() => router.push(`/products/${encodeURIComponent(item.slug)}`)}
                onAdd={() => handleAdd(item)}
                onChangeQuantity={(qty) => handleChangeQty(item, qty)}
              />
            </View>
          )}
        />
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
    gap: Spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    height: 42,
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
  categoryHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  chipsRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.white,
  },
  noticeBanner: {
    backgroundColor: Colors.dangerBg,
    padding: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  noticeText: {
    color: Colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  gridContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  gridRow: {
    gap: Spacing.md,
  },
  gridItem: {
    flex: 1,
    maxWidth: '50%',
  },
});
