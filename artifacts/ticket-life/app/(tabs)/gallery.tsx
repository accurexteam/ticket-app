import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useColors } from '@/hooks/useColors';
import { useMemories } from '@/context/MemoriesContext';
import TicketCard from '@/components/TicketCard';
import AnimatedPressable from '@/components/AnimatedPressable';
import { Memory } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COL = 2;
const GAP = 10;
const PADDING = 16;
const CARD_WIDTH = (SCREEN_WIDTH - PADDING * 2 - GAP) / COL;

type Filter = 'all' | 'favorites' | 'month';

export default function GalleryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { memories, toggleFavorite } = useMemories();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const now = new Date();

  const filtered = memories.filter((m) => {
    if (filter === 'favorites' && !m.isFavorite) return false;
    if (filter === 'month') {
      const d = new Date(m.createdAt);
      if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        m.title.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q) ||
        m.note.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pills: { label: string; value: Filter }[] = [
    { label: 'All Memories', value: 'all' },
    { label: 'Favorites', value: 'favorites' },
    { label: 'This Month', value: 'month' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        contentContainerStyle={{ paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 90 }}
      >
        {/* Sticky Header */}
        <View style={[styles.headerWrap, { backgroundColor: colors.background, paddingTop: topPad + 12 }]}>
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.heading, { color: colors.foreground }]}>Gallery</Text>
              <Text style={[styles.subheading, { color: colors.mutedForeground }]}>Your memories, beautifully kept.</Text>
            </View>
            <View style={styles.headerActions}>
              <AnimatedPressable style={[styles.iconBtn, { backgroundColor: colors.card }]} onPress={() => {}} scale={0.9}>
                <Feather name="search" size={18} color={colors.foreground} />
              </AnimatedPressable>
              <AnimatedPressable style={[styles.iconBtn, { backgroundColor: colors.card }]} onPress={() => {}} scale={0.9}>
                <Feather name="sliders" size={18} color={colors.foreground} />
              </AnimatedPressable>
            </View>
          </View>

          {/* Filter Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsScroll} contentContainerStyle={styles.pillsContent}>
            {pills.map((p) => (
              <Pressable
                key={p.value}
                onPress={() => setFilter(p.value)}
                style={[
                  styles.pill,
                  filter === p.value
                    ? { backgroundColor: colors.foreground }
                    : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    { color: filter === p.value ? colors.background : colors.mutedForeground },
                  ]}
                >
                  {p.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Grid */}
        {filtered.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Feather name="image" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {filter === 'favorites' ? 'No favorites yet' : filter === 'month' ? 'Nothing this month' : 'No memories yet'}
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {filter === 'all' ? 'Create your first memory ticket' : 'Try a different filter'}
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {filtered.map((item, index) => (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(index * 40).springify()}
                style={{ width: CARD_WIDTH }}
              >
                <AnimatedPressable onPress={() => router.push(`/memory/${item.id}`)} scale={0.97} style={styles.gridItem}>
                  <TicketCard
                    memory={item}
                    compact
                    onFavoritePress={() => toggleFavorite(item.id)}
                  />
                </AnimatedPressable>
              </Animated.View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <AnimatedPressable
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/create')}
        scale={0.93}
        haptic
      >
        <Feather name="plus" size={26} color={colors.primaryForeground} />
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerWrap: {
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    marginBottom: 14,
  },
  heading: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  subheading: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillsScroll: {
    marginBottom: 4,
  },
  pillsContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: PADDING,
    gap: GAP,
    paddingTop: 12,
  },
  gridItem: {
    width: '100%',
  },
  emptyWrap: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    alignSelf: 'center',
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 10,
  },
});
