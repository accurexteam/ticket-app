import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useColors } from '@/hooks/useColors';
import { useMemories } from '@/context/MemoriesContext';
import TicketCard from '@/components/TicketCard';
import StatCard from '@/components/StatCard';
import AnimatedPressable from '@/components/AnimatedPressable';
import { Memory } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.72;
const CARD_MARGIN = 10;

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function CarouselItem({
  item,
  index,
  scrollX,
  onFavoritePress,
}: {
  item: Memory;
  index: number;
  scrollX: Animated.SharedValue<number>;
  onFavoritePress: () => void;
}) {
  const inputRange = [
    (index - 1) * (CARD_WIDTH + CARD_MARGIN * 2),
    index * (CARD_WIDTH + CARD_MARGIN * 2),
    (index + 1) * (CARD_WIDTH + CARD_MARGIN * 2),
  ];
  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(scrollX.value, inputRange, [0.88, 1, 0.88], 'clamp') },
    ],
    opacity: interpolate(scrollX.value, inputRange, [0.6, 1, 0.6], 'clamp'),
  }));

  return (
    <AnimatedPressable
      onPress={() => router.push(`/memory/${item.id}`)}
      style={[styles.carouselItem, animStyle as any]}
      scale={0.97}
    >
      <TicketCard memory={item} onFavoritePress={onFavoritePress} />
    </AnimatedPressable>
  );
}

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<Memory>);

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { memories, loading, toggleFavorite } = useMemories();
  const scrollX = useSharedValue(0);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
    },
  });

  const thisMonth = memories.filter((m) => {
    const d = new Date(m.createdAt);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const favorites = memories.filter((m) => m.isFavorite);
  const latest = memories[0];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 90 }}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPad + 12 }]}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>{getGreeting()}</Text>
            <Text style={[styles.heading, { color: colors.foreground }]}>Your Memories</Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
              {memories.length} {memories.length === 1 ? 'memory' : 'memories'}
              {thisMonth.length > 0 ? `  \u2022  ${thisMonth.length} this month` : ''}
            </Text>
          </View>
          <AnimatedPressable
            style={[styles.menuBtn, { backgroundColor: colors.card }]}
            onPress={() => {}}
            scale={0.9}
          >
            <Feather name="menu" size={20} color={colors.foreground} />
          </AnimatedPressable>
        </View>

        {/* Carousel */}
        {memories.length === 0 ? (
          <View style={styles.emptyCarousel}>
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="film" size={36} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No memories yet</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Tap the + button to create your first memory ticket
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.carouselSection}>
            <AnimatedFlatList
              data={memories}
              keyExtractor={(m) => m.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={CARD_WIDTH + CARD_MARGIN * 2}
              decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: (SCREEN_WIDTH - CARD_WIDTH) / 2 - CARD_MARGIN }}
              onScroll={scrollHandler}
              scrollEventThrottle={16}
              renderItem={({ item, index }) => (
                <CarouselItem
                  item={item}
                  index={index}
                  scrollX={scrollX}
                  onFavoritePress={() => toggleFavorite(item.id)}
                />
              )}
            />
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsSection}>
          <View style={styles.statsRow}>
            <StatCard icon="film" value={memories.length} label="Total Memories" sublabel="All time" />
            <StatCard icon="calendar" value={thisMonth.length} label="This Month" sublabel={thisMonth.length > 0 ? '+' + thisMonth.length + ' added' : 'None yet'} />
          </View>
          <View style={styles.statsRow}>
            <View style={[styles.latestCard, { backgroundColor: colors.card }]}>
              <View style={[styles.iconWrap, { backgroundColor: colors.secondary }]}>
                <Feather name="clock" size={18} color={colors.mutedForeground} />
              </View>
              {latest ? (
                <AnimatedPressable onPress={() => router.push(`/memory/${latest.id}`)} scale={0.97} style={styles.latestInner}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.latestTitle, { color: colors.foreground }]} numberOfLines={1}>{latest.title}</Text>
                    <Text style={[styles.latestSub, { color: colors.mutedForeground }]}>Latest Memory</Text>
                    <Text style={[styles.latestDate, { color: colors.mutedForeground }]}>{latest.date}</Text>
                  </View>
                </AnimatedPressable>
              ) : (
                <Text style={[styles.latestSub, { color: colors.mutedForeground }]}>No memories yet</Text>
              )}
            </View>
            <StatCard icon="heart" value={favorites.length} label="Favorites" sublabel="Memories you love" />
          </View>
        </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    marginBottom: 2,
  },
  heading: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  subheading: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  carouselSection: {
    marginBottom: 28,
    height: 380,
  },
  carouselItem: {
    width: CARD_WIDTH,
    marginHorizontal: CARD_MARGIN,
  },
  emptyCarousel: {
    paddingHorizontal: 22,
    marginBottom: 28,
  },
  emptyCard: {
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  emptyText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  statsSection: {
    paddingHorizontal: 16,
    gap: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  latestCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    minHeight: 110,
    justifyContent: 'flex-start',
  },
  latestInner: {
    flex: 1,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  latestTitle: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  latestSub: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  latestDate: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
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
