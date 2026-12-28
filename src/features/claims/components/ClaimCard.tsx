/**
 * claims/components/ClaimCard.tsx
 * Claim status & detail item card
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  claimId: string;
  bookingId: string;
  claimType: string;
  amount: string;
  status: string;
  statusColor: string;
  statusBg: string;
  date: string;
  onPress?: () => void;
};

export default function ClaimCard({
  claimId,
  bookingId,
  claimType,
  amount,
  status,
  statusColor,
  statusBg,
  date,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      style={ss.card}
      activeOpacity={0.85}
      onPress={onPress}>
      <View style={ss.topRow}>
        <View>
          <Text style={ss.claimId}>{claimId}</Text>
          <Text style={ss.bookingId}>{bookingId}</Text>
        </View>
        <View style={[ss.pill, { backgroundColor: statusBg }]}>
          <Text style={[ss.pillText, { color: statusColor }]}>{status}</Text>
        </View>
      </View>
      <View style={ss.typeRow}>
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3v18M6 6l6-3 6 3M5 10l1.5 5H3.5L5 10zM19 10l1.5 5h-3L19 10z"
            stroke="#6E848D"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
        <Text style={ss.typeText}>{claimType}</Text>
      </View>
      <View style={ss.footer}>
        <Text style={ss.dateText}>{date}</Text>
        <Text style={ss.amountText}>{amount}</Text>
      </View>
    </TouchableOpacity>
  );
}

const ss = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EBED',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  claimId: { fontSize: 13, fontWeight: '800', color: '#102B36' },
  bookingId: { fontSize: 11, color: '#6E848D', marginTop: 2 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  pillText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  typeText: { fontSize: 12, color: '#6E848D' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E3EBED',
  },
  dateText: { fontSize: 11, color: '#6E848D' },
  amountText: { fontSize: 14, fontWeight: '800', color: '#102B36', fontVariant: ['tabular-nums'] },
});
