/**
 * home/components/KpiGrid.tsx
 * Top-tier 2×2 KPI metric cards aligned with the Customer API Summary (/api/v1/dashboard/summary).
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { colors, fontSize, spacing, radius, shadow } from '../../../theme';

export type KpiType = 'trips' | 'sla' | 'credit' | 'pod';

export type KpiItem = {
  id?: KpiType;
  label: string;
  value: string;
  sub: string;
  valueColor?: string;
  subColor?: string;
  trend?: string;
  trendColor?: string;
  trendBg?: string;
};

function KpiIcon({ id }: { id?: KpiType }) {
  if (id === 'trips') {
    return (
      <View style={[ss.iconCircle, { backgroundColor: '#E0F2FE' }]}>
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <Path
            d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"
            stroke="#0284C7"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Path d="M15 18H9" stroke="#0284C7" strokeWidth={2} strokeLinecap="round" />
          <Path
            d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"
            stroke="#0284C7"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Circle cx={17} cy={18} r={2} stroke="#0284C7" strokeWidth={2} />
          <Circle cx={7} cy={18} r={2} stroke="#0284C7" strokeWidth={2} />
        </Svg>
      </View>
    );
  }

  if (id === 'sla') {
    return (
      <View style={[ss.iconCircle, { backgroundColor: '#D1FAE5' }]}>
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
            stroke="#059669"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path
            d="M9 12l2 2 4-4"
            stroke="#059669"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    );
  }

  if (id === 'credit') {
    return (
      <View style={[ss.iconCircle, { backgroundColor: 'rgba(111,3,166,0.10)' }]}>
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <Rect
            x={2}
            y={5}
            width={20}
            height={14}
            rx={3}
            stroke="#6F03A6"
            strokeWidth={2}
          />
          <Path d="M2 10h20" stroke="#6F03A6" strokeWidth={2} />
          <Circle cx={7} cy={15} r={1} fill="#6F03A6" />
        </Svg>
      </View>
    );
  }

  // default 'pod' / alerts
  return (
    <View style={[ss.iconCircle, { backgroundColor: '#FEF3C7' }]}>
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Path
          d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"
          stroke="#D97706"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M14 2v6h6M9 13h6M9 17h4"
          stroke="#D97706"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

type Props = { items: KpiItem[] };

export default function KpiGrid({ items }: Props) {
  return (
    <View style={ss.grid}>
      {items.map((item, i) => (
        <View key={i} style={ss.box}>
          {/* Top Row: Icon + Label + Trend Pill */}
          <View style={ss.cardHeader}>
            <KpiIcon id={item.id} />
            {item.trend ? (
              <View
                style={[
                  ss.trendPill,
                  item.trendBg ? { backgroundColor: item.trendBg } : {},
                ]}>
                <Text
                  style={[
                    ss.trendText,
                    item.trendColor ? { color: item.trendColor } : {},
                  ]}>
                  {item.trend}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Label */}
          <Text style={ss.label} numberOfLines={2}>
            {item.label}
          </Text>

          {/* Big Number */}
          <Text
            style={[
              ss.value,
              item.valueColor ? { color: item.valueColor } : {},
            ]}>
            {item.value}
          </Text>

          {/* Bottom Subtitle / Micro status */}
          <Text
            style={[
              ss.sub,
              item.subColor ? { color: item.subColor } : {},
            ]}
            numberOfLines={2}>
            {item.sub}
          </Text>
        </View>
      ))}
    </View>
  );
}

const ss = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  box: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendPill: {
    flexShrink: 1,
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  trendText: {
    fontSize: fontSize.caption,
    fontWeight: '600',
    color: colors.textMuted,
  },
  label: {
    fontSize: fontSize.caption + 1,
    fontWeight: '500',
    color: colors.textMuted,
  },
  value: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  sub: {
    fontSize: fontSize.caption,
    fontWeight: '500',
    color: colors.textMuted,
    marginTop: spacing.xs,
    lineHeight: 17,
  },
});
