/**
 * shipments/components/DeliveryOutcomeGrid.tsx
 * Receiver Portal 4-Outcome Dispatch Tiles:
 * 1. Full Acceptance
 * 2. Partial Acceptance
 * 3. Excursion Claim
 * 4. Full Rejection
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export type OutcomeType = 'accept' | 'partial' | 'excursion' | 'reject';

type OutcomeItem = {
  type: OutcomeType;
  icon: string;
  title: string;
  desc: string;
  borderColor: string;
  bgColor: string;
};

const OUTCOMES: OutcomeItem[] = [
  {
    type: 'accept',
    icon: '✅',
    title: 'Full Acceptance',
    desc: 'All cartons verified in range',
    borderColor: '#10B981',
    bgColor: '#F0FDF4',
  },
  {
    type: 'partial',
    icon: '⚠️',
    title: 'Partial Accept',
    desc: 'Partial quantity accepted',
    borderColor: '#F59E0B',
    bgColor: '#FFFBEB',
  },
  {
    type: 'excursion',
    icon: '🌡️',
    title: 'Excursion Claim',
    desc: 'Breach probe logged',
    borderColor: '#0284C7',
    bgColor: '#F0F9FF',
  },
  {
    type: 'reject',
    icon: '❌',
    title: 'Full Rejection',
    desc: 'Cargo spoiled or rejected',
    borderColor: '#EF4444',
    bgColor: '#FEF2F2',
  },
];

type Props = {
  onSelectOutcome: (type: OutcomeType) => void;
};

export default function DeliveryOutcomeGrid({ onSelectOutcome }: Props) {
  return (
    <View style={ss.grid}>
      {OUTCOMES.map((item) => (
        <TouchableOpacity
          key={item.type}
          activeOpacity={0.8}
          onPress={() => onSelectOutcome(item.type)}
          style={[
            ss.tile,
            { borderColor: item.borderColor, backgroundColor: item.bgColor },
          ]}>
          <Text style={ss.icon}>{item.icon}</Text>
          <Text style={ss.name}>{item.title}</Text>
          <Text style={ss.desc}>{item.desc}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const ss = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
    marginBottom: 10,
  },
  tile: {
    flex: 1,
    minWidth: '45%',
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 26, marginBottom: 6 },
  name: { fontWeight: '800', fontSize: 12, color: '#102B36', textAlign: 'center' },
  desc: { fontSize: 9.5, color: '#6E848D', marginTop: 2, textAlign: 'center' },
});
