import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { bookingApi } from '../../booking/api/booking.api';
import { trackingApi } from '../api/tracking.api';

const C = {
  primary: '#6F03A6',
  primaryDeep: '#2A0245',
  yellow: '#FFD400',
  white: '#FFFFFF',
  canvas: '#F7F3FA',
  ink: '#1F0A2E',
  muted: '#7A6A88',
  border: '#E8DDF0',
  green: '#059669',
  greenLight: '#D1FAE5',
  blue: '#0284C7',
  blueLight: '#E0F2FE',
};

const zoopLogo = require('../../../assets/images/zoopp.png');

export default function ShipmentDetailScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const bookingId = route.params?.bookingId || '';

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmData, setConfirmData] = useState<any>(null);
  const [routeData, setRouteData] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [tempStats, setTempStats] = useState<{
    minC: number | null;
    maxC: number | null;
    slaMinC: number | null;
    slaMaxC: number | null;
    latestC: number | null;
    excursions: number;
    readingsCount: number;
  } | null>(null);

  const loadDetails = useCallback(async () => {
    if (!bookingId) {
      setLoading(false);
      return;
    }
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const [confRes, routeRes, mileRes, tempRes] = await Promise.allSettled([
        bookingApi.getBookingConfirmation(bookingId),
        trackingApi.getPlannedRoute(bookingId),
        trackingApi.getMilestones(bookingId),
        trackingApi.getTemperatureHistory(bookingId, thirtyDaysAgo),
      ]);
      if (confRes.status === 'fulfilled' && confRes.value) setConfirmData(confRes.value);
      if (routeRes.status === 'fulfilled' && routeRes.value) setRouteData(routeRes.value);
      if (mileRes.status === 'fulfilled' && Array.isArray(mileRes.value?.milestones)) {
        setMilestones(mileRes.value.milestones);
      }
      if (tempRes.status === 'fulfilled' && tempRes.value) {
        const points = Array.isArray(tempRes.value.readings)
          ? tempRes.value.readings
          : Array.isArray(tempRes.value.series)
            ? tempRes.value.series
            : Array.isArray(tempRes.value.points)
              ? tempRes.value.points
              : [];
        const temps = points
          .map((p: any) => p?.tempC ?? p?.chamberTempC ?? p?.chamber_temp_c)
          .filter((v: any) => v != null && Number.isFinite(Number(v)))
          .map(Number);
        const excursionEventsCount = Array.isArray(tempRes.value.excursionEvents)
          ? tempRes.value.excursionEvents.length
          : points.filter((p: any) => Boolean(p?.inExcursion || p?.isExcursion || p?.excursion)).length;
        setTempStats({
          minC: temps.length ? Math.min(...temps) : null,
          maxC: temps.length ? Math.max(...temps) : null,
          slaMinC: tempRes.value?.sla?.minC != null ? Number(tempRes.value.sla.minC) : null,
          slaMaxC: tempRes.value?.sla?.maxC != null ? Number(tempRes.value.sla.maxC) : null,
          latestC: temps.length ? temps[temps.length - 1] : null,
          excursions:
            typeof tempRes.value?.excursionCount === 'number'
              ? tempRes.value.excursionCount
              : excursionEventsCount,
          readingsCount: temps.length,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDetails();
    setRefreshing(false);
  };

  const bookingRef = confirmData?.bookingNumber || 'Consignment';
  const statusLabel = String(confirmData?.status || 'completed').replace(/_/g, ' ').toUpperCase();

  return (
    <View style={ss.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      <View style={[ss.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <View style={ss.headerLeft}>
          <TouchableOpacity
            style={ss.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
          >
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Path
                d="M15 18l-6-6 6-6"
                stroke={C.white}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </TouchableOpacity>
          <Text style={ss.headerTitle}>Shipment Details</Text>
        </View>
      </View>

      <ScrollView
        style={ss.scroll}
        contentContainerStyle={ss.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[C.primary]} />
        }
      >
        {loading ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={C.primary} />
            <Text style={{ fontSize: 12, color: C.muted, marginTop: 10 }}>
              Loading consignment details...
            </Text>
          </View>
        ) : (
          <>
            {/* Overview & Route Card */}
            <View style={ss.card}>
              <View style={ss.topRow}>
                <View>
                  <Text style={ss.bookingRef}>{bookingRef}</Text>
                  {confirmData?.lrNumber ? (
                    <Text style={ss.lrSub}>e-LR: {confirmData.lrNumber}</Text>
                  ) : null}
                </View>
                <View style={ss.statusPill}>
                  <Text style={ss.statusText}>{statusLabel}</Text>
                </View>
              </View>

              <View style={ss.routeBlock}>
                <View style={ss.routeRow}>
                  <View style={ss.dotOrigin} />
                  <View style={{ flex: 1 }}>
                    <Text style={ss.nodeLabel}>Pickup origin</Text>
                    <Text style={ss.nodeVal}>
                      {routeData?.origin?.address || routeData?.origin?.label || 'Origin Hub'}
                    </Text>
                  </View>
                </View>
                <View style={ss.routeRow}>
                  <View style={ss.dotDest} />
                  <View style={{ flex: 1 }}>
                    <Text style={ss.nodeLabel}>Delivery dock</Text>
                    <Text style={ss.nodeVal}>
                      {routeData?.destination?.address ||
                        routeData?.destination?.label ||
                        'Destination Dock'}
                    </Text>
                  </View>
                </View>
              </View>

              {routeData?.totalDistanceKm != null && (
                <Text style={ss.distLine}>
                  Total Route Distance: {Math.round(Number(routeData.totalDistanceKm))} km
                </Text>
              )}
            </View>

            {/* Cold-Chain & Temperature Summary */}
            <View style={ss.card}>
              <Text style={ss.sectionLabel}>Cold-chain summary</Text>
              <View style={ss.metricsGrid}>
                <View style={ss.metricBox}>
                  <Text style={ss.metricLabel}>Target setpoint</Text>
                  <Text style={ss.metricValue}>
                    {confirmData?.preCooling?.targetTempC != null
                      ? `${Number(confirmData.preCooling.targetTempC)}°C`
                      : '--'}
                  </Text>
                </View>
                <View style={ss.metricBox}>
                  <Text style={ss.metricLabel}>Chamber temp</Text>
                  <Text style={ss.metricValue}>
                    {confirmData?.preCooling?.currentTempC != null
                      ? `${Number(confirmData.preCooling.currentTempC).toFixed(1)}°C`
                      : tempStats?.latestC != null
                        ? `${tempStats.latestC.toFixed(1)}°C`
                        : confirmData?.preCooling?.targetTempC != null
                          ? `${Number(confirmData.preCooling.targetTempC).toFixed(1)}°C`
                          : '--'}
                  </Text>
                </View>
                <View style={ss.metricBox}>
                  <Text style={ss.metricLabel}>
                    {tempStats?.minC != null ? 'RECORDED RANGE' : 'SLA RANGE'}
                  </Text>
                  <Text style={ss.metricValue}>
                    {tempStats?.minC != null && tempStats?.maxC != null
                      ? `${tempStats.minC.toFixed(1)}° / ${tempStats.maxC.toFixed(1)}°`
                      : tempStats?.slaMinC != null && tempStats?.slaMaxC != null
                        ? `${tempStats.slaMinC.toFixed(0)}°C to ${tempStats.slaMaxC.toFixed(0)}°C`
                        : 'In Spec'}
                  </Text>
                </View>
                <View style={ss.metricBox}>
                  <Text style={ss.metricLabel}>Excursions</Text>
                  <Text
                    style={[
                      ss.metricValue,
                      { color: (tempStats?.excursions || 0) > 0 ? '#DC2626' : C.green },
                    ]}
                  >
                    {tempStats ? `${tempStats.excursions}` : '0'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Driver & Vehicle */}
            {confirmData?.driver && (
              <View style={ss.card}>
                <Text style={ss.sectionLabel}>CARRIER &amp; DRIVER</Text>
                <View style={ss.driverRow}>
                  <View style={ss.driverAvatar}>
                    <Text style={ss.driverAvatarText}>
                      {String(confirmData.driver.name || 'DR')
                        .split(' ')
                        .map((w: string) => w[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={ss.driverName}>{confirmData.driver.name}</Text>
                    <Text style={ss.driverMeta}>
                      {confirmData.driver.vehicleNumber || 'Assigned Reefer'}
                      {confirmData.driver.vehicleClass ? ` · ${confirmData.driver.vehicleClass}` : ''}
                    </Text>
                    {confirmData.driver.hygieneGrade ? (
                      <View style={ss.driverGradeBadge}>
                        <Text style={ss.driverGrade}>
                          Grade {confirmData.driver.hygieneGrade} Hygiene · ★{' '}
                          {Number(confirmData.driver.rating || 4.8).toFixed(1)}
                          {confirmData.driver.completedTripsCount
                            ? ` · ${confirmData.driver.completedTripsCount} trips`
                            : ''}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>
            )}

            {/* Milestones */}
            <View style={ss.card}>
              <Text style={ss.sectionLabel}>Trip milestones</Text>
              {milestones.length === 0 ? (
                <Text style={{ fontSize: 12, color: C.muted }}>No milestones recorded.</Text>
              ) : (
                milestones.map((m: any, idx: number) => {
                  const isDone = m.status === 'completed';
                  const isActive = m.status === 'active';
                  const ts = m.completedAt || m.timestamp;
                  const formattedTs = ts
                    ? `${new Date(ts).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })}, ${new Date(ts).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : null;
                  return (
                    <View key={m.id || idx} style={ss.mileRow}>
                      <View style={ss.mileRail}>
                        <View
                          style={[
                            ss.mileDot,
                            {
                              backgroundColor: isDone
                                ? C.green
                                : isActive
                                  ? C.primary
                                  : '#CBD5E1',
                            },
                          ]}
                        >
                          <Text style={{ color: C.white, fontSize: 10, fontWeight: '900' }}>
                            {isDone ? '✓' : isActive ? '●' : '○'}
                          </Text>
                        </View>
                        {idx < milestones.length - 1 && (
                          <View
                            style={[
                              ss.mileConnector,
                              { backgroundColor: isDone ? '#A7F3D0' : '#E2E8F0' },
                            ]}
                          />
                        )}
                      </View>
                      <View style={{ flex: 1, paddingBottom: idx < milestones.length - 1 ? 12 : 0 }}>
                        <Text style={ss.mileTitle}>{m.label}</Text>
                        <Text style={ss.mileSub}>
                          {formattedTs ? `${formattedTs} · ` : ''}
                          {m.detail || (isDone ? 'Completed' : isActive ? 'In Progress' : 'Pending')}
                        </Text>
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            {['DELIVERED', 'COMPLETED'].includes(statusLabel) && (
              <TouchableOpacity
                style={{
                  backgroundColor: '#FFD400',
                  borderRadius: 16,
                  paddingVertical: 15,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
                onPress={() => navigation.navigate('RateTrip', { bookingId })}
                activeOpacity={0.85}
              >
                <Text style={{ fontSize: 15, fontWeight: '900', color: '#2A0245' }}>
                  ★ Rate Trip &amp; Driver Hygiene
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const ss = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.canvas },
  header: {
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSub: { fontSize: 9.5, fontWeight: '800', color: 'rgba(255,255,255,0.75)', letterSpacing: 0.2 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: C.white, letterSpacing: -0.3 },
  headerRight: { padding: 4, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)' },
  headerLogo: { width: 38, height: 38 },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 42 },
  card: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  bookingRef: { fontSize: 18, fontWeight: '900', color: C.ink, letterSpacing: -0.2 },
  lrSub: { fontSize: 12.5, color: C.primary, fontWeight: '700', marginTop: 3 },
  statusPill: { backgroundColor: C.blueLight, paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  statusText: { fontSize: 11, fontWeight: '800', color: C.blue, letterSpacing: 0.3 },
  routeBlock: { gap: 12 },
  routeRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  dotOrigin: { width: 11, height: 11, borderRadius: 5.5, backgroundColor: C.primary, marginTop: 5 },
  dotDest: { width: 11, height: 11, borderRadius: 5.5, backgroundColor: '#D97706', marginTop: 5 },
  nodeLabel: { fontSize: 10.5, fontWeight: '800', color: C.muted, letterSpacing: 0.2 },
  nodeVal: { fontSize: 13.5, fontWeight: '700', color: C.ink, marginTop: 2, lineHeight: 20 },
  distLine: {
    fontSize: 13,
    fontWeight: '800',
    color: C.primary,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  sectionLabel: { fontSize: 11.5, fontWeight: '900', color: C.muted, letterSpacing: 0.2, marginBottom: 12 },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FAF5FF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverAvatarText: { fontSize: 16, fontWeight: '900', color: C.primary },
  driverName: { fontSize: 16.5, fontWeight: '900', color: C.ink },
  driverMeta: { fontSize: 13, fontWeight: '600', color: C.muted, marginTop: 2 },
  driverGradeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 6,
  },
  driverGrade: { fontSize: 12, fontWeight: '800', color: C.green },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  metricBox: {
    width: '48.2%',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 13,
  },
  metricLabel: { fontSize: 10, fontWeight: '800', color: C.muted, letterSpacing: 0.2 },
  metricValue: { fontSize: 16.5, fontWeight: '900', color: C.ink, marginTop: 4 },
  mileRow: { flexDirection: 'row', gap: 12, alignItems: 'stretch' },
  mileRail: { alignItems: 'center', width: 22 },
  mileDot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  mileConnector: { width: 2, flex: 1, marginTop: 3, marginBottom: 3, borderRadius: 1 },
  mileTitle: { fontSize: 14.5, fontWeight: '800', color: C.ink },
  mileSub: { fontSize: 12.5, color: C.muted, marginTop: 2, lineHeight: 18 },
});
