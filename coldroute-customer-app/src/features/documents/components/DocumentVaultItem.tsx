/**
 * documents/components/DocumentVaultItem.tsx
 * Downloadable digital audit certificate, LR, or EWB item
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path, Line } from 'react-native-svg';

type Props = {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  tag: string;
  tagColor: string;
  tagBg: string;
  onDownload: () => void;
};

export default function DocumentVaultItem({
  icon,
  title,
  subtitle,
  tag,
  tagColor,
  tagBg,
  onDownload,
}: Props) {
  return (
    <View style={ss.card}>
      <View style={ss.iconWrap}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={ss.title}>{title}</Text>
        <Text style={ss.sub}>{subtitle}</Text>
        <View style={[ss.pill, { backgroundColor: tagBg }]}>
          <Text style={[ss.pillText, { color: tagColor }]}>{tag}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={ss.downloadBtn}
        onPress={onDownload}
        activeOpacity={0.75}>
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"
            stroke="#0C827D"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Path
            d="M7 10l5 5 5-5"
            stroke="#0C827D"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Line
            x1={12}
            y1={15}
            x2={12}
            y2={3}
            stroke="#0C827D"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      </TouchableOpacity>
    </View>
  );
}

const ss = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EBED',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#F4F7F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 13, fontWeight: '800', color: '#102B36' },
  sub: { fontSize: 11, color: '#6E848D', marginTop: 2 },
  pill: {
    alignSelf: 'flex-start',
    marginTop: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  pillText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  downloadBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E3EBED',
    backgroundColor: '#E5F5F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
