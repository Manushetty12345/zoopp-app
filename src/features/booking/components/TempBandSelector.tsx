/**
 * booking/components/TempBandSelector.tsx
 * Temperature Band SLA Card Selector (Deep Frozen, Chilled, Ambient, Ultra-Low Cryo)
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export type TempBandKey = 'deep' | 'chilled' | 'ambient' | 'cryo';

export type TempBandOption = {
  key: TempBandKey;
  label: string;
  range: string;
  sub: string;
  color: string;
};

export const DEFAULT_TEMP_BANDS: TempBandOption[] = [
  {
    key: 'deep',
    label: 'Deep Frozen',
    range: '-18°C to -25°C',
    sub: 'Ice Cream, Seafood, Frozen Meat',
    color: '#0284C7',
  },
  {
    key: 'chilled',
    label: 'Chilled',
    range: '+2°C to +8°C',
    sub: 'Dairy, Cheese, Butter, Vaccines',
    color: '#0C827D',
  },
  {
    key: 'ambient',
    label: 'Controlled Ambient',
    range: '+15°C to +25°C',
    sub: 'Chocolates, Confectionery',
    color: '#F59E0B',
  },
  {
    key: 'cryo',
    label: 'Ultra Low Cryo',
    range: '-70°C',
    sub: 'Dry Ice & Special Biologics',
    color: '#7C3AED',
  },
];

type Props = {
  selected: TempBandKey;
  onSelect: (key: TempBandKey) => void;
  options?: TempBandOption[];
};

export default function TempBandSelector({
  selected,
  onSelect,
  options = DEFAULT_TEMP_BANDS,
}: Props) {
  return (
    <View style={ss.grid}>
      {options.map((band) => {
        const isSelected = selected === band.key;
        return (
          <TouchableOpacity
            key={band.key}
            onPress={() => onSelect(band.key)}
            activeOpacity={0.8}
            style={[
              ss.card,
              isSelected && {
                borderColor: band.color,
                backgroundColor: band.color + '10',
              },
            ]}>
            <View
              style={[
                ss.radioCircle,
                isSelected && { borderColor: band.color },
              ]}>
              {isSelected && (
                <View
                  style={[ss.radioInner, { backgroundColor: band.color }]}
                />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  ss.bandLabel,
                  isSelected && { color: band.color },
                ]}>
                {band.label}
              </Text>
              <Text style={ss.bandRange}>{band.range}</Text>
              <Text style={ss.bandSub}>{band.sub}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const ss = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  card: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#E3EBED',
    borderRadius: 10,
    padding: 10,
    backgroundColor: '#FFFFFF',
  },
  radioCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#6E848D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioInner: { width: 8, height: 8, borderRadius: 4 },
  bandLabel: { fontSize: 11.5, fontWeight: '700', color: '#102B36' },
  bandRange: {
    fontSize: 11,
    fontWeight: '800',
    color: '#102B36',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  bandSub: { fontSize: 9.5, color: '#6E848D', marginTop: 2 },
});
