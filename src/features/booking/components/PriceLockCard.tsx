/**
 * booking/components/PriceLockCard.tsx
 * 15-Minute Guaranteed Tariff Quote & Price Lock Card
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export type QuoteLineItem = {
  label: string;
  amount: string;
  muted?: boolean;
};

type Props = {
  countdownText?: string;
  lineItems: QuoteLineItem[];
  totalPayable: string;
};

export default function PriceLockCard({
  countdownText = '14:59',
  lineItems,
  totalPayable,
}: Props) {
  return (
    <View style={ss.wrapper}>
      {/* Price Lock Banner */}
      <View style={ss.banner}>
        <View>
          <Text style={ss.bannerLabel}>15-MIN GUARANTEED PRICE LOCK</Text>
          <Text style={ss.bannerSub}>Rate locked against spot fluctuations</Text>
        </View>
        <View>
          <Text style={ss.timer}>{countdownText}</Text>
          <Text style={ss.timerUnit}>MINUTES LEFT</Text>
        </View>
      </View>

      {/* Itemized Breakdown */}
      <View style={ss.breakdown}>
        {lineItems.map((item, i) => (
          <View
            key={i}
            style={[
              ss.lineItem,
              i < lineItems.length - 1 && ss.lineItemBorder,
            ]}>
            <Text
              style={[
                ss.itemLabel,
                item.muted && { color: '#6E848D' },
              ]}>
              {item.label}
            </Text>
            <Text
              style={[
                ss.itemAmount,
                item.muted && { color: '#6E848D' },
              ]}>
              {item.amount}
            </Text>
          </View>
        ))}
        <View style={ss.totalRow}>
          <Text style={ss.totalLabel}>Total Payable</Text>
          <Text style={ss.totalAmount}>{totalPayable}</Text>
        </View>
      </View>
    </View>
  );
}

const ss = StyleSheet.create({
  wrapper: { width: '100%', marginBottom: 14 },
  banner: {
    backgroundColor: '#102B36',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  bannerLabel: {
    fontSize: 10,
    color: '#C9E86B',
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  bannerSub: { fontSize: 11, color: '#A8C4C6', marginTop: 2 },
  timer: {
    fontSize: 26,
    fontWeight: '800',
    color: '#C9E86B',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  timerUnit: { fontSize: 9, color: '#7899A0', textAlign: 'right' },
  breakdown: {
    borderWidth: 1,
    borderColor: '#E3EBED',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#FFFFFF',
  },
  lineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  lineItemBorder: { borderBottomWidth: 1, borderBottomColor: '#E3EBED' },
  itemLabel: { fontSize: 12, color: '#102B36', flex: 1, marginRight: 8 },
  itemAmount: {
    fontSize: 12,
    fontWeight: '700',
    color: '#102B36',
    fontVariant: ['tabular-nums'],
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#E3EBED',
  },
  totalLabel: { fontSize: 15, fontWeight: '800', color: '#102B36' },
  totalAmount: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0C827D',
    fontVariant: ['tabular-nums'],
  },
});
