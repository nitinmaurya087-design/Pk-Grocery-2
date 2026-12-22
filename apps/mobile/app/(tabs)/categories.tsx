import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../../lib/api';
import { getCategoryVisual, resolveImageUrl } from '../../lib/format';
import { Colors, Radii, Shadows, Spacing } from '../../lib/theme';
import type { Category } from '../../lib/types';
import { EmptyStateView, ErrorStateView, LoadingView } from '../../components/StateViews';

export default function CategoriesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<Category[]>([]);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setError('');
    try {
      const data = await apiRequest<Category[]>('/v1/categories');
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Categories could not be loaded.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const displayed = useMemo(() => {
    if (selectedParentId) {
      return items.filter((c) => c.parentId === selectedParentId);
    }
    return items.filter((c) => !c.parentId);
  }, [items, selectedParentId]);

  const selectedParent = useMemo(
    () => items.find((c) => c.id === selectedParentId) ?? null,
    [items, selectedParentId],
  );

  function hasChildren(categoryId: string) {
    return items.some((c) => c.parentId === categoryId);
  }

  function handleCategoryPress(cat: Category) {
    if (!selectedParentId && hasChildren(cat.id)) {
      setSelectedParentId(cat.id);
      return;
    }
    router.push(
      `/search?categoryId=${encodeURIComponent(cat.id)}&title=${encodeURIComponent(cat.name)}`,
    );
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 8 }]}>
        <View style={styles.headerTop}>
          {selectedParent ? (
            <Pressable
              onPress={() => setSelectedParentId(null)}
              style={styles.backBtn}
              hitSlop={8}
            >
              <Ionicons name="arrow-back" size={20} color={Colors.text} />
            </Pressable>
          ) : null}
          <View style={styles.headerText}>
            <Text style={styles.kicker}>PK GROCERIES</Text>
            <Text style={styles.title}>
              {selectedParent ? selectedParent.name : 'All Categories'}
            </Text>
            <Text style={styles.subtitle}>
              {selectedParent
                ? 'Choose a subcategory or view all products'
                : `${displayed.length} verified grocery aisles`}
            </Text>
          </View>
        </View>

        {selectedParent ? (
          <Pressable
            style={styles.viewAllBanner}
            onPress={() =>
              router.push(
                `/search?categoryId=${encodeURIComponent(selectedParent.id)}&title=${encodeURIComponent(selectedParent.name)}`,
              )
            }
          >
            <Text style={styles.viewAllText}>View all in {selectedParent.name}</Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
          </Pressable>
        ) : null}
      </View>

      {loading ? (
        <LoadingView message="Loading aisles..." />
      ) : error ? (
        <ErrorStateView message={error} onRetry={() => void load()} />
      ) : displayed.length === 0 ? (
        <EmptyStateView
          icon="grid-outline"
          title="No categories found"
          message="Store categories will appear here once configured."
        />
      ) : (
        <FlatList
          data={displayed}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          initialNumToRender={12}
          windowSize={5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void load(true);
              }}
              tintColor={Colors.primary}
            />
          }
          renderItem={({ item }) => {
            const visual = getCategoryVisual(item.slug);
            const imgUrl = resolveImageUrl(item.imageUrl);
            const count = item._count?.products;
            const subCount = items.filter((c) => c.parentId === item.id).length;

            return (
              <Pressable
                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                onPress={() => handleCategoryPress(item)}
              >
                <View style={[styles.iconWrap, { backgroundColor: visual.bg }]}>
                  {imgUrl ? (
                    <Image source={{ uri: imgUrl }} style={styles.catImg} resizeMode="cover" />
                  ) : (
                    <MaterialCommunityIcons
                      name={visual.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                      size={28}
                      color={visual.tint}
                    />
                  )}
                </View>

                <Text style={styles.catName} numberOfLines={2}>
                  {item.name}
                </Text>

                <View style={styles.metaRow}>
                  {subCount > 0 ? (
                    <Text style={styles.countText}>{subCount} subcategories</Text>
                  ) : count !== undefined ? (
                    <Text style={styles.countText}>
                      {count === 0 ? 'Catalogue preparing' : `${count} ${count === 1 ? 'item' : 'items'}`}
                    </Text>
                  ) : null}
                  {item.isDemo ? <Text style={styles.demoTag}>DEMO</Text> : null}
                </View>
              </Pressable>
            );
          }}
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
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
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
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  viewAllBanner: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  list: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  row: {
    gap: Spacing.md,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  catImg: {
    width: '100%',
    height: '100%',
  },
  catName: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
    lineHeight: 19,
    minHeight: 38,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  demoTag: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.accent,
  },
});
