/**
 * home/components/QuickOpTile.tsx
 * Premium Quick Operation tile — full colored gradient header, vector icon, label, and arrow.
 */
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

export type QuickOpVariant = 'booking' | 'consignee' | 'docs' | 'claim';

type Props = {
  variant: QuickOpVariant;
  onPress: () => void;
};

// ─── Tile Configurations ─────────────────────────────────────────────────────

const TILE_CONFIG: Record<
  QuickOpVariant,
  {
    bgTop: string;
    bgBottom: string;
    iconBg: string;
    iconColor: string;
    arrowColor: string;
    label: string;
    sublabel: string;
    icon: (color: string) => React.ReactNode;
  }
> = {
  booking: {
    bgTop: '#6F03A6',
    bgBottom: '#4A0272',
    iconBg: 'rgba(255,255,255,0.18)',
    iconColor: '#FFFFFF',
    arrowColor: 'rgba(255,255,255,0.7)',
    label: 'Instant FTL',
    sublabel: 'Book a Reefer Truck',
    icon: (c) => (
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <Path
          d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"
          stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        />
        <Path d="M15 18H9" stroke={c} strokeWidth={2} strokeLinecap="round" />
        <Path
          d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"
          stroke={c} strokeWidth={2} strokeLinecap="round"
        />
        <Circle cx={17} cy={18} r={2} stroke={c} strokeWidth={2} />
        <Circle cx={7} cy={18} r={2} stroke={c} strokeWidth={2} />
        <Path d="M12 5v4M10 7h4" stroke={c} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    ),
  },
  consignee: {
    bgTop: '#0369A1',
    bgBottom: '#01497C',
    iconBg: 'rgba(255,255,255,0.18)',
    iconColor: '#FFFFFF',
    arrowColor: 'rgba(255,255,255,0.7)',
    label: 'Consignee',
    sublabel: 'Share Delivery Link',
    icon: (c) => (
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <Path
          d="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0"
          stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        />
        <Circle cx={12} cy={7} r={4} stroke={c} strokeWidth={2} />
        <Path d="M19 8l2-2m0 0l-2-2m2 2h-4" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
  },
  docs: {
    bgTop: '#059669',
    bgBottom: '#065F46',
    iconBg: 'rgba(255,255,255,0.18)',
    iconColor: '#FFFFFF',
    arrowColor: 'rgba(255,255,255,0.7)',
    label: 'Auto-LR',
    sublabel: 'Download Lorry Receipt',
    icon: (c) => (
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <Path
          d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"
          stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        />
        <Path d="M14 2v4a2 2 0 0 0 2 2h4" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M12 13v5m0 0-2-2m2 2 2-2" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M9 9h6" stroke={c} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    ),
  },
  claim: {
    bgTop: '#D97706',
    bgBottom: '#92400E',
    iconBg: 'rgba(255,255,255,0.18)',
    iconColor: '#FFFFFF',
    arrowColor: 'rgba(255,255,255,0.7)',
    label: '24-hr Claim',
    sublabel: 'Raise Damage Window',
    icon: (c) => (
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
          stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        />
        <Path d="M12 8v4M12 16h.01" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
  },
};

// ─── Arrow Icon ───────────────────────────────────────────────────────────────
function ArrowIcon({ color }: { color: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12h14M13 6l6 6-6 6"
        stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function QuickOpTile({ variant, onPress }: Props) {
  const cfg = TILE_CONFIG[variant];

  return (
    <TouchableOpacity
      style={[ss.tile, { borderColor: cfg.bgTop + '33' }]}
      onPress={onPress}
      activeOpacity={0.82}
      accessibilityRole="button"
      accessibilityLabel={cfg.label}
    >
      {/* Coloured Header Band */}
      <View style={[ss.header, { backgroundColor: cfg.bgTop }]}>
        {/* Icon circle */}
        <View style={[ss.iconCircle, { backgroundColor: cfg.iconBg }]}>
          {cfg.icon(cfg.iconColor)}
        </View>
        {/* Arrow top-right */}
        <View style={ss.arrowWrap}>
          <ArrowIcon color={cfg.arrowColor} />
        </View>
        {/* Decorative background ring */}
        <View style={[ss.decoRing, { borderColor: cfg.iconBg }]} />
      </View>

      {/* Text Body */}
      <View style={ss.body}>
        <Text style={ss.label} numberOfLines={1}>{cfg.label}</Text>
        <Text style={ss.sublabel} numberOfLines={1}>{cfg.sublabel}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const ss = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    paddingTop: 14,
    paddingBottom: 18,
    paddingHorizontal: 14,
    overflow: 'hidden',
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowWrap: {
    position: 'absolute',
    top: 14,
    right: 14,
  },
  decoRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    right: -24,
    bottom: -28,
  },
  body: {
    paddingHorizontal: 13,
    paddingTop: 11,
    paddingBottom: 13,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  sublabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 2,
  },
});
