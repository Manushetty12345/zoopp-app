/**
 * booking/components/DriverAssignedCard.tsx
 * Driver & vehicle profile card with Grade A Hygiene status and pre-cooling audit
 * Upgraded to Zoopp Brand & Cold-Chain Glacier Design System
 */
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

type Props = {
  driverName?: string;
  photoUrl?: string | null;
  vehicleInfo?: string;
  rating?: string;
  trips?: number;
  hygieneGrade?: string;
  chamberTemp?: string;
  targetTemp?: string;
  onCall?: () => void;
  onChat?: () => void;
};

const C = {
  primary: '#6F03A6',
  primaryDeep: '#2A0245',
  primaryLight: 'rgba(111,3,166,0.08)',
  yellow: '#FFD400',
  white: '#FFFFFF',
  ink: '#1F0A2E',
  muted: '#7A6A88',
  border: '#E8DDF0',
  green: '#059669',
  greenLight: '#D1FAE5',
  iceBg: '#F0F7FF',
  iceBorder: '#BAE6FD',
  iceText: '#0369A1',
};

export default function DriverAssignedCard({
  driverName = 'Ramesh Kumar',
  photoUrl = null,
  vehicleInfo = 'MH 01 AB 1234 · Tata 407 14ft Reefer',
  rating = '4.9',
  trips = 420,
  hygieneGrade = 'Grade A Hygiene Certified',
  chamberTemp = '-14.8°C',
  targetTemp = '-18.0°C',
  onCall,
  onChat,
}: Props) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [photoUrl]);

  return (
    <View style={ss.card}>
      {/* Driver info */}
      <View style={ss.driverCard}>
        <View style={ss.avatar}>
          {photoUrl && !imgError ? (
            <Image
              source={{ uri: photoUrl }}
              style={ss.avatarImg}
              resizeMode="cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <Text style={ss.avatarText}>
              {driverName.split(' ').map((n) => n[0]).join('')}
            </Text>
          )}
          <View style={ss.onlineDot} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={ss.nameRow}>
            <Text style={ss.name}>{driverName}</Text>
            <View style={ss.pillGreen}>
              <Text style={ss.pillGreenText}>Verified</Text>
            </View>
          </View>
          <Text style={ss.vehicle}>{vehicleInfo}</Text>
          <View style={ss.badgeRow}>
            <View style={ss.pillHygiene}>
              <Text style={ss.pillHygieneText}>⭐ {rating} ({trips} trips)</Text>
            </View>
            <View style={ss.pillGrade}>
              <Text style={ss.pillGradeText}>{hygieneGrade}</Text>
            </View>
          </View>
        </View>
        <View style={ss.actionCol}>
          <TouchableOpacity
            style={ss.callBtn}
            onPress={onCall}
            activeOpacity={0.8}
            accessibilityLabel="Call Driver"
          >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.08 9.86a19.79 19.79 0 01-3.07-8.67A2 2 0 012 .84h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 15.92z"
                stroke={C.primaryDeep}
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={ss.actionBtnText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={ss.chatBtn}
            onPress={onChat}
            activeOpacity={0.8}
            accessibilityLabel="Chat with Driver"
          >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
                stroke={C.primary}
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={[ss.actionBtnText, { color: C.primary }]}>Chat</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Pre-cooling audit warning notice - Cold Glacier Ice Blue */}
      <View style={ss.notice}>
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={10} stroke="#0284C7" strokeWidth={2} />
          <Path d="M12 6v6l4 2" stroke="#0284C7" strokeWidth={2} strokeLinecap="round" />
        </Svg>
        <View style={{ flex: 1 }}>
          <View style={ss.noticeHeaderRow}>
            <Text style={ss.noticeTitle}>Pre-Cooling Protocol Active</Text>
            <Text style={ss.noticeBadge}>Sensor live</Text>
          </View>
          <Text style={ss.noticeText}>
            Current chamber: <Text style={ss.tempHighlight}>{chamberTemp}</Text> · Target setpoint: <Text style={ss.tempHighlight}>{targetTemp}</Text>. Loading remains locked until automated temperature audit passes.
          </Text>
        </View>
      </View>
    </View>
  );
}

const ss = StyleSheet.create({
  card: { width: '100%' },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.primaryDeep,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarImg: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarText: { color: C.yellow, fontWeight: '900', fontSize: 18 },
  onlineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: C.green,
    borderWidth: 2,
    borderColor: C.white,
    position: 'absolute',
    bottom: -1,
    right: -1,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 14, fontWeight: '800', color: C.ink },
  pillGreen: {
    backgroundColor: C.greenLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pillGreenText: { fontSize: 8.5, fontWeight: '900', color: C.green, letterSpacing: 0.2 },
  vehicle: { fontSize: 11, fontWeight: '600', color: C.muted, marginTop: 2 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5, flexWrap: 'wrap' },
  pillHygiene: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pillHygieneText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#475569',
  },
  pillGrade: {
    backgroundColor: C.greenLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pillGradeText: { fontSize: 9.5, fontWeight: '800', color: C.green },
  actionCol: { gap: 6 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: C.yellow,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: C.primaryLight,
    borderWidth: 1,
    borderColor: C.primary + '30',
  },
  actionBtnText: { fontSize: 11, fontWeight: '800', color: C.primaryDeep },
  notice: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: C.iceBg,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.iceBorder,
    padding: 12,
  },
  noticeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  noticeTitle: { fontSize: 12, fontWeight: '800', color: C.iceText },
  noticeBadge: {
    fontSize: 8,
    fontWeight: '900',
    color: '#0284C7',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    letterSpacing: 0.2,
  },
  noticeText: { fontSize: 11, color: '#334155', lineHeight: 16 },
  tempHighlight: { fontWeight: '800', color: C.iceText },
});
