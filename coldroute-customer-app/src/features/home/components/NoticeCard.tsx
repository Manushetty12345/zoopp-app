/**
 * home/components/NoticeCard.tsx
 * Top-level action alert card — amber gradient header, icon, title, message.
 * Maps to alerts.pendingPodOtpCount from /api/v1/dashboard/summary.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

type Variant = 'success' | 'warn' | 'info' | 'danger';

// ─── Per-variant config ───────────────────────────────────────────────────────
const VARIANT_CONFIG: Record<
  Variant,
  {
    headerBg: string;
    iconBg: string;
    iconColor: string;
    badgeBg: string;
    badgeText: string;
    badgeLabel: string;
    borderColor: string;
    titleColor: string;
    messageColor: string;
    cardBg: string;
  }
> = {
  warn: {
    headerBg: '#D97706',
    iconBg: 'rgba(255,255,255,0.20)',
    iconColor: '#FFFFFF',
    badgeBg: '#FEF3C7',
    badgeText: '#92400E',
    badgeLabel: 'ACTION REQUIRED',
    borderColor: '#FDE68A',
    titleColor: '#78350F',
    messageColor: '#92400E',
    cardBg: '#FFFBEB',
  },
  danger: {
    headerBg: '#DC2626',
    iconBg: 'rgba(255,255,255,0.20)',
    iconColor: '#FFFFFF',
    badgeBg: '#FEE2E2',
    badgeText: '#7F1D1D',
    badgeLabel: 'CRITICAL ALERT',
    borderColor: '#FECACA',
    titleColor: '#7F1D1D',
    messageColor: '#991B1B',
    cardBg: '#FFF5F5',
  },
  success: {
    headerBg: '#059669',
    iconBg: 'rgba(255,255,255,0.20)',
    iconColor: '#FFFFFF',
    badgeBg: '#D1FAE5',
    badgeText: '#064E3B',
    badgeLabel: 'COMPLETED',
    borderColor: '#A7F3D0',
    titleColor: '#064E3B',
    messageColor: '#065F46',
    cardBg: '#F0FDF4',
  },
  info: {
    headerBg: '#0369A1',
    iconBg: 'rgba(255,255,255,0.20)',
    iconColor: '#FFFFFF',
    badgeBg: '#E0F2FE',
    badgeText: '#0C4A6E',
    badgeLabel: 'NOTICE',
    borderColor: '#BAE6FD',
    titleColor: '#0C4A6E',
    messageColor: '#075985',
    cardBg: '#F0F9FF',
  },
};

// ─── Icons ────────────────────────────────────────────────────────────────────
function VariantIcon({ variant, color }: { variant: Variant; color: string }) {
  if (variant === 'warn' || variant === 'danger') {
    return (
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <Path
          d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
          stroke={color} strokeWidth={2} strokeLinejoin="round"
        />
        <Path d="M12 9v4M12 17h.01" stroke={color} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    );
  }
  if (variant === 'success') {
    return (
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
          stroke={color} strokeWidth={2} strokeLinejoin="round"
        />
        <Path d="M9 12l2 2 4-4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
      <Path d="M12 8v4M12 16h.01" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ArrowRightIcon({ color }: { color: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12h14M13 6l6 6-6 6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function OtpKeyIcon({ color }: { color: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Circle cx={8} cy={15} r={5} stroke={color} strokeWidth={2} />
      <Path d="M13.4 11.6L18 7M15 7h3v3" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
type Props = {
  variant?: Variant;
  title?: string;
  message: string;
  onAction?: () => void;
  actionLabel?: string;
  shipmentRef?: string;
};

export default function NoticeCard({
  variant = 'warn',
  title,
  message,
  onAction,
  actionLabel = 'Enter OTP',
  shipmentRef,
}: Props) {
  const cfg = VARIANT_CONFIG[variant];

  return (
    <View style={[ss.card, { backgroundColor: cfg.cardBg, borderColor: cfg.borderColor }]}>

      {/* Coloured Header Band */}
      <View style={[ss.header, { backgroundColor: cfg.headerBg }]}>
        {/* Icon circle */}
        <View style={[ss.iconCircle, { backgroundColor: cfg.iconBg }]}>
          <VariantIcon variant={variant} color={cfg.iconColor} />
        </View>

        {/* Badge Label */}
        <View style={[ss.headerBadge, { backgroundColor: cfg.iconBg }]}>
          <Text style={ss.headerBadgeText}>{cfg.badgeLabel}</Text>
        </View>

        {/* Deco ring */}
        <View style={[ss.decoRing, { borderColor: cfg.iconBg }]} />

        {/* Arrow top-right */}
        <View style={ss.headerArrow}>
          <ArrowRightIcon color="rgba(255,255,255,0.6)" />
        </View>
      </View>

      {/* Body */}
      <View style={ss.body}>
        {/* Shipment Reference Tag */}
        {shipmentRef ? (
          <View style={[ss.refTag, { backgroundColor: cfg.badgeBg, borderColor: cfg.borderColor }]}>
            <OtpKeyIcon color={cfg.badgeText} />
            <Text style={[ss.refTagText, { color: cfg.badgeText }]}>{shipmentRef}</Text>
          </View>
        ) : null}

        {/* Title */}
        {title ? (
          <Text style={[ss.title, { color: cfg.titleColor }]}>{title}</Text>
        ) : null}

        {/* Message */}
        <Text style={[ss.message, { color: cfg.messageColor }]}>{message}</Text>

        {/* Action Button */}
        {onAction ? (
          <TouchableOpacity
            style={[ss.actionBtn, { backgroundColor: cfg.headerBg }]}
            onPress={onAction}
            activeOpacity={0.82}
          >
            <Text style={ss.actionBtnText}>{actionLabel}</Text>
            <ArrowRightIcon color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const ss = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: 14,
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    paddingTop: 14,
    paddingBottom: 20,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  headerBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  headerArrow: {
    position: 'absolute',
    top: 14,
    right: 14,
  },
  decoRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1.5,
    right: -20,
    bottom: -36,
  },
  body: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 8,
  },
  refTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  refTagText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '800',
    letterSpacing: -0.2,
    lineHeight: 20,
  },
  message: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
    paddingVertical: 11,
    borderRadius: 12,
  },
  actionBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
