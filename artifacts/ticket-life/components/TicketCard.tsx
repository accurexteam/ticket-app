import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  Pressable,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Memory } from '@/types';
import Barcode from './Barcode';
import colors from '@/constants/colors';

interface Props {
  memory: Memory;
  compact?: boolean;
  onFavoritePress?: () => void;
  style?: ViewStyle;
}

const TICKET_BG = colors.ticketBg;
const TICKET_TEXT = colors.ticketText;
const TICKET_MUTED = colors.ticketMuted;

function PerforationLine({ holeColor = '#212529' }: { holeColor?: string }) {
  return (
    <View style={styles.perforationRow}>
      <View style={[styles.hole, { backgroundColor: holeColor }]} />
      <View style={styles.dashedLine} />
      <View style={[styles.hole, { backgroundColor: holeColor }]} />
    </View>
  );
}

function CinemaTicket({ memory, compact, onFavoritePress }: Props) {
  return (
    <View style={[styles.ticket, compact && styles.compact]}>
      {memory.imageUri ? (
        <Image source={{ uri: memory.imageUri }} style={compact ? styles.compactImage : styles.image} />
      ) : (
        <View style={[compact ? styles.compactImage : styles.image, styles.imagePlaceholder]}>
          <Feather name="film" size={compact ? 20 : 32} color={TICKET_MUTED} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={[styles.label, compact && styles.compactLabel]}>CINEMA TICKET</Text>
        <Text style={[styles.title, compact && styles.compactTitle]} numberOfLines={compact ? 1 : 2}>{memory.title}</Text>
        {!compact && (
          <>
            {memory.location ? (
              <View style={styles.row}>
                <Feather name="map-pin" size={11} color={TICKET_MUTED} />
                <Text style={styles.detail}>{memory.location}</Text>
              </View>
            ) : null}
            {memory.date ? (
              <View style={styles.row}>
                <Feather name="calendar" size={11} color={TICKET_MUTED} />
                <Text style={styles.detail}>{memory.date}</Text>
              </View>
            ) : null}
          </>
        )}
        {compact && memory.location ? (
          <Text style={styles.compactDetail} numberOfLines={1}>{memory.location}</Text>
        ) : null}
        {compact && memory.date ? (
          <View style={styles.row}>
            <Feather name="calendar" size={9} color={TICKET_MUTED} />
            <Text style={styles.compactDetail}>{memory.date}</Text>
          </View>
        ) : null}
      </View>
      {!compact && (
        <>
          <PerforationLine />
          <View style={styles.stub}>
            {memory.note ? <Text style={styles.note} numberOfLines={3}>{memory.note}</Text> : null}
            <View style={styles.stubFooter}>
              <Barcode color="#495057" height={24} />
              <Pressable onPress={onFavoritePress} hitSlop={8}>
                <Feather name="heart" size={16} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
              </Pressable>
            </View>
          </View>
        </>
      )}
      {compact && (
        <View style={styles.compactFooter}>
          <Pressable onPress={onFavoritePress} hitSlop={8}>
            <Feather name="heart" size={13} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

function TrainTicket({ memory, compact, onFavoritePress }: Props) {
  const parts = memory.location.split('→').map(s => s.trim());
  const from = parts[0] || memory.location;
  const to = parts[1] || '';
  return (
    <View style={[styles.ticket, compact && styles.compact]}>
      {memory.imageUri ? (
        <Image source={{ uri: memory.imageUri }} style={compact ? styles.compactImage : styles.image} />
      ) : (
        <View style={[compact ? styles.compactImage : styles.image, styles.imagePlaceholder]}>
          <Feather name="navigation" size={compact ? 20 : 32} color={TICKET_MUTED} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={[styles.label, compact && styles.compactLabel]}>TRAIN PASS</Text>
        {to ? (
          <View style={styles.routeRow}>
            <Text style={[styles.routeCode, compact && styles.compactTitle]}>{from.substring(0, 10)}</Text>
            <Feather name="arrow-right" size={compact ? 12 : 16} color={TICKET_MUTED} />
            <Text style={[styles.routeCode, compact && styles.compactTitle]}>{to.substring(0, 10)}</Text>
          </View>
        ) : (
          <Text style={[styles.title, compact && styles.compactTitle]} numberOfLines={1}>{memory.title}</Text>
        )}
        {!compact && memory.title ? <Text style={styles.detail}>{memory.title}</Text> : null}
        {compact && memory.date ? (
          <View style={styles.row}>
            <Feather name="calendar" size={9} color={TICKET_MUTED} />
            <Text style={styles.compactDetail}>{memory.date}</Text>
          </View>
        ) : null}
        {!compact && memory.date ? (
          <View style={styles.row}>
            <Feather name="calendar" size={11} color={TICKET_MUTED} />
            <Text style={styles.detail}>{memory.date}</Text>
          </View>
        ) : null}
      </View>
      {!compact && (
        <>
          <PerforationLine />
          <View style={styles.stub}>
            {memory.note ? <Text style={styles.note} numberOfLines={3}>{memory.note}</Text> : null}
            <View style={styles.stubFooter}>
              <Barcode color="#495057" height={24} />
              <Pressable onPress={onFavoritePress} hitSlop={8}>
                <Feather name="heart" size={16} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
              </Pressable>
            </View>
          </View>
        </>
      )}
      {compact && (
        <View style={styles.compactFooter}>
          <Pressable onPress={onFavoritePress} hitSlop={8}>
            <Feather name="heart" size={13} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

function ConcertTicket({ memory, compact, onFavoritePress }: Props) {
  return (
    <View style={[styles.ticket, compact && styles.compact]}>
      {memory.imageUri ? (
        <Image source={{ uri: memory.imageUri }} style={compact ? styles.compactImage : styles.image} />
      ) : (
        <View style={[compact ? styles.compactImage : styles.image, styles.imagePlaceholder]}>
          <Feather name="music" size={compact ? 20 : 32} color={TICKET_MUTED} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={[styles.label, compact && styles.compactLabel]}>CONCERT TICKET</Text>
        <Text style={[styles.title, compact && styles.compactTitle]} numberOfLines={compact ? 1 : 2}>{memory.title}</Text>
        {!compact && memory.location ? (
          <View style={styles.row}>
            <Feather name="map-pin" size={11} color={TICKET_MUTED} />
            <Text style={styles.detail}>{memory.location}</Text>
          </View>
        ) : null}
        {compact && memory.location ? (
          <Text style={styles.compactDetail} numberOfLines={1}>{memory.location}</Text>
        ) : null}
        {compact && memory.date ? (
          <View style={styles.row}>
            <Feather name="calendar" size={9} color={TICKET_MUTED} />
            <Text style={styles.compactDetail}>{memory.date}</Text>
          </View>
        ) : null}
        {!compact && memory.date ? (
          <View style={styles.row}>
            <Feather name="calendar" size={11} color={TICKET_MUTED} />
            <Text style={styles.detail}>{memory.date}</Text>
          </View>
        ) : null}
      </View>
      {!compact && (
        <>
          <PerforationLine />
          <View style={styles.stub}>
            {memory.note ? <Text style={styles.note} numberOfLines={3}>{memory.note}</Text> : null}
            <View style={styles.stubFooter}>
              <Barcode color="#495057" height={24} />
              <Pressable onPress={onFavoritePress} hitSlop={8}>
                <Feather name="heart" size={16} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
              </Pressable>
            </View>
          </View>
        </>
      )}
      {compact && (
        <View style={styles.compactFooter}>
          <Pressable onPress={onFavoritePress} hitSlop={8}>
            <Feather name="heart" size={13} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

function BoardingPass({ memory, compact, onFavoritePress }: Props) {
  const from = memory.fromCode || 'JFK';
  const to = memory.toCode || 'HND';
  const gate = memory.gate || 'A1';
  const seat = memory.seat || '22A';
  return (
    <View style={[styles.ticket, compact && styles.compact]}>
      {memory.imageUri ? (
        <Image source={{ uri: memory.imageUri }} style={compact ? styles.compactImage : styles.image} />
      ) : (
        <View style={[compact ? styles.compactImage : styles.image, styles.imagePlaceholder]}>
          <Feather name="send" size={compact ? 20 : 32} color={TICKET_MUTED} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={[styles.label, compact && styles.compactLabel]}>BOARDING PASS</Text>
        <View style={styles.routeRow}>
          <View>
            <Text style={[styles.airportCode, compact && { fontSize: 16 }]}>{from}</Text>
            {!compact && <Text style={styles.airportCity}>{memory.location.split(',')[0] || 'Origin'}</Text>}
          </View>
          <Feather name="arrow-right" size={compact ? 12 : 16} color={TICKET_MUTED} />
          <View>
            <Text style={[styles.airportCode, compact && { fontSize: 16 }]}>{to}</Text>
            {!compact && <Text style={styles.airportCity}>{memory.subtitle || 'Destination'}</Text>}
          </View>
        </View>
        {!compact && (
          <View style={[styles.row, { gap: 16, marginTop: 4 }]}>
            <View>
              <Text style={styles.boardingLabel}>GATE</Text>
              <Text style={styles.boardingValue}>{gate}</Text>
            </View>
            <View>
              <Text style={styles.boardingLabel}>SEAT</Text>
              <Text style={styles.boardingValue}>{seat}</Text>
            </View>
            <View>
              <Text style={styles.boardingLabel}>DATE</Text>
              <Text style={styles.boardingValue}>{memory.date}</Text>
            </View>
          </View>
        )}
        {compact && memory.date ? (
          <View style={styles.row}>
            <Feather name="calendar" size={9} color={TICKET_MUTED} />
            <Text style={styles.compactDetail}>{memory.date}</Text>
          </View>
        ) : null}
      </View>
      {!compact && (
        <>
          <PerforationLine />
          <View style={styles.stub}>
            {memory.note ? <Text style={styles.note} numberOfLines={3}>{memory.note}</Text> : null}
            <View style={styles.stubFooter}>
              <Barcode color="#495057" height={24} />
              <Pressable onPress={onFavoritePress} hitSlop={8}>
                <Feather name="heart" size={16} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
              </Pressable>
            </View>
          </View>
        </>
      )}
      {compact && (
        <View style={styles.compactFooter}>
          <Pressable onPress={onFavoritePress} hitSlop={8}>
            <Feather name="heart" size={13} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

function PolaroidTicket({ memory, compact, onFavoritePress }: Props) {
  return (
    <View style={[styles.polaroid, compact && styles.polaroidCompact]}>
      {memory.imageUri ? (
        <Image source={{ uri: memory.imageUri }} style={compact ? styles.polaroidImageCompact : styles.polaroidImage} />
      ) : (
        <View style={[compact ? styles.polaroidImageCompact : styles.polaroidImage, styles.imagePlaceholder]}>
          <Feather name="camera" size={compact ? 20 : 32} color={TICKET_MUTED} />
        </View>
      )}
      <View style={styles.polaroidBody}>
        <Text style={[styles.polaroidTitle, compact && styles.compactTitle]} numberOfLines={compact ? 1 : 2}>
          {memory.title}
        </Text>
        {!compact && memory.location ? (
          <Text style={styles.polaroidSub}>{memory.location}</Text>
        ) : null}
        {memory.date ? (
          <Text style={compact ? styles.compactDetail : styles.polaroidDate}>{memory.date}</Text>
        ) : null}
        {!compact && (
          <Pressable onPress={onFavoritePress} hitSlop={8} style={styles.polaroidHeart}>
            <Feather name="heart" size={16} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
          </Pressable>
        )}
        {compact && (
          <View style={styles.compactFooter}>
            <Pressable onPress={onFavoritePress} hitSlop={8}>
              <Feather name="heart" size={13} color={memory.isFavorite ? '#495057' : TICKET_MUTED} />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

export default function TicketCard({ memory, compact = false, onFavoritePress, style }: Props) {
  const props = { memory, compact, onFavoritePress };
  return (
    <View style={style}>
      {memory.ticketStyle === 'cinema' && <CinemaTicket {...props} />}
      {memory.ticketStyle === 'train' && <TrainTicket {...props} />}
      {memory.ticketStyle === 'concert' && <ConcertTicket {...props} />}
      {memory.ticketStyle === 'boarding' && <BoardingPass {...props} />}
      {memory.ticketStyle === 'polaroid' && <PolaroidTicket {...props} />}
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: {
    backgroundColor: TICKET_BG,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  compact: {
    borderRadius: 12,
  },
  image: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  compactImage: {
    width: '100%',
    height: 110,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e9ecef',
  },
  body: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
  },
  label: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: TICKET_MUTED,
    marginBottom: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  compactLabel: {
    fontSize: 7,
    marginBottom: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: TICKET_TEXT,
    marginBottom: 6,
    fontFamily: 'Inter_700Bold',
  },
  compactTitle: {
    fontSize: 13,
    marginBottom: 2,
    fontFamily: 'Inter_700Bold',
    color: TICKET_TEXT,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  detail: {
    fontSize: 12,
    color: TICKET_MUTED,
    fontFamily: 'Inter_400Regular',
  },
  compactDetail: {
    fontSize: 10,
    color: TICKET_MUTED,
    fontFamily: 'Inter_400Regular',
    marginLeft: 3,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  routeCode: {
    fontSize: 16,
    fontWeight: '700',
    color: TICKET_TEXT,
    fontFamily: 'Inter_700Bold',
  },
  airportCode: {
    fontSize: 22,
    fontWeight: '700',
    color: TICKET_TEXT,
    fontFamily: 'Inter_700Bold',
  },
  airportCity: {
    fontSize: 9,
    color: TICKET_MUTED,
    fontFamily: 'Inter_400Regular',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  boardingLabel: {
    fontSize: 8,
    color: TICKET_MUTED,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  boardingValue: {
    fontSize: 14,
    fontWeight: '700',
    color: TICKET_TEXT,
    fontFamily: 'Inter_700Bold',
  },
  perforationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  hole: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginHorizontal: -9,
    zIndex: 10,
  },
  dashedLine: {
    flex: 1,
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#ced4da',
    marginHorizontal: 4,
  },
  stub: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 14,
  },
  stubFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  note: {
    fontSize: 12,
    color: TICKET_MUTED,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  compactFooter: {
    paddingHorizontal: 10,
    paddingBottom: 8,
    alignItems: 'flex-end',
  },
  // Polaroid
  polaroid: {
    backgroundColor: '#ffffff',
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  polaroidCompact: {
    borderRadius: 4,
  },
  polaroidImage: {
    height: 200,
    resizeMode: 'cover',
    alignSelf: 'stretch',
  },
  polaroidImageCompact: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
  },
  polaroidBody: {
    padding: 12,
    paddingTop: 10,
    minHeight: 70,
  },
  polaroidTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: TICKET_TEXT,
    fontFamily: 'Inter_700Bold',
    fontStyle: 'italic',
    marginBottom: 2,
  },
  polaroidSub: {
    fontSize: 11,
    color: TICKET_MUTED,
    fontFamily: 'Inter_400Regular',
    marginBottom: 2,
  },
  polaroidDate: {
    fontSize: 11,
    color: TICKET_MUTED,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  polaroidHeart: {
    position: 'absolute',
    bottom: 12,
    right: 12,
  },
});
