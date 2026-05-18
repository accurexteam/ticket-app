import React, { useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useColors } from '@/hooks/useColors';
import { useMemories } from '@/context/MemoriesContext';
import TicketCard from '@/components/TicketCard';
import AnimatedPressable from '@/components/AnimatedPressable';
import { Memory, TicketStyle } from '@/types';

const STYLES: { id: TicketStyle; label: string; icon: string }[] = [
  { id: 'cinema', label: 'Cinema', icon: 'film' },
  { id: 'train', label: 'Train Pass', icon: 'navigation' },
  { id: 'concert', label: 'Concert', icon: 'music' },
  { id: 'boarding', label: 'Boarding Pass', icon: 'send' },
  { id: 'polaroid', label: 'Polaroid', icon: 'camera' },
];

export default function CreateScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addMemory } = useMemories();
  const params = useLocalSearchParams();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }));
  const [note, setNote] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [ticketStyle, setTicketStyle] = useState<TicketStyle>('cinema');
  const [saving, setSaving] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const previewMemory: Memory = {
    id: 'preview',
    title: title || 'Your Memory',
    subtitle: subtitle || '',
    location: location || 'Location',
    date: date,
    note: note || '',
    imageUri,
    ticketStyle,
    createdAt: new Date().toISOString(),
    isFavorite: false,
    fromCode: 'JFK',
    toCode: 'HND',
    gate: 'A12',
    seat: '22A',
  };

  async function pickImage() {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  }

  async function handleSave() {
    if (!title.trim()) return;
    setSaving(true);
    if (Platform.OS !== 'web') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    await addMemory({
      title: title.trim(),
      subtitle: subtitle.trim(),
      location: location.trim(),
      date,
      note: note.trim(),
      imageUri,
      ticketStyle,
      isFavorite: false,
      fromCode: 'JFK',
      toCode: 'HND',
      gate: 'A12',
      seat: '22A',
    });
    router.back();
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <AnimatedPressable
          style={[styles.backBtn, { backgroundColor: colors.card }]}
          onPress={() => router.back()}
          scale={0.9}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </AnimatedPressable>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.heading, { color: colors.foreground }]}>Create Your Ticket</Text>
          <Text style={[styles.subheading, { color: colors.mutedForeground }]}>Turn your memory into a timeless keepsake.</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
      >
        {/* Live Preview */}
        <Animated.View entering={FadeInDown.delay(50).springify()} style={styles.previewSection}>
          <TicketCard memory={previewMemory} />
        </Animated.View>

        {/* Form */}
        <Animated.View entering={FadeInDown.delay(120).springify()} style={styles.form}>
          {/* Photo Upload */}
          <TouchableOpacity
            style={[styles.photoField, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={pickImage}
            activeOpacity={0.8}
          >
            {imageUri ? (
              <View style={styles.photoRow}>
                <Image source={{ uri: imageUri }} style={styles.photoThumb} />
                <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Change Photo</Text>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </View>
            ) : (
              <View style={styles.photoRow}>
                <View style={[styles.photoIcon, { backgroundColor: colors.secondary }]}>
                  <Feather name="image" size={18} color={colors.mutedForeground} />
                </View>
                <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Add Photo</Text>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </View>
            )}
          </TouchableOpacity>

          {/* Title */}
          <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="type" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Title"
              placeholderTextColor={colors.mutedForeground}
              value={title}
              onChangeText={setTitle}
              returnKeyType="next"
            />
            {title ? (
              <Pressable onPress={() => setTitle('')} hitSlop={8}>
                <Feather name="x" size={16} color={colors.mutedForeground} />
              </Pressable>
            ) : null}
          </View>

          {/* Subtitle (country / category) */}
          <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="tag" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Category / Country (e.g. Japan)"
              placeholderTextColor={colors.mutedForeground}
              value={subtitle}
              onChangeText={setSubtitle}
              returnKeyType="next"
            />
          </View>

          {/* Location */}
          <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="map-pin" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Location"
              placeholderTextColor={colors.mutedForeground}
              value={location}
              onChangeText={setLocation}
              returnKeyType="next"
            />
            {location ? (
              <Pressable onPress={() => setLocation('')} hitSlop={8}>
                <Feather name="x" size={16} color={colors.mutedForeground} />
              </Pressable>
            ) : null}
          </View>

          {/* Date */}
          <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="calendar" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Date"
              placeholderTextColor={colors.mutedForeground}
              value={date}
              onChangeText={setDate}
              returnKeyType="next"
            />
          </View>

          {/* Note */}
          <View style={[styles.noteWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="file-text" size={16} color={colors.mutedForeground} style={[styles.inputIcon, { alignSelf: 'flex-start', marginTop: 14 }]} />
            <View style={{ flex: 1 }}>
              <TextInput
                style={[styles.noteInput, { color: colors.foreground }]}
                placeholder="Write a short memory note..."
                placeholderTextColor={colors.mutedForeground}
                value={note}
                onChangeText={(t) => t.length <= 200 && setNote(t)}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <Text style={[styles.charCount, { color: colors.mutedForeground }]}>{note.length}/200</Text>
            </View>
          </View>

          {/* Style Picker */}
          <View style={styles.styleSection}>
            <View style={styles.styleTitleRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Choose a Style</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.styleScroll}>
              {STYLES.map((s) => (
                <AnimatedPressable
                  key={s.id}
                  onPress={() => setTicketStyle(s.id)}
                  scale={0.94}
                  style={[
                    styles.styleCard,
                    { backgroundColor: colors.card, borderColor: ticketStyle === s.id ? colors.foreground : colors.border },
                    ticketStyle === s.id && { borderWidth: 2 },
                  ]}
                >
                  <View style={[styles.styleIcon, { backgroundColor: ticketStyle === s.id ? colors.foreground : colors.secondary }]}>
                    <Feather name={s.icon as any} size={18} color={ticketStyle === s.id ? colors.background : colors.mutedForeground} />
                  </View>
                  <Text style={[styles.styleLabel, { color: ticketStyle === s.id ? colors.foreground : colors.mutedForeground }]}>
                    {s.label}
                  </Text>
                </AnimatedPressable>
              ))}
            </ScrollView>
          </View>

          {/* Tip */}
          <View style={[styles.tip, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="info" size={14} color={colors.mutedForeground} />
            <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
              You can drag to tilt the ticket in preview
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background, paddingBottom: bottomPad + 12, borderTopColor: colors.border }]}>
        <AnimatedPressable
          style={[styles.saveBtn, { backgroundColor: title.trim() ? colors.primary : colors.secondary }]}
          onPress={handleSave}
          disabled={!title.trim() || saving}
          scale={0.97}
          haptic
        >
          <Feather name="bookmark" size={18} color={title.trim() ? colors.primaryForeground : colors.mutedForeground} />
          <Text style={[styles.saveBtnText, { color: title.trim() ? colors.primaryForeground : colors.mutedForeground }]}>
            {saving ? 'Saving...' : 'Save Ticket'}
          </Text>
        </AnimatedPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  subheading: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  previewSection: {
    paddingHorizontal: 32,
    marginBottom: 24,
  },
  form: {
    paddingHorizontal: 16,
    gap: 10,
  },
  photoField: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  photoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoThumb: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  fieldLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    height: '100%',
  },
  noteWrap: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 110,
  },
  noteInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    minHeight: 80,
    paddingTop: 6,
  },
  charCount: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  styleSection: {
    gap: 10,
  },
  styleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  styleScroll: {
    gap: 10,
    paddingBottom: 4,
  },
  styleCard: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
    width: 88,
  },
  styleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  styleLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  tipText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    flex: 1,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 52,
    borderRadius: 26,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
