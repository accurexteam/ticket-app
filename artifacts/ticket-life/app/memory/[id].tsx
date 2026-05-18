import React, { useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useColors } from '@/hooks/useColors';
import { useMemories } from '@/context/MemoriesContext';
import TicketCard from '@/components/TicketCard';
import AnimatedPressable from '@/components/AnimatedPressable';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TICKET_WIDTH = SCREEN_WIDTH - 48;

export default function MemoryDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { memories, toggleFavorite, removeMemory } = useMemories();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        tiltX.value = withSpring(interpolate(g.dx, [-100, 100], [-0.15, 0.15]));
        tiltY.value = withSpring(interpolate(g.dy, [-100, 100], [0.1, -0.1]));
      },
      onPanResponderRelease: () => {
        tiltX.value = withSpring(0);
        tiltY.value = withSpring(0);
      },
    }),
  ).current;

  const ticketAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 800 },
      { rotateY: `${tiltX.value * 20}deg` },
      { rotateX: `${tiltY.value * 20}deg` },
    ],
  }));

  const memory = memories.find((m) => m.id === id);

  if (!memory) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Feather name="film" size={40} color={colors.mutedForeground} />
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Memory not found</Text>
        <AnimatedPressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.card }]} scale={0.9}>
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </AnimatedPressable>
      </View>
    );
  }

  async function handleShare() {
    if (Platform.OS === 'web') return;
    try {
      await Share.share({
        message: `${memory.title} — ${memory.location} — ${memory.date}\n\n${memory.note}`,
        title: memory.title,
      });
    } catch {}
  }

  function handleDelete() {
    Alert.alert('Delete Memory', 'This memory will be permanently removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeMemory(memory.id);
          if (Platform.OS !== 'web') {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }
          router.back();
        },
      },
    ]);
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <AnimatedPressable
          style={[styles.navBtn, { backgroundColor: colors.card }]}
          onPress={() => router.back()}
          scale={0.9}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </AnimatedPressable>
        <AnimatedPressable
          style={[styles.navBtn, { backgroundColor: colors.card }]}
          onPress={handleDelete}
          scale={0.9}
        >
          <Feather name="more-horizontal" size={20} color={colors.foreground} />
        </AnimatedPressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
      >
        {/* Tiltable Ticket */}
        <View style={styles.ticketSection} {...panResponder.panHandlers}>
          <Animated.View style={[{ width: TICKET_WIDTH }, ticketAnimStyle]}>
            <TicketCard memory={memory} onFavoritePress={() => toggleFavorite(memory.id)} />
          </Animated.View>
        </View>

        <Text style={[styles.tiltHint, { color: colors.mutedForeground }]}>
          Drag to tilt
        </Text>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background, paddingBottom: bottomPad + 12, borderTopColor: colors.border }]}>
        <AnimatedPressable
          style={[styles.actionBtn, { backgroundColor: colors.card }]}
          onPress={handleDelete}
          scale={0.9}
          haptic
        >
          <Feather name="trash-2" size={20} color={colors.mutedForeground} />
          <Text style={[styles.actionLabel, { color: colors.mutedForeground }]}>Delete</Text>
        </AnimatedPressable>

        <AnimatedPressable
          style={[styles.editBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push({ pathname: '/create', params: { id: memory.id } })}
          scale={0.97}
          haptic
        >
          <Feather name="edit-2" size={18} color={colors.primaryForeground} />
          <Text style={[styles.editBtnText, { color: colors.primaryForeground }]}>Edit</Text>
        </AnimatedPressable>

        <AnimatedPressable
          style={[styles.actionBtn, { backgroundColor: colors.card }]}
          onPress={handleShare}
          scale={0.9}
          haptic
        >
          <Feather name="share" size={20} color={colors.mutedForeground} />
          <Text style={[styles.actionLabel, { color: colors.mutedForeground }]}>Share</Text>
        </AnimatedPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketSection: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  tiltHint: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: -8,
    marginBottom: 16,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  actionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    gap: 4,
  },
  actionLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 26,
  },
  editBtnText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  notFound: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    marginTop: 10,
    marginBottom: 20,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
