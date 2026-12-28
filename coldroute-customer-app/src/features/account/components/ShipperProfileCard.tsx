/**
 * account/components/ShipperProfileCard.tsx
 * Shipper business profile card with verified GSTIN and FSSAI badges
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  companyName?: string;
  phone?: string;
  gstinVerified?: boolean;
  fssaiVerified?: boolean;
  onEdit?: () => void;
};

export default function ShipperProfileCard({
  companyName = 'Acme Cold Foods Pvt. Ltd.',
  phone = '+91 98765 43210',
  gstinVerified = true,
  fssaiVerified = true,
  onEdit,
}: Props) {
  const initials = companyName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

  return (
    <View style={ss.card}>
      <View style={ss.avatar}>
        <Text style={ss.avatarText}>{initials}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={ss.name}>{companyName}</Text>
        <Text style={ss.phone}>{phone}</Text>
        <View style={ss.badgeRow}>
          {gstinVerified && (
            <View style={[ss.badge, { backgroundColor: '#D1FAE5' }]}>
              <Svg width={10} height={10} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M9 12l2 2 4-4M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"
                  stroke="#047857"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
              <Text style={[ss.badgeText, { color: '#047857' }]}>GSTIN Verified</Text>
            </View>
          )}
          {fssaiVerified && (
            <View style={[ss.badge, { backgroundColor: '#E0F2FE' }]}>
              <Svg width={10} height={10} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                  stroke="#0284C7"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
              </Svg>
              <Text style={[ss.badgeText, { color: '#0284C7' }]}>FSSAI Licensed</Text>
            </View>
          )}
        </View>
      </View>
      <TouchableOpacity style={ss.editBtn} onPress={onEdit} activeOpacity={0.7}>
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path
            d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
            stroke="#0C827D"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
            stroke="#0C827D"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </TouchableOpacity>
    </View>
  );
}

const ss = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EBED',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#6F03A6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontWeight: '800', fontSize: 20 },
  name: { fontSize: 14, fontWeight: '800', color: '#102B36' },
  phone: { fontSize: 12, color: '#6E848D', marginTop: 2 },
  badgeRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
  editBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E3EBED',
    backgroundColor: '#E5F5F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
