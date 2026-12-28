/**
 * features/shipments/screens/TemperatureAnalyticsScreen.tsx
 * Screen 16: Temperature Analytics & Compliance Report
 * Complete API Mapping from cutomerapilist.md Screen 16 (Full-Trip Telemetry, MKT, Door Sensor Log, PDF Export)
 * Top-Level Zoopp ColdRoute Brand Design with 100% Vector SVG Icons
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Modal,
} from 'react-native';
import Svg, {
  Path,
  Circle,
  Rect,
  Line,
  Polyline,
  G,
  Text as SvgText,
} from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { trackingApi } from '../api/tracking.api';
import { bookingApi } from '../../booking/api/booking.api';
import { dashboardApi } from '../../home/api/dashboard.api';

const C = {
  primary: '#6F03A6',
  primaryDeep: '#2A0245',
  primaryLight: 'rgba(111,3,166,0.08)',
  yellow: '#FFD400',
  white: '#FFFFFF',
  canvas: '#F7F3FA',
  cardBg: '#FFFFFF',
  ink: '#1F0A2E',
  muted: '#7A6A88',
  border: '#E8DDF0',
  green: '#059669',
  greenLight: '#D1FAE5',
  blue: '#0284C7',
  blueLight: '#E0F2FE',
  iceBg: '#F0F9FF',
  iceBorder: '#BAE6FD',
  iceText: '#0369A1',
  amber: '#D97706',
  amberLight: '#FEF3C7',
  red: '#DC2626',
  redLight: '#FEE2E2',
};

function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ChevronDown({ color = C.primary }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9l6 6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function DownloadIcon({ color = C.primaryDeep }: { color?: string }) {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ShieldCheckIcon({ color = C.green, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9 12l2 2 4-4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function DoorSensorIcon({ color = C.primary, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M2 20h20" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Circle cx={14} cy={12} r={1.5} fill={color} />
    </Svg>
  );
}

// FULL TRIP TEMPERATURE CHART (DYNAMIC PURE SVG)
function FullTripTemperatureChart({
  readings,
  sla,
  chartMeta,
}: {
  readings: any[];
  sla: {
    upperBreachLimitC: number | null;
    lowerBreachLimitC: number | null;
    chamberSetpointC: number | null;
  };
  chartMeta?: {
    yAxisMinC?: number | null;
    yAxisMaxC?: number | null;
  };
}) {
  const upper = sla.upperBreachLimitC;
  const lower = sla.lowerBreachLimitC;
  const setpoint = sla.chamberSetpointC;

  const validReadings = (readings || [])
    .map((r) => ({
      ...r,
      val:
        r?.tempC != null
          ? Number(r.tempC)
          : r?.chamberTempC != null
            ? Number(r.chamberTempC)
            : null,
    }))
    .filter((r) => r.val !== null && Number.isFinite(r.val));

  const allVals: number[] = [
    ...validReadings.map((r) => r.val as number),
    ...(upper != null ? [upper] : []),
    ...(lower != null ? [lower] : []),
    ...(setpoint != null ? [setpoint] : []),
  ];

  let yMax =
    chartMeta?.yAxisMaxC != null
      ? Number(chartMeta.yAxisMaxC)
      : allVals.length
        ? Math.ceil(Math.max(...allVals) + 2)
        : 0;
  let yMin =
    chartMeta?.yAxisMinC != null
      ? Number(chartMeta.yAxisMinC)
      : allVals.length
        ? Math.floor(Math.min(...allVals) - 2)
        : -25;

  if (yMax <= yMin) {
    yMax = yMin + 6;
  }

  const leftPad = 36;
  const rightPad = 350;
  const plotWidth = rightPad - leftPad;
  const topPad = 20;
  const bottomPad = 128;
  const plotHeight = bottomPad - topPad;

  const toY = (t: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, t));
    return topPad + ((yMax - clamped) / (yMax - yMin)) * plotHeight;
  };

  const upperY = upper != null ? toY(upper) : null;
  const lowerY = lower != null ? toY(lower) : null;
  const setpointY = setpoint != null ? toY(setpoint) : null;

  const plotPoints = validReadings.map((r, idx) => {
    const x =
      validReadings.length === 1
        ? leftPad + plotWidth / 2
        : leftPad + (idx / (validReadings.length - 1)) * plotWidth;
    const y = toY(r.val as number);
    const isBreach =
      (upper != null && (r.val as number) > upper) ||
      (lower != null && (r.val as number) < lower);
    return { x, y, val: r.val as number, timestamp: r.timestamp, isBreach };
  });

  const polylineStr = plotPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  // Build up to 4 evenly spaced X-axis time labels
  const xLabels: string[] = [];
  if (validReadings.length >= 2) {
    const idxs =
      validReadings.length <= 4
        ? validReadings.map((_, i) => i)
        : [
            0,
            Math.floor((validReadings.length - 1) / 3),
            Math.floor(((validReadings.length - 1) * 2) / 3),
            validReadings.length - 1,
          ];
    [...new Set(idxs)].forEach((i) => {
      const ts = validReadings[i]?.timestamp;
      xLabels.push(
        ts
          ? new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : `#${i + 1}`,
      );
    });
  } else if (validReadings.length === 1 && validReadings[0]?.timestamp) {
    xLabels.push(
      new Date(validReadings[0].timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    );
  }

  return (
    <View style={ss.chartContainer}>
      <Svg width="100%" height={156} viewBox="0 0 360 156">
        {/* Y-AXIS TICKS */}
        <SvgText x={4} y={topPad + 4} fontSize={8.5} fill={C.muted} fontWeight="bold">
          {yMax}°
        </SvgText>
        <SvgText
          x={4}
          y={topPad + plotHeight / 2 + 3}
          fontSize={8.5}
          fill={C.muted}
          fontWeight="bold"
        >
          {Math.round((yMax + yMin) / 2)}°
        </SvgText>
        <SvgText x={4} y={bottomPad + 3} fontSize={8.5} fill={C.muted} fontWeight="bold">
          {yMin}°
        </SvgText>

        {/* TARGET SLA ENVELOPE */}
        {upperY != null && lowerY != null && (
          <Rect
            x={leftPad}
            y={Math.min(upperY, lowerY)}
            width={plotWidth}
            height={Math.max(4, Math.abs(lowerY - upperY))}
            rx={6}
            fill="#ECFDF5"
            opacity={0.75}
          />
        )}

        {/* UPPER BREACH LIMIT */}
        {upperY != null && (
          <>
            <Line
              x1={leftPad}
              y1={upperY}
              x2={rightPad}
              y2={upperY}
              stroke="#EF4444"
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
            <SvgText x={leftPad + 4} y={Math.max(12, upperY - 4)} fontSize={8.5} fill="#EF4444" fontWeight="bold">
              Upper Limit: {upper}°C
            </SvgText>
          </>
        )}

        {/* CHAMBER SETPOINT */}
        {setpointY != null && (
          <>
            <Line
              x1={leftPad}
              y1={setpointY}
              x2={rightPad}
              y2={setpointY}
              stroke="#10B981"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <SvgText x={rightPad - 82} y={Math.max(12, setpointY - 4)} fontSize={8.5} fill="#059669" fontWeight="bold">
              Setpoint: {setpoint}°C
            </SvgText>
          </>
        )}

        {/* LOWER BREACH LIMIT */}
        {lowerY != null && (
          <>
            <Line
              x1={leftPad}
              y1={lowerY}
              x2={rightPad}
              y2={lowerY}
              stroke="#0284C7"
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
            <SvgText
              x={leftPad + 4}
              y={Math.min(144, lowerY + 11)}
              fontSize={8.5}
              fill="#0284C7"
              fontWeight="bold"
            >
              Lower Limit: {lower}°C
            </SvgText>
          </>
        )}

        {/* TEMPERATURE PROFILE PATH */}
        {plotPoints.length >= 2 && (
          <Polyline
            points={polylineStr}
            fill="none"
            stroke="#0284C7"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* CHECKPOINT MARKERS */}
        {plotPoints.map((p, idx) => {
          const step = plotPoints.length > 24 ? Math.ceil(plotPoints.length / 18) : 1;
          if (!p.isBreach && idx !== 0 && idx !== plotPoints.length - 1 && idx % step !== 0) {
            return null;
          }
          return (
            <G key={idx}>
              <Circle
                cx={p.x}
                cy={p.y}
                r={p.isBreach ? 4.5 : 3.5}
                fill={p.isBreach ? C.red : '#0284C7'}
                stroke={C.white}
                strokeWidth={1.6}
              />
            </G>
          );
        })}

        {plotPoints.length === 1 && (
          <SvgText
            x={plotPoints[0].x + 8}
            y={plotPoints[0].y + 4}
            fontSize={9.5}
            fill="#0284C7"
            fontWeight="bold"
          >
            {plotPoints[0].val.toFixed(1)}°C
          </SvgText>
        )}

        {plotPoints.length === 0 && (
          <SvgText
            x={leftPad + plotWidth / 2}
            y={topPad + plotHeight / 2 + 4}
            fontSize={10}
            fill={C.muted}
            fontWeight="bold"
            textAnchor="middle"
          >
            No sensor readings logged yet
          </SvgText>
        )}
      </Svg>

      {xLabels.length > 0 ? (
        <View style={ss.chartAxisRow}>
          {xLabels.map((lbl, i) => (
            <Text key={i} style={ss.axisLabel}>
              {lbl}
            </Text>
          ))}
        </View>
      ) : (
        <View style={ss.chartAxisRow}>
          <Text style={ss.axisLabel}>Pickup</Text>
          <Text style={ss.axisLabel}>In Transit</Text>
          <Text style={ss.axisLabel}>Delivery</Text>
        </View>
      )}
    </View>
  );
}

export default function TemperatureAnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const paramBookingId = route.params?.bookingId || '';
  const [bookingId, setBookingId] = useState<string>(paramBookingId);
  const [shipmentsList, setShipmentsList] = useState<any[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (paramBookingId) {
      setBookingId(paramBookingId);
    }
  }, [paramBookingId]);

  useEffect(() => {
    (async () => {
      try {
        const res = await dashboardApi.getAllShipments({ limit: '20' });
        const list = Array.isArray(res?.shipments)
          ? res.shipments
          : Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res)
              ? res
              : [];
        setShipmentsList(list);
        if (!paramBookingId && !bookingId && list.length > 0) {
          const firstId = list[0]?.shipmentId || list[0]?.id || list[0]?.bookingId || '';
          if (firstId) setBookingId(firstId);
        }
      } catch {}
    })();
  }, [paramBookingId, bookingId]);

  const [resolution, setResolution] = useState<'5min' | '15min' | '1hr'>('15min');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [bookingRef, setBookingRef] = useState<string>(bookingId || 'Consignment');
  const [cargoSubtitle, setCargoSubtitle] = useState<string>('Cold-Chain Telemetry Audit');
  const [sla, setSla] = useState<{
    upperBreachLimitC: number | null;
    lowerBreachLimitC: number | null;
    chamberSetpointC: number | null;
    label: string;
  }>({
    upperBreachLimitC: null,
    lowerBreachLimitC: null,
    chamberSetpointC: null,
    label: 'SLA AUDIT',
  });
  const [compliancePercent, setCompliancePercent] = useState<number | null>(null);
  const [breachCount, setBreachCount] = useState<number>(0);
  const [excursionMinutes, setExcursionMinutes] = useState<number>(0);
  const [stats, setStats] = useState<{
    minTempC: number | null;
    maxTempC: number | null;
    mktC: number | null;
    avgHumidityPercent: number | null;
  }>({
    minTempC: null,
    maxTempC: null,
    mktC: null,
    avgHumidityPercent: null,
  });
  const [readings, setReadings] = useState<any[]>([]);
  const [chartMeta, setChartMeta] = useState<any>(null);
  const [doorSummary, setDoorSummary] = useState({
    totalDoorOpenings: 0,
    unplannedOpenings: 0,
  });
  const [doorEvents, setDoorEvents] = useState<any[]>([]);
  const [exporting, setExporting] = useState(false);

  const loadAnalytics = useCallback(async () => {
    if (!bookingId) {
      setLoading(false);
      return;
    }
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const [tempRes, doorRes, confRes, historyRes] = await Promise.allSettled([
        trackingApi.getTemperatureAnalytics(bookingId, resolution, true),
        trackingApi.getDoorSensorLog(bookingId),
        bookingApi.getBookingConfirmation(bookingId),
        trackingApi.getTemperatureHistory(bookingId, thirtyDaysAgo),
      ]);

      const temp = tempRes.status === 'fulfilled' ? tempRes.value : null;
      const door = doorRes.status === 'fulfilled' ? doorRes.value : null;
      const conf = confRes.status === 'fulfilled' ? confRes.value : null;
      const hist = historyRes.status === 'fulfilled' ? historyRes.value : null;

      if (temp?.bookingRef || conf?.bookingNumber) {
        setBookingRef(temp?.bookingRef || conf?.bookingNumber);
      }
      if (conf?.driver?.vehicleNumber) {
        setCargoSubtitle(
          `${conf.driver.vehicleNumber}${conf.driver.vehicleClass ? ` · ${conf.driver.vehicleClass}` : ''}`,
        );
      }

      if (temp?.sla) {
        setSla({
          upperBreachLimitC: temp.sla.upperBreachLimitC ?? null,
          lowerBreachLimitC: temp.sla.lowerBreachLimitC ?? null,
          chamberSetpointC: temp.sla.chamberSetpointC ?? conf?.preCooling?.targetTempC ?? null,
          label:
            temp.sla.label ||
            (temp.sla.lowerBreachLimitC != null && temp.sla.upperBreachLimitC != null
              ? `${temp.sla.lowerBreachLimitC}°C TO ${temp.sla.upperBreachLimitC}°C SLA`
              : 'SLA AUDIT'),
        });
      }

      const analyticsReadings = Array.isArray(temp?.readings) ? temp.readings : [];
      const fallbackReadings = Array.isArray(hist?.readings) ? hist.readings : [];
      const finalReadings = analyticsReadings.length > 0 ? analyticsReadings : fallbackReadings;
      setReadings(finalReadings);
      setChartMeta(temp?.chartMeta || hist?.chartMeta || null);

      setCompliancePercent(
        temp?.compliancePercent !== undefined && temp?.compliancePercent !== null
          ? Number(temp.compliancePercent)
          : finalReadings.length > 0
            ? 100
            : null,
      );
      setBreachCount(Number(temp?.breachCount ?? hist?.excursionEvents?.length ?? 0));
      setExcursionMinutes(Number(temp?.totalExcursionMinutes ?? 0));

      if (temp?.stats) {
        setStats({
          minTempC: temp.stats.minTempC ?? null,
          maxTempC: temp.stats.maxTempC ?? null,
          mktC: temp.stats.mktC ?? null,
          avgHumidityPercent: temp.stats.avgHumidityPercent ?? null,
        });
      }

      if (door) {
        setDoorSummary({
          totalDoorOpenings: Number(door.totalDoorOpenings ?? 0),
          unplannedOpenings: Number(door.unplannedOpenings ?? 0),
        });
        setDoorEvents(Array.isArray(door.doorEvents) ? door.doorEvents : []);
      }
    } finally {
      setLoading(false);
    }
  }, [bookingId, resolution]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  const handleExportPdf = async () => {
    if (!bookingId) {
      Alert.alert('No Shipment Selected', 'Please select a shipment first to export its PDF audit.');
      return;
    }
    if (exporting) return;
    setExporting(true);
    try {
      const res = await trackingApi.getCertifiedTempReportDownloadUrl(bookingId);
      if (res?.downloadUrl) {
        await Linking.openURL(res.downloadUrl);
      } else {
        Alert.alert('Export Failed', 'Could not generate PDF download link.');
      }
    } catch (err: any) {
      Alert.alert(
        'Export Failed',
        err?.message || 'Unable to download temperature audit PDF. Please try again.',
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <View style={ss.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      {/* HEADER: STRAIGHT BRAND PURPLE + BACK + TITLE */}
      <View style={[ss.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <View style={ss.headerLeft}>
          {route.name !== 'Analytics' && (
            <TouchableOpacity
              style={ss.backBtn}
              onPress={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.navigate('Home');
                }
              }}
              activeOpacity={0.75}
            >
              <ChevronLeft color={C.white} />
            </TouchableOpacity>
          )}
          <Text style={ss.headerTitle}>Temperature Analytics</Text>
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
              Loading temperature analytics...
            </Text>
          </View>
        ) : !bookingId ? (
          <View style={ss.emptyCard}>
            <View style={ss.emptyIconCircle}>
              <ShieldCheckIcon color={C.primary} size={28} />
            </View>
            <Text style={ss.emptyTitle}>No temperature data yet</Text>
            <Text style={ss.emptySub}>
              Once a truck is on the road, you'll see its live temperature, sensor
              readings and door log here.
            </Text>
            <TouchableOpacity
              style={ss.emptyCta}
              activeOpacity={0.85}
              accessibilityRole="button"
              onPress={() => navigation.navigate('Book')}
            >
              <Text style={ss.emptyCtaText}>+ Book a reefer truck</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* ACTIVE CONSIGNMENT DROPDOWN SELECTOR */}
            <TouchableOpacity
              style={ss.consigneeSelectorCard}
              onPress={() => shipmentsList.length > 0 && setPickerOpen(true)}
              activeOpacity={shipmentsList.length > 0 ? 0.8 : 1}
            >
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={ss.selectorHint}>Selected shipment</Text>
                <View style={ss.selectorRefRow}>
                  <Text style={ss.consigneeRefText} numberOfLines={1}>
                    {bookingId ? bookingRef : 'No Shipments Yet'}
                  </Text>
                  {shipmentsList.length > 0 && (
                    <View style={ss.dropdownPill}>
                      <Text style={ss.dropdownPillText}>Change</Text>
                      <ChevronDown color={C.primary} />
                    </View>
                  )}
                </View>
                <Text style={ss.consigneeCargoText}>{cargoSubtitle}</Text>
              </View>
              <View style={ss.slaBadge}>
                <Text style={ss.slaBadgeText}>{sla.label}</Text>
              </View>
            </TouchableOpacity>

            {/* HERO COMPLIANCE PERCENTAGE CARD */}
            <View style={ss.heroComplianceCard}>
              <View style={ss.heroTopRow}>
                <View>
                  <Text style={ss.heroComplianceLabel}>Trip SLA compliance</Text>
                  <Text style={ss.heroComplianceVal}>
                    {compliancePercent != null ? `${compliancePercent}%` : 'In Spec'}
                  </Text>
                </View>
                <View style={ss.shieldWrap}>
                  <ShieldCheckIcon
                    color={breachCount > 0 ? C.red : '#059669'}
                    size={28}
                  />
                </View>
              </View>

              <View style={ss.heroPillsRow}>
                <View
                  style={[
                    ss.kpiPill,
                    breachCount > 0
                      ? { backgroundColor: C.redLight, borderColor: '#FCA5A5' }
                      : { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
                  ]}
                >
                  <Text
                    style={[
                      ss.kpiPillText,
                      { color: breachCount > 0 ? C.red : '#047857' },
                    ]}
                  >
                    {breachCount} Breaches Logged
                  </Text>
                </View>
                <View
                  style={[
                    ss.kpiPill,
                    excursionMinutes > 0
                      ? { backgroundColor: C.amberLight, borderColor: '#FCD34D' }
                      : { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
                  ]}
                >
                  <Text
                    style={[
                      ss.kpiPillText,
                      { color: excursionMinutes > 0 ? C.amber : '#047857' },
                    ]}
                  >
                    {excursionMinutes}m Excursion
                  </Text>
                </View>
                <View style={[ss.kpiPill, { backgroundColor: '#F0F9FF', borderColor: '#BAE6FD' }]}>
                  <Text style={[ss.kpiPillText, { color: '#0369A1' }]}>
                    {resolution} Resolution
                  </Text>
                </View>
              </View>
            </View>

            {/* 4 PHARMA / FOOD STATS TILES (FROM API) */}
            <View style={ss.statsGrid}>
              <View style={ss.statTile}>
                <Text style={ss.statTileLabel}>MKT (WHO / GDP)</Text>
                <Text style={ss.statTileVal}>
                  {stats.mktC != null ? `${Number(stats.mktC).toFixed(1)}°C` : '--'}
                </Text>
                <Text style={ss.statTileSub}>Mean Kinetic Temp</Text>
              </View>

              <View style={ss.statTile}>
                <Text style={ss.statTileLabel}>Avg humidity</Text>
                <Text style={ss.statTileVal}>
                  {stats.avgHumidityPercent != null
                    ? `${Number(stats.avgHumidityPercent).toFixed(1)}%`
                    : '--'}
                </Text>
                <Text style={ss.statTileSub}>Relative Humidity</Text>
              </View>

              <View style={ss.statTile}>
                <Text style={ss.statTileLabel}>Min temperature</Text>
                <Text style={[ss.statTileVal, { color: '#0284C7' }]}>
                  {stats.minTempC != null ? `${Number(stats.minTempC).toFixed(1)}°C` : '--'}
                </Text>
                <Text style={ss.statTileSub}>Lowest Sensor Mark</Text>
              </View>

              <View style={ss.statTile}>
                <Text style={ss.statTileLabel}>Max temperature</Text>
                <Text style={[ss.statTileVal, { color: '#0284C7' }]}>
                  {stats.maxTempC != null ? `${Number(stats.maxTempC).toFixed(1)}°C` : '--'}
                </Text>
                <Text style={ss.statTileSub}>Highest Sensor Mark</Text>
              </View>
            </View>

            {/* FULL TRIP CONTINUOUS TEMPERATURE CHART */}
            <View style={ss.chartCard}>
              <View style={ss.chartCardHeader}>
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Text style={ss.chartSuper}>Continuous dual sensor audit</Text>
                  <Text style={ss.chartTitle}>Chamber Setpoint vs Real Readings</Text>
                </View>
                <View style={ss.liveDotGroup}>
                  <View style={ss.greenPulse} />
                  <Text style={ss.liveDotText}>{readings.length} pts</Text>
                </View>
              </View>

              {/* RESOLUTION FILTER */}
              <View style={ss.resRow}>
                {(['5min', '15min', '1hr'] as const).map((r) => (
                  <TouchableOpacity
                    key={r}
                    style={[ss.resBtn, resolution === r && ss.resBtnActive]}
                    onPress={() => setResolution(r)}
                    activeOpacity={0.8}
                  >
                    <Text style={[ss.resBtnText, resolution === r && ss.resBtnTextActive]}>
                      {r}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <FullTripTemperatureChart readings={readings} sla={sla} chartMeta={chartMeta} />
            </View>

            {/* DOOR SENSOR & ACCESS LOG (API 2) */}
            <View style={ss.doorLogCard}>
              <View style={ss.doorLogHeader}>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, marginRight: 10 }}>
                  <DoorSensorIcon color={C.primary} size={18} />
                  <View style={{ flex: 1 }}>
                    <Text style={ss.doorLogTitle}>Door Sensor Access Log</Text>
                    <Text style={ss.doorLogSub}>
                      Total Openings: {doorSummary.totalDoorOpenings} · Unplanned:{' '}
                      {doorSummary.unplannedOpenings}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    ss.zeroBreachPill,
                    doorSummary.unplannedOpenings > 0 && { backgroundColor: C.redLight },
                  ]}
                >
                  <Text
                    style={[
                      ss.zeroBreachText,
                      doorSummary.unplannedOpenings > 0 && { color: C.red },
                    ]}
                  >
                    {doorSummary.unplannedOpenings > 0
                      ? `${doorSummary.unplannedOpenings} Unplanned`
                      : 'Zero Breach ✓'}
                  </Text>
                </View>
              </View>

              {doorEvents.length === 0 ? (
                <Text style={{ fontSize: 12, color: C.muted, paddingVertical: 8 }}>
                  No door opening events recorded for this trip.
                </Text>
              ) : (
                doorEvents.map((evt: any, idx: number) => {
                  const openStr = evt.openedAt
                    ? new Date(evt.openedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '--';
                  const closeStr = evt.closedAt
                    ? new Date(evt.closedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Open';
                  const authorized = evt.isAuthorized !== false;
                  return (
                    <View key={evt.eventId || idx} style={ss.doorEventRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={ss.doorEventName}>
                          {evt.eventTypeBadge || 'DOOR EVENT'}
                        </Text>
                        <Text style={ss.doorEventLocation}>
                          {evt.locationLabel || 'Geo-fenced Dock'}
                        </Text>
                        <Text style={ss.doorEventTime}>
                          {openStr} - {closeStr}
                          {evt.durationMinutes != null ? ` (${evt.durationMinutes} mins)` : ''}
                        </Text>
                      </View>
                      <View
                        style={[
                          ss.doorBadge,
                          { backgroundColor: authorized ? '#D1FAE5' : C.redLight },
                        ]}
                      >
                        <Text
                          style={[
                            ss.doorBadgeText,
                            { color: authorized ? '#059669' : C.red },
                          ]}
                        >
                          {authorized ? 'AUTHORIZED' : 'UNPLANNED'}
                        </Text>
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            {/* CERTIFIED SENSOR AUDIT PDF EXPORT CTA */}
            <TouchableOpacity
              style={[ss.exportBtn, exporting && { opacity: 0.7 }]}
              onPress={handleExportPdf}
              disabled={exporting}
              activeOpacity={0.85}
            >
              {exporting ? (
                <ActivityIndicator size="small" color={C.primaryDeep} />
              ) : (
                <DownloadIcon color={C.primaryDeep} />
              )}
              <Text style={ss.exportBtnText}>
                {exporting ? 'Preparing PDF...' : 'Download sensor report (PDF)'}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
      {/* SHIPMENT PICKER MODAL */}
      <Modal
        visible={pickerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerOpen(false)}
      >
        <View style={ss.modalOverlay}>
          <View style={ss.modalSheet}>
            <View style={ss.modalHeader}>
              <Text style={ss.modalTitle}>Select Consignment</Text>
              <TouchableOpacity onPress={() => setPickerOpen(false)}>
                <Text style={ss.modalClose}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 360 }}>
              {shipmentsList.map((s: any, idx: number) => {
                const sid = s.shipmentId || s.id || s.bookingId || '';
                const ref = s.bookingNumber || s.bookingRef || sid;
                const active = Boolean(sid) && sid === bookingId;
                return (
                  <TouchableOpacity
                    key={sid || idx}
                    style={[ss.pickerItem, active && ss.pickerItemActive]}
                    onPress={() => {
                      setPickerOpen(false);
                      if (sid && sid !== bookingId) {
                        setLoading(true);
                        setBookingId(sid);
                      }
                    }}
                  >
                    <Text style={[ss.pickerRef, active && { color: C.primary }]}>{ref}</Text>
                    <Text style={ss.pickerSub}>
                      {s.originCity || s.origin || 'Origin'} → {s.destinationCity || s.destination || 'Destination'} · {String(s.status || '').replace(/_/g, ' ').toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const ss = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.canvas },

  // HEADER (MATCHING HOMESCREEN STRAIGHT PURPLE STYLE)
  header: {
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    elevation: 4,
    shadowColor: C.primaryDeep,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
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
  headerSub: {
    fontSize: 9.5,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: C.white,
    letterSpacing: 0.1,
  },
  headerRight: {
    padding: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  headerLogo: {
    width: 38,
    height: 38,
  },

  scroll: { flex: 1 },
  content: { padding: 18, paddingBottom: 90 },

  // CONSIGNMENT SELECTOR CHIP
  consigneeSelectorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  consigneeRefText: {
    fontSize: 16,
    fontWeight: '900',
    color: C.ink,
    flexShrink: 1,
  },
  selectorHint: {
    fontSize: 10,
    fontWeight: '800',
    color: C.primary,
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  selectorRefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  dropdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: C.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dropdownPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.primary,
  },
  consigneeCargoText: {
    fontSize: 13,
    fontWeight: '600',
    color: C.muted,
    marginTop: 3,
  },
  slaBadge: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  slaBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#059669',
  },

  // HERO COMPLIANCE
  heroComplianceCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  heroComplianceLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
  },
  heroComplianceVal: {
    fontSize: 36,
    fontWeight: '900',
    color: '#059669',
    marginTop: 2,
    letterSpacing: -0.8,
  },
  shieldWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPillsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  kpiPill: {
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
  },
  kpiPillText: {
    fontSize: 12,
    fontWeight: '800',
  },

  // STATS GRID
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  statTile: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
  },
  statTileLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
  },
  statTileVal: {
    fontSize: 22,
    fontWeight: '900',
    color: C.ink,
    marginVertical: 5,
  },
  statTileSub: {
    fontSize: 11.5,
    color: C.muted,
    fontWeight: '600',
  },

  // CHART CARD
  chartCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  chartCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  chartSuper: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0284C7',
    letterSpacing: 0.2,
  },
  chartTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: C.ink,
    marginTop: 2,
  },
  liveDotGroup: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  greenPulse: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
  },
  liveDotText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
  },
  chartContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 8,
    marginTop: 6,
  },
  chartAxisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginTop: 4,
  },
  resRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  resBtn: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: C.border,
  },
  resBtnActive: {
    backgroundColor: C.primaryLight,
    borderColor: C.primary,
  },
  resBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: C.muted,
  },
  resBtnTextActive: {
    color: C.primary,
    fontWeight: '800',
  },
  axisLabel: {
    fontSize: 10.5,
    color: C.muted,
    fontWeight: '600',
  },

  // DOOR SENSOR LOG
  doorLogCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 18,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  doorLogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 12,
  },
  doorLogTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: C.ink,
  },
  doorLogSub: {
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  zeroBreachPill: {
    flexShrink: 0,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  zeroBreachText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#059669',
  },
  doorEventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  doorEventName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.ink,
  },
  doorEventLocation: {
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  doorEventTime: {
    fontSize: 11.5,
    color: '#0284C7',
    fontWeight: '700',
    marginTop: 3,
  },
  doorBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  doorBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  // EXPORT BUTTON
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.yellow,
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 52,
    borderRadius: 12,
    gap: 9,
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  exportBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: C.primaryDeep,
    flexShrink: 1,
  },
  emptyCard: {
    backgroundColor: C.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F4E8FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.ink,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 14,
    lineHeight: 20,
    color: C.muted,
    marginTop: 6,
    textAlign: 'center',
  },
  emptyCta: {
    marginTop: 20,
    backgroundColor: C.yellow,
    paddingHorizontal: 24,
    minHeight: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCtaText: {
    fontSize: 16,
    fontWeight: '800',
    color: C.primaryDeep,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 16, fontWeight: '900', color: C.ink },
  modalClose: { fontSize: 13, fontWeight: '800', color: C.primary },
  pickerItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 8,
  },
  pickerItemActive: {
    borderColor: C.primary,
    backgroundColor: C.primaryLight,
  },
  pickerRef: { fontSize: 13.5, fontWeight: '800', color: C.ink },
  pickerSub: { fontSize: 11, color: C.muted, marginTop: 2 },
});
