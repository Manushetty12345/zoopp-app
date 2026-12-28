/**
 * shipments/components/DualIoTWatchdogBox.tsx
 * Dual-Layer IoT Telematics Box with GeoTracker BLE + Driver GPS sync & watchdog
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Props = {
  bleTrackerId?: string;
  driverGpsSync?: boolean;
  mismatchDistance?: string;
  samplingInterval?: string;
  ambientProbeTemp?: string;
};

export default function DualIoTWatchdogBox({
  bleTrackerId = 'CR-BLE-9921',
  driverGpsSync = true,
  mismatchDistance = '12m (Watchdog OK < 500m)',
  samplingInterval = 'Every 60s',
  ambientProbeTemp = '-18.4°C',
}: Props) {
  return (
    <View style={ss.box}>
      <View style={ss.header}>
        <View>
          <Text style={ss.title}>DUAL-LAYER TELEMATICS WATCHDOG</Text>
          <Text style={ss.sub}>BLE Reefer Probe + Driver OBD Telematics</Text>
        </View>
        <View style={ss.syncPill}>
          <View style={ss.pulseDot} />
          <Text style={ss.syncText}>{driverGpsSync ? 'Synced' : 'Mismatch'}</Text>
        </View>
      </View>

      <View style={ss.grid}>
        <View style={ss.item}>
          <Text style={ss.label}>GEO-TRACKER BLE</Text>
          <Text style={ss.val}>{bleTrackerId}</Text>
        </View>
        <View style={ss.item}>
          <Text style={ss.label}>SENSOR SAMPLING</Text>
          <Text style={ss.val}>{samplingInterval}</Text>
        </View>
        <View style={ss.item}>
          <Text style={ss.label}>GPS DRIFT WATCHDOG</Text>
          <Text style={[ss.val, { color: '#C9E86B' }]}>{mismatchDistance}</Text>
        </View>
        <View style={ss.item}>
          <Text style={ss.label}>CHAMBER SENSOR</Text>
          <Text style={[ss.val, { color: '#38BDF8' }]}>{ambientProbeTemp}</Text>
        </View>
      </View>
    </View>
  );
}

const ss = StyleSheet.create({
  box: {
    backgroundColor: '#102B36',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.12)',
    paddingBottom: 8,
    marginBottom: 10,
  },
  title: {
    fontSize: 10,
    fontWeight: '800',
    color: '#A8C4C6',
    letterSpacing: 0.5,
  },
  sub: { fontSize: 11, color: '#FFFFFF', marginTop: 2 },
  syncPill: {
    backgroundColor: 'rgba(201,232,107,0.2)',
    borderWidth: 1,
    borderColor: '#C9E86B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#C9E86B',
  },
  syncText: { fontSize: 9.5, fontWeight: '700', color: '#C9E86B' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  item: { flex: 1, minWidth: '45%' },
  label: {
    fontSize: 9.5,
    color: '#7899A0',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  val: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
});
