/**
 * home/components/ShipmentMotionCard.tsx
 * Top-tier Active Shipment card matching Customer API (/api/v1/shipments/active).
 * 100% vector SVG icons, dynamic fields only, zero static placeholders.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { colors } from '../../../theme';

export type ActiveShipmentTelematics = {
  dataFreshnessSeconds: number;
  isDualSyncActive: boolean;
  digitalSealNumber: string;
  isSealLocked: boolean;
};

export type ActiveShipmentDriver = {
  name: string;
  vehicleNumber: string;
  vehicleClass: string;
  phoneMasked: string;
  hygieneGrade: string;
};

export type ActiveShipmentItem = {
  id: string;
  shipmentNumber: string;
  origin: string;
  destination: string;
  totalDistanceKm?: number | null;
  distanceRemainingKm?: number | null;
  tempBandBadge: string;
  currentTempC: number;
  tempStatus: 'safe' | 'warning' | 'excursion' | string;
  status: string;
  statusLabel: string;
  eta: string;
  etaFormatted: string;
  telematics: ActiveShipmentTelematics;
  driver: ActiveShipmentDriver;
  consigneeShareUrl: string;
  actions: string[];
};

export type ShipmentMotion = ActiveShipmentItem;

type Props = {
  item: ActiveShipmentItem;
  onTrack: () => void;
  onConsignee: () => void;
};

// --- Pure Vector SVG Icons ---

function TruckTagIcon({ size = 15, color = colors.primary }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path d="M15 18H9" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path
        d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Circle cx={17} cy={18} r={2} stroke={color} strokeWidth={2} />
      <Circle cx={7} cy={18} r={2} stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function SnowflakeTempIcon({ size = 16, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07L19.07 4.93"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Circle cx={12} cy={12} r={2} fill={color} />
    </Svg>
  );
}

function ClockEtaIcon({ size = 12, color = '#94A3B8' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
      <Path d="M12 7v5l3 3" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function SignalSyncIcon({ size = 12, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 14.5a8 8 0 0 1 16 0M7 17.5a4 4 0 0 1 10 0" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Circle cx={12} cy={20} r={1.5} fill={color} />
    </Svg>
  );
}

function LockSealIcon({ size = 12, color = '#34D399' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={10} width={16} height={11} rx={2} stroke={color} strokeWidth={2} />
      <Path d="M8 10V7a4 4 0 1 1 8 0v3" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function DriverSteerIcon({ size = 14, color = colors.primary }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
      <Circle cx={12} cy={12} r={2.5} fill={color} />
      <Path d="M12 3v6.5M4 16l6-2.5M20 16l-6-2.5" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function RadarTrackIcon({ size = 15, color = colors.white }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
      <Circle cx={12} cy={12} r={4} stroke={color} strokeWidth={1.8} />
      <Path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ShareLinkIcon({ size = 15, color = colors.primary }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function renderLocation(locationStr: string, defaultType: string) {
  const match = locationStr.match(/^([^(]+)(?:\(([^)]+)\))?$/);
  const city = match ? match[1].trim() : locationStr;
  const hub = match && match[2] ? match[2].trim() : '';

  return (
    <View style={ss.locationContent}>
      <Text style={ss.cityName} numberOfLines={3}>
        {city}
        {hub ? <Text style={ss.hubName}> ({hub})</Text> : null}
      </Text>
      <Text style={ss.roleLabel}>{defaultType}</Text>
    </View>
  );
}

export default function ShipmentMotionCard({ item, onTrack, onConsignee }: Props) {
  const isSearching = item.status === 'searching' || item.status === 'escalated_to_ops';
  const isTransit = item.statusLabel.toUpperCase().includes('TRANSIT');
  const statusBg = isTransit ? '#ECFDF5' : isSearching ? '#FEF3C7' : '#EFF6FF';
  const statusBorder = isTransit ? '#A7F3D0' : isSearching ? '#FDE68A' : '#BAE6FD';
  const statusColor = isTransit ? '#059669' : isSearching ? '#B45309' : '#0284C7';

  const isSafe = item.tempStatus === 'safe';
  const formattedTemp =
    item.currentTempC > 0
      ? `+${item.currentTempC.toFixed(1)}°C`
      : `${item.currentTempC.toFixed(1)}°C`;

  return (
    <View style={ss.card}>
      {/* 1. Header: Shipment Number + Status Pill */}
      <View style={ss.topRow}>
        <View style={ss.shipmentPill}>
          <TruckTagIcon size={14} color={colors.primary} />
          <Text style={ss.shipmentNumber}>{item.shipmentNumber}</Text>
        </View>

        <View style={[ss.statusBadge, { backgroundColor: statusBg, borderColor: statusBorder }]}>
          <View style={[ss.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[ss.statusText, { color: statusColor }]}>{item.statusLabel}</Text>
        </View>
      </View>

      {/* 2. Route Stepper */}
      <View style={ss.routeContainer}>
        {/* Origin */}
        <View style={ss.routeNode}>
          <View style={ss.originDotRing}>
            <View style={ss.originDotInner} />
          </View>
          {renderLocation(item.origin, 'Pickup Hub')}
        </View>

        {/* Connector Line */}
        <View style={ss.routeConnectorWrap}>
          <View style={ss.routeConnectorLine} />
        </View>

        {/* Destination */}
        <View style={ss.routeNode}>
          <View style={ss.destDotRing}>
            <View style={ss.destDotInner} />
          </View>
          {renderLocation(item.destination, 'Delivery Hub')}
        </View>
      </View>

      {/* 3. Live Cold-Chain Telemetry Monitor */}
      <View style={ss.telemetryBox}>
        {/* Main Readings */}
        <View style={ss.telemetryMain}>
          {/* Left: Live Temp */}
          <View style={ss.telemetryLeft}>
            <View style={ss.tempRow}>
              <SnowflakeTempIcon size={18} color="#0284C7" />
              <Text style={ss.tempText}>{formattedTemp}</Text>
            </View>
            <View style={[ss.safeTag, !isSafe && ss.safeTagBad]}>
              <Text style={[ss.safeTagText, !isSafe && ss.safeTagTextBad]}>
                ● {isSafe ? 'Safe' : 'Excursion'}
              </Text>
            </View>
          </View>

          {/* Right: Temp Band + Distance + ETA */}
          <View style={ss.telemetryRight}>
            <View style={ss.bandBadge}>
              <Text style={ss.bandText}>{item.tempBandBadge}</Text>
            </View>
            {item.distanceRemainingKm != null && (
              <View style={ss.etaRow}>
                <Text style={[ss.etaText, { color: colors.primary, fontWeight: '800' }]}>
                  {Math.round(Number(item.distanceRemainingKm))} km left
                </Text>
              </View>
            )}
            <View style={ss.etaRow}>
              <ClockEtaIcon size={12} color="#0284C7" />
              <Text style={ss.etaText}>{item.etaFormatted}</Text>
            </View>
          </View>
        </View>

        {/* Micro-Telemetry Footer */}
        <View style={ss.telemetryDivider} />
        <View style={ss.telemetryFooter}>
          <View style={ss.telematicsPill}>
            <SignalSyncIcon size={12} color="#0284C7" />
            <Text style={ss.telematicsText}>
              {item.telematics.dataFreshnessSeconds}s ago · {item.telematics.isDualSyncActive ? 'Dual Sync' : 'Single IoT'}
            </Text>
          </View>

          <View style={ss.sealPill}>
            <LockSealIcon size={12} color={item.telematics.isSealLocked ? '#059669' : '#D97706'} />
            <Text style={[ss.sealText, { color: item.telematics.isSealLocked ? '#059669' : '#D97706' }]}>
              Seal {item.telematics.digitalSealNumber} {item.telematics.isSealLocked ? 'Locked' : 'Open'}
            </Text>
          </View>
        </View>
      </View>

      {/* 4. Driver & Vehicle Information */}
      <View style={ss.driverSection}>
        <View style={ss.driverLeft}>
          <View style={ss.driverAvatarCircle}>
            <DriverSteerIcon size={15} color={colors.primary} />
          </View>
          <View>
            <Text style={ss.driverName}>{item.driver.name}</Text>
            <Text style={ss.vehicleClassText}>{item.driver.vehicleClass}</Text>
          </View>
        </View>

        <View style={ss.driverRight}>
          <View style={ss.plateBadge}>
            <Text style={ss.plateText}>{item.driver.vehicleNumber}</Text>
          </View>
          {item.driver.hygieneGrade ? (
            <View style={ss.hygieneBadge}>
              <Text style={ss.hygieneText}>Grade {item.driver.hygieneGrade}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* 5. Action Buttons */}
      <View style={ss.actionRow}>
        {item.actions.includes('live_tracking') && (
          <TouchableOpacity
            style={ss.btnPrimary}
            activeOpacity={0.85}
            onPress={onTrack}>
            <RadarTrackIcon size={15} color={colors.white} />
            <Text style={ss.btnPrimaryText}>{isSearching ? 'Find Driver' : 'Live Tracking'}</Text>
          </TouchableOpacity>
        )}
        {!isSearching && item.actions.includes('consignee_link') && (
          <TouchableOpacity
            style={ss.btnSecondary}
            activeOpacity={0.85}
            onPress={onConsignee}>
            <ShareLinkIcon size={15} color={colors.primary} />
            <Text style={ss.btnSecondaryText}>Consignee Link</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const ss = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E5E9EC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },

  // 1. Top Row
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  shipmentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(111,3,166,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  shipmentNumber: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.3,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  // 2. Route Stepper
  routeContainer: {
    paddingHorizontal: 2,
    marginBottom: 12,
  },
  routeNode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  originDotRing: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(111,3,166,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  originDotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  destDotRing: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255,212,0,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  destDotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D97706',
  },
  routeConnectorWrap: {
    paddingLeft: 8,
    marginVertical: 2,
  },
  routeConnectorLine: {
    width: 2,
    height: 14,
    backgroundColor: '#E2E8F0',
  },
  locationContent: {
    flex: 1,
  },
  cityName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  hubName: {
    fontWeight: '600',
    color: '#64748B',
  },
  roleLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 1,
  },

  // 3. Telemetry Box
  telemetryBox: {
    backgroundColor: '#F0F7FF',
    borderRadius: 16,
    padding: 13,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  telemetryMain: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  telemetryLeft: {
    gap: 4,
  },
  tempRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  tempText: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '800',
    color: '#0369A1',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.5,
  },
  safeTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 8,
  },
  safeTagBad: {
    backgroundColor: '#FEE2E2',
  },
  safeTagText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#059669',
  },
  safeTagTextBad: {
    color: '#EF4444',
  },
  telemetryRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  bandBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  bandText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0284C7',
    letterSpacing: 0.3,
  },
  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  etaText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
  },
  telemetryDivider: {
    height: 1,
    backgroundColor: '#E0F2FE',
    marginVertical: 9,
  },
  telemetryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  telematicsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  telematicsText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0369A1',
  },
  sealPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sealText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // 4. Driver Section
  driverSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    marginBottom: 12,
  },
  driverLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  driverAvatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(111,3,166,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  vehicleClassText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  driverRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  plateBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  plateText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: 0.5,
  },
  hygieneBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  hygieneText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#059669',
  },

  // 5. Actions
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  btnPrimary: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  btnPrimaryText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 13,
  },
  btnSecondary: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnSecondaryText: {
    color: colors.primary,
    fontWeight: '800',
    fontSize: 13,
  },
});
