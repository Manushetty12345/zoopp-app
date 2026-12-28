/**
 * features/shipments/screens/TrackLiveScreen.tsx
 * Screen 14: Live Telematics & Dual-Layer IoT Watchdog
 * High-End Visual Map Route, Historical Temperature Graph, Emergency Controls, Consignee Link
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  Modal,
  Alert,
  RefreshControl,
  Dimensions,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Linking,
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
import OsmMapView, { MapStop } from '../../../shared/components/OsmMapView';
import { trackingApi } from '../api/tracking.api';
import { bookingApi } from '../../booking/api/booking.api';
import { api } from '../../../shared/services/apiClient';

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
  navyDark: '#0B1528',
};

const zoopLogo = require('../../../assets/images/zoopp.png');

// --- VECTOR ICONS ---
function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function RefreshIcon({ color = C.white, size = 17 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M23 4v6h-6M1 20v-6h6" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ShareLinkIcon({ color = C.white, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={18} cy={5} r={3} stroke={color} strokeWidth={2} />
      <Circle cx={6} cy={12} r={3} stroke={color} strokeWidth={2} />
      <Circle cx={18} cy={19} r={3} stroke={color} strokeWidth={2} />
      <Path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function PhoneIcon({ color = C.white, size = 14 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ChatIcon({ color = C.primary, size = 14 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ShieldCheckIcon({ color = C.green, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M9 12l2 2 4-4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function AlertOctagonIcon({ color = C.red, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86L7.86 2z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M12 8v4M12 16h.01" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

// --- DYNAMIC HISTORICAL TEMPERATURE LINE GRAPH (PURE SVG) ---
function HistoricalTempGraph({
  tempData,
  currentTemp,
  targetTempC,
}: {
  tempData: any;
  currentTemp: number | null;
  targetTempC: number | null;
}) {
  const readings: { timestamp: string; tempC: number }[] = Array.isArray(tempData?.readings)
    ? tempData.readings
    : [];
  const slaMinRaw = tempData?.sla?.minC ?? (targetTempC != null ? targetTempC - 2 : null);
  const slaMaxRaw = tempData?.sla?.maxC ?? (targetTempC != null ? targetTempC + 2 : null);

  if (slaMinRaw == null || slaMaxRaw == null) {
    return (
      <View style={[ss.graphWrapper, { paddingVertical: 28, alignItems: 'center' }]}>
        <Text style={ss.graphTimeText}>Loading live temperature SLA & sensor log...</Text>
      </View>
    );
  }

  const slaMin = Number(slaMinRaw);
  const slaMax = Number(slaMaxRaw);

  const yMin: number =
    tempData?.chartMeta?.yAxisMinC != null ? Number(tempData.chartMeta.yAxisMinC) : Math.floor(slaMin - 2);
  const yMax: number =
    tempData?.chartMeta?.yAxisMaxC != null ? Number(tempData.chartMeta.yAxisMaxC) : Math.ceil(slaMax + 2);
  const span = Math.max(1, yMax - yMin);

  const toY = (t: number) => {
    const ratio = (yMax - t) / span;
    return Math.max(16, Math.min(96, 16 + ratio * 80));
  };

  const safeTopY = toY(slaMax);
  const safeBottomY = toY(slaMin);
  const safeHeight = Math.max(8, safeBottomY - safeTopY);

  const plotPoints = readings.map((r, idx) => {
    const x =
      readings.length === 1 ? 170 : 20 + (idx / Math.max(1, readings.length - 1)) * 290;
    const y = toY(Number(r.tempC));
    return { x, y, val: Number(r.tempC), ts: r.timestamp };
  });

  const polylineStr = plotPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const lastPt = plotPoints.length > 0 ? plotPoints[plotPoints.length - 1] : null;
  const xLabels: string[] = Array.isArray(tempData?.chartMeta?.xAxisLabels)
    ? tempData.chartMeta.xAxisLabels
    : [];

  return (
    <View style={ss.graphWrapper}>
      <Svg width="100%" height={116} viewBox="0 0 340 116">
        {/* DYNAMIC SLA SAFE ENVELOPE */}
        <Rect
          x={10}
          y={safeTopY}
          width={320}
          height={safeHeight}
          rx={6}
          fill="#ECFDF5"
          opacity={0.85}
        />

        {/* UPPER SLA / BREACH CEILING */}
        <Line x1={10} y1={safeTopY} x2={330} y2={safeTopY} stroke="#F87171" strokeWidth={1} strokeDasharray="4 4" />
        <SvgText x={14} y={Math.max(11, safeTopY - 4)} fontSize={8.5} fill="#EF4444" fontWeight="bold">
          Max SLA: {slaMax}°C
        </SvgText>

        {/* LOWER SLA LINE */}
        <Line x1={10} y1={safeBottomY} x2={330} y2={safeBottomY} stroke="#10B981" strokeWidth={1} strokeDasharray="3 3" />
        <SvgText x={225} y={Math.min(112, safeBottomY + 10)} fontSize={8.5} fill="#059669" fontWeight="bold">
          Min SLA: {slaMin}°C
        </SvgText>

        {/* LINE PLOT WHEN READINGS EXIST */}
        {plotPoints.length >= 2 && (
          <Polyline
            points={polylineStr}
            fill="none"
            stroke="#0284C7"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* POINT DOTS */}
        {plotPoints.map((p, idx) => {
          const isExcursion = p.val < slaMin || p.val > slaMax;
          return (
            <Circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r={4.2}
              fill={isExcursion ? '#DC2626' : '#0284C7'}
              stroke={C.white}
              strokeWidth={1.8}
            />
          );
        })}

        {/* CURRENT LIVE POINT HIGHLIGHT */}
        {lastPt && (
          <Circle
            cx={lastPt.x}
            cy={lastPt.y}
            r={8}
            stroke={lastPt.val < slaMin || lastPt.val > slaMax ? '#DC2626' : '#0284C7'}
            strokeWidth={1.5}
            fill="none"
            opacity={0.6}
          />
        )}
      </Svg>

      {readings.length === 0 ? (
        <View style={ss.graphTimeRow}>
          <Text style={ss.graphTimeText}>Awaiting live IoT sensor readings...</Text>
          <Text style={[ss.graphTimeText, { color: C.blue, fontWeight: '800' }]}>
            {currentTemp != null ? `Now (${currentTemp.toFixed(1)}°C)` : 'Pending IoT'}
          </Text>
        </View>
      ) : (
        <View style={ss.graphTimeRow}>
          {xLabels.slice(0, 2).map((lbl, i) => (
            <Text key={i} style={ss.graphTimeText}>
              {lbl}
            </Text>
          ))}
          <Text style={[ss.graphTimeText, { color: C.blue, fontWeight: '800' }]}>
            {lastPt ? `Now (${lastPt.val.toFixed(1)}°C)` : xLabels[xLabels.length - 1] || ''}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function TrackLiveScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const bookingId = route.params?.bookingId || '';

  // MODAL FOR EMERGENCY / EXCURSION DECISION
  const [activeDecision, setActiveDecision] = useState<string | null>(null);
  const [liveTrip, setLiveTrip] = useState<any>(null);
  const [routeData, setRouteData] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [confirmData, setConfirmData] = useState<any>(null);
  const [tempHistory, setTempHistory] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [fullMapVisible, setFullMapVisible] = useState(false);

  // In-App Call & Chat State (matching BookingConfirmedScreen)
  const [callModalVisible, setCallModalVisible] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [canSendChat, setCanSendChat] = useState(true);
  const chatScrollRef = useRef<ScrollView>(null);

  const fetchAllTrackingData = useCallback(async () => {
    const [snapRes, routeRes, mileRes, confRes, tempRes] = await Promise.allSettled([
      trackingApi.getLiveSnapshot(bookingId),
      trackingApi.getPlannedRoute(bookingId),
      trackingApi.getMilestones(bookingId),
      bookingApi.getBookingConfirmation(bookingId),
      trackingApi.getTemperatureHistory(bookingId),
    ]);
    if (snapRes.status === 'fulfilled' && snapRes.value) setLiveTrip(snapRes.value);
    if (routeRes.status === 'fulfilled' && routeRes.value) setRouteData(routeRes.value);
    if (mileRes.status === 'fulfilled' && Array.isArray(mileRes.value?.milestones)) {
      setMilestones(mileRes.value.milestones);
    }
    if (confRes.status === 'fulfilled' && confRes.value) setConfirmData(confRes.value);
    if (tempRes.status === 'fulfilled' && tempRes.value) setTempHistory(tempRes.value);
  }, [bookingId]);

  useEffect(() => {
    fetchAllTrackingData();
    const timer = setInterval(fetchAllTrackingData, 10000);
    return () => clearInterval(timer);
  }, [fetchAllTrackingData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAllTrackingData();
    setRefreshing(false);
  }, [fetchAllTrackingData]);

  const hasRouteCoords =
    routeData?.origin?.lat != null &&
    routeData?.origin?.lng != null &&
    routeData?.destination?.lat != null &&
    routeData?.destination?.lng != null;
  const mapOrigin = {
    lat: Number(routeData?.origin?.lat ?? 0),
    lng: Number(routeData?.origin?.lng ?? 0),
    title: routeData?.origin?.label || 'Origin',
  };
  const mapDest = {
    lat: Number(routeData?.destination?.lat ?? 0),
    lng: Number(routeData?.destination?.lng ?? 0),
    title: routeData?.destination?.label || 'Destination',
  };
  const mapStops: MapStop[] = Array.isArray(routeData?.stops)
    ? routeData.stops
        .filter((s: any) => s?.lat != null && s?.lng != null)
        .map((s: any, idx: number) => ({
          id: String(idx + 1),
          code: `A${idx + 1}`,
          title: s.stopLabel || s.address || `Stop ${idx + 1}`,
          lat: Number(s.lat),
          lng: Number(s.lng),
          type: 'stop' as const,
        }))
    : [];
  const routeCoords: [number, number][] | undefined =
    Array.isArray(routeData?.waypoints) && routeData.waypoints.length >= 2
      ? routeData.waypoints
          .filter((w: any) => w?.lat != null && w?.lng != null)
          .map((w: any) => [Number(w.lat), Number(w.lng)])
      : undefined;

  const liveChamberTemp =
    liveTrip?.iot?.primaryGeoTracker?.chamberTempC ??
    confirmData?.preCooling?.currentTempC ??
    null;
  const formattedTemp =
    liveChamberTemp != null && Number.isFinite(Number(liveChamberTemp))
      ? `${Number(liveChamberTemp) > 0 ? '+' : ''}${Number(liveChamberTemp).toFixed(1)}°C`
      : 'Pending IoT';
  const liveSpeed =
    liveTrip?.truck?.speedKmh != null
      ? `${Math.round(Number(liveTrip.truck.speedKmh))} km/h`
      : '-- km/h';
  const syncLabel =
    liveTrip?.lastUpdatedSecondsAgo != null
      ? `${liveTrip.lastUpdatedSecondsAgo}s ago · Live`
      : 'Standby · Waiting IoT';
  const rawSeal = liveTrip?.iot?.digitalSeal;
  const sealNumber =
    typeof rawSeal === 'string'
      ? rawSeal
      : rawSeal?.sealId
        ? `${rawSeal.sealId}${rawSeal.status ? ` (${rawSeal.status})` : ''}`
        : 'Pending Seal';
  const driverName = confirmData?.driver?.name || 'Assigned Driver';
  const driverInitials = driverName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleDecision = async (action: string, title: string, desc: string) => {
    setActiveDecision(title);
    try {
      const res: any = await trackingApi.triggerExcursionAction(bookingId, action, desc);
      const caseInfo = res?.caseRef ? `\n\nCase Reference: ${res.caseRef}` : '';
      const msg = `${res?.message || desc}${caseInfo}`;
      if (action === 'call_24x7_noc') {
        Alert.alert(title, msg, [
          { text: 'Close', style: 'cancel', onPress: () => setActiveDecision(null) },
          {
            text: 'Dial 24/7 NOC',
            onPress: () => {
              setActiveDecision(null);
              Linking.openURL('tel:+9118002663768').catch(() => {});
            },
          },
        ]);
      } else {
        Alert.alert(title, msg, [{ text: 'OK', onPress: () => setActiveDecision(null) }]);
      }
    } catch (e: any) {
      Alert.alert(
        'Action Failed',
        e?.message || 'Could not submit intervention request. Please try again.',
        [{ text: 'OK', onPress: () => setActiveDecision(null) }],
      );
    }
  };

  useEffect(() => {
    let t: any;
    if (callModalVisible) {
      t = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    } else {
      setCallSeconds(0);
    }
    return () => clearInterval(t);
  }, [callModalVisible]);

  const formatCallTime = (secs: number) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleInitiateCall = async () => {
    setCallModalVisible(true);
    try {
      await trackingApi.generateAgoraToken(bookingId);
    } catch {}
  };

  const loadChatMessages = useCallback(async () => {
    if (!bookingId) return;
    try {
      const res: any = await trackingApi.getChatMessages(bookingId);
      if (typeof res?.canSend === 'boolean') setCanSendChat(res.canSend);
      if (Array.isArray(res?.messages)) {
        setMessages(
          res.messages.map((m: any) => ({
            id: m.messageId || String(Math.random()),
            sender: m.sender === 'customer' || m.sender === 'me' ? 'me' : 'driver',
            text: m.text,
            status: 'delivered',
            time: m.sentAt
              ? new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : 'Just now',
          })),
        );
      }
    } catch {}
  }, [bookingId]);

  useEffect(() => {
    if (!chatModalVisible || !bookingId) return;
    loadChatMessages();
    const poll = setInterval(loadChatMessages, 3500);
    return () => clearInterval(poll);
  }, [chatModalVisible, bookingId, loadChatMessages]);

  const handleOpenChat = async () => {
    setChatModalVisible(true);
    await loadChatMessages();
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !canSendChat) return;
    const textToSend = inputText.trim();
    const clientMessageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setMessages((prev) => [
      ...prev,
      {
        id: clientMessageId,
        sender: 'me',
        text: textToSend,
        status: 'sending',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setInputText('');
    try {
      await api.post<any>(`/trips/${bookingId}/chat/send`, {
        text: textToSend,
        clientMessageId,
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === clientMessageId ? { ...m, status: 'delivered' } : m)),
      );
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m.id === clientMessageId ? { ...m, status: 'failed' } : m)),
      );
    }
  };

  return (
    <View style={ss.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      {/* HEADER: BACK + TITLE + ZOOPP LOGO */}
      <View style={[ss.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <View style={ss.headerLeft}>
          <TouchableOpacity
            style={ss.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
          >
            <ChevronLeft color={C.white} />
          </TouchableOpacity>
          <Text style={ss.headerTitle}>Track Live Location</Text>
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
        {/* BIG PORTER-STYLE LIVE MAP CARD */}
        <View style={ss.mapCard}>
          {hasRouteCoords ? (
            <OsmMapView
              truckLat={liveTrip?.truck?.lat ?? mapOrigin.lat}
              truckLng={liveTrip?.truck?.lng ?? mapOrigin.lng}
              truckHeadingDeg={liveTrip?.truck?.headingDeg ?? 0}
              truckLabel={confirmData?.driver?.vehicleNumber || liveTrip?.bookingRef || 'Reefer'}
              temperature={liveChamberTemp != null ? Number(liveChamberTemp) : null}
              origin={mapOrigin}
              destination={mapDest}
              stops={mapStops}
              routeCoordinates={routeCoords}
              height={380}
            />
          ) : (
            <View
              style={{
                height: 380,
                borderRadius: 16,
                backgroundColor: '#F1F5F9',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ActivityIndicator size="large" color={C.primary} />
              <Text style={{ fontSize: 12, color: C.muted, marginTop: 8, fontWeight: '600' }}>
                Loading live route map...
              </Text>
            </View>
          )}
          <TouchableOpacity
            style={ss.expandMapBtn}
            onPress={() => setFullMapVisible(true)}
            activeOpacity={0.85}
          >
            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
              <Path
                d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"
                stroke={C.white}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={ss.expandMapBtnText}>Full Screen</Text>
          </TouchableOpacity>
          <View style={ss.mapMilestonePill}>
            <View style={ss.pulseYellow} />
            <Text style={ss.mapMilestoneText} numberOfLines={1}>
              {liveTrip?.truck?.distanceRemainingKm != null
                ? `${Math.round(Number(liveTrip.truck.distanceRemainingKm))} km remaining`
                : routeData?.totalDistanceKm != null
                  ? `${Math.round(Number(routeData.totalDistanceKm))} km route`
                  : 'Live Route'}{' '}
              {mapStops.length > 0 ? `· ${mapStops.length} mid-stop${mapStops.length > 1 ? 's' : ''} ` : ''}
              ·{' '}
              <Text style={{ fontWeight: '800' }}>
                {liveTrip?.truck?.etaLabel ||
                  (liveTrip?.tripStatus
                    ? String(liveTrip.tripStatus).replace(/_/g, ' ').toUpperCase()
                    : 'TRACKING ACTIVE')}
              </Text>
            </Text>
          </View>
        </View>

        {/* DUAL-LAYER IOT TELEMATICS WATCHDOG PANEL (LIGHT PREMIUM LAB INSTRUMENT DESIGN) */}
        <View style={ss.watchdogCard}>
          <View style={ss.watchdogHeader}>
            <View>
              <View style={ss.watchdogTitleRow}>
                <View style={ss.watchdogDot} />
                <Text style={ss.watchdogTitle}>Dual-layer IoT watchdog</Text>
              </View>
              <Text style={ss.watchdogSub}>GeoTracker BLE Hardware + Driver GPS Sync</Text>
            </View>
            <View style={ss.liveSyncPill}>
              <View style={ss.pulseGreen} />
              <Text style={ss.liveSyncText}>{syncLabel}</Text>
            </View>
          </View>

          <View style={ss.watchdogGrid}>
            <View style={ss.watchdogTilePrimary}>
              <Text style={ss.watchdogTileLabelPrimary}>Primary geotracker BLE</Text>
              <Text style={ss.watchdogValPrimary}>{formattedTemp}</Text>
              <View style={ss.watchdogPillRow}>
                <Text style={ss.watchdogPillPrimary}>
                  {liveTrip?.iot?.primaryGeoTracker?.status === 'active' ? 'Sensor Live' : 'Standby'}
                </Text>
              </View>
            </View>

            <View style={ss.watchdogTileSecondary}>
              <Text style={ss.watchdogTileLabelSecondary}>Driver mobile GPS</Text>
              <Text style={ss.watchdogValSecondary}>{liveSpeed}</Text>
              <View style={ss.watchdogPillRow}>
                <Text style={ss.watchdogPillSecondary}>
                  {liveTrip?.iot?.driverMobileGps?.syncStatus === 'synced' ? 'Synced' : 'Waiting GPS'}
                </Text>
              </View>
            </View>
          </View>

          <View style={ss.watchdogFooter}>
            <View style={ss.watchdogCheck}>
              <ShieldCheckIcon color="#059669" size={15} />
              <Text style={ss.watchdogCheckText}>
                Mismatch:{' '}
                <Text
                  style={{
                    fontWeight: '800',
                    color:
                      liveTrip?.iot?.mismatchWatchdog === 'mismatch_detected' ? '#DC2626' : '#059669',
                  }}
                >
                  {liveTrip?.iot?.mismatchWatchdog === 'mismatch_detected' ? 'Alert' : 'Normal'}
                </Text>
              </Text>
            </View>
            <View style={ss.watchdogCheck}>
              <ShieldCheckIcon color="#059669" size={15} />
              <Text style={ss.watchdogCheckText}>
                Seal: <Text style={{ fontWeight: '800', color: '#059669' }}>{sealNumber}</Text>
              </Text>
            </View>
          </View>
        </View>

        {/* COMPARTMENT TEMPERATURE & HISTORICAL GRAPH */}
        <View style={ss.card}>
          <View style={ss.cardHeader}>
            <View>
              <Text style={ss.cardSuperTitle}>Cold chain telemetry</Text>
              <Text style={ss.cardMainTitle}>Compartment Temperature</Text>
            </View>
            <View style={ss.slaBadge}>
              <Text style={ss.slaBadgeText}>
                {liveTrip?.tempSla?.label
                  ? liveTrip.tempSla.label
                  : confirmData?.preCooling?.targetTempC != null
                    ? `TARGET ${confirmData.preCooling.targetTempC}°C`
                    : 'COLD CHAIN SLA'}
              </Text>
            </View>
          </View>

          <View style={ss.tempReadoutRow}>
            <Text style={ss.bigTempText}>{formattedTemp}</Text>
            <View style={ss.tempStatusChip}>
              <View style={ss.greenDot} />
              <Text style={ss.tempStatusText}>
                {liveChamberTemp != null ? 'Continuous Cooling Nominal' : 'Awaiting Sensor Ping'}
              </Text>
            </View>
          </View>

          {/* DYNAMIC HISTORICAL GRAPH */}
          <HistoricalTempGraph
            tempData={tempHistory}
            currentTemp={liveChamberTemp != null ? Number(liveChamberTemp) : null}
            targetTempC={
              confirmData?.preCooling?.targetTempC != null
                ? Number(confirmData.preCooling.targetTempC)
                : null
            }
          />
        </View>

        {/* CARGO & OPERATIONS SUPPORT (EXTRAORDINARY FLAGSHIP ICON UI) */}
        <View style={ss.emergencyCard}>
          <View style={ss.emergencyHeader}>
            <View style={ss.supportHeaderIconBox}>
              <ShieldCheckIcon color="#D97706" size={19} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={ss.emergencyTitle}>Cargo & Operations Support</Text>
              <Text style={ss.emergencySub}>
                If temperature fluctuates or delays occur, instruct our control desk:
              </Text>
            </View>
          </View>

          <View style={ss.supportList}>
            <TouchableOpacity
              style={ss.supportOptionCard}
              onPress={() =>
                handleDecision(
                  'continue_trip',
                  'Continue to Destination',
                  'Confirmed: Truck will proceed straight to your drop location under close temperature monitoring.'
                )
              }
              activeOpacity={0.82}
            >
              <View style={[ss.supportIconBadge, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M3 11l19-9-9 19-2-8-8-2z"
                    stroke="#059669"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
              <View style={ss.supportOptionLeft}>
                <Text style={ss.supportOptionTitle}>Continue to Destination</Text>
                <Text style={ss.supportOptionSub}>
                  Keep driving to final drop location with extra monitoring
                </Text>
              </View>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Path d="M9 18l6-6-6-6" stroke="#94A3B8" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </TouchableOpacity>

            <TouchableOpacity
              style={ss.supportOptionCard}
              onPress={() =>
                handleDecision(
                  'divert_cold_store',
                  'Divert to Nearest Cold Store',
                  'Request sent to 24/7 Operations Desk to move your cargo to the nearest certified cold storage.'
                )
              }
              activeOpacity={0.82}
            >
              <View style={[ss.supportIconBadge, { backgroundColor: '#E0F2FE', borderColor: '#BAE6FD' }]}>
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07L19.07 4.93"
                    stroke="#0284C7"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  <Circle cx={12} cy={12} r={2.2} fill="#0284C7" />
                </Svg>
              </View>
              <View style={ss.supportOptionLeft}>
                <Text style={ss.supportOptionTitle}>Divert to Nearest Cold Store</Text>
                <Text style={ss.supportOptionSub}>
                  Save cargo at closest cold storage if cooling unit drops
                </Text>
              </View>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Path d="M9 18l6-6-6-6" stroke="#94A3B8" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </TouchableOpacity>

            <TouchableOpacity
              style={ss.supportCallCard}
              onPress={() =>
                handleDecision(
                  'call_24x7_noc',
                  'Call 24/7 Cold Chain NOC',
                  'Connecting directly with 24/7 Central Operations Control: +91 1800 266 3768'
                )
              }
              activeOpacity={0.82}
            >
              <View style={[ss.supportIconBadge, { backgroundColor: 'rgba(111,3,166,0.12)', borderColor: 'rgba(111,3,166,0.25)' }]}>
                <PhoneIcon color={C.primary} size={17} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={ss.supportCallTitle}>Call 24/7 Operations Support (NOC)</Text>
                <Text style={ss.supportCallSub}>
                  Speak directly with our 24/7 cold-chain control desk
                </Text>
              </View>
              <View style={ss.nocLivePill}>
                <Text style={ss.nocLiveText}>24/7</Text>
              </View>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Path d="M9 18l6-6-6-6" stroke={C.primary} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </TouchableOpacity>
          </View>
        </View>

        {/* TRIP MILESTONES TIMELINE */}
        <View style={ss.card}>
          <Text style={ss.cardMainTitle}>Trip Milestones</Text>

          <View style={ss.timelineWrap}>
            {milestones.length === 0 ? (
              <Text style={ss.timelineNote}>Loading trip milestones...</Text>
            ) : (
              milestones.map((m: any, idx: number) => {
                const isDone = m.status === 'completed';
                const isActive = m.status === 'active';
                const ts = m.completedAt || m.timestamp;
                return (
                  <View
                    key={m.id || m.key || idx}
                    style={[
                      ss.timelineItem,
                      idx === milestones.length - 1 && { marginBottom: 0 },
                    ]}
                  >
                    <View
                      style={[
                        ss.timelineDot,
                        isDone
                          ? ss.timelineDotDone
                          : isActive
                            ? ss.timelineDotActive
                            : ss.timelineDotPending,
                      ]}
                    >
                      <Text style={ss.timelineDotIcon}>
                        {isDone ? '✓' : isActive ? '●' : '○'}
                      </Text>
                    </View>
                    <View style={ss.timelineBody}>
                      <Text style={ss.timelineTitle}>{m.label}</Text>
                      <Text style={ss.timelineNote}>
                        {ts
                          ? `${new Date(ts).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })} · `
                          : ''}
                        {m.detail || (isDone ? 'Completed' : isActive ? 'In Progress' : 'Pending')}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </View>

        {/* DRIVER ASSIGNED CARD (EXTRAORDINARY FLAGSHIP LAYOUT) */}
        {confirmData?.driver && (
          <View style={ss.driverCard}>
            <View style={ss.driverTopRow}>
              <View style={ss.driverAvatar}>
                <Text style={ss.driverInitials}>{driverInitials}</Text>
                <View style={ss.driverOnlineDot} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={ss.driverName}>{driverName}</Text>

                {confirmData.driver.vehicleNumber ? (
                  <View style={ss.driverPlatePill}>
                    <Text style={ss.driverPlateText}>{confirmData.driver.vehicleNumber}</Text>
                  </View>
                ) : null}

                {confirmData.driver.vehicleClass ? (
                  <Text style={ss.driverVehicle}>{confirmData.driver.vehicleClass}</Text>
                ) : null}

                <View style={ss.driverMetaRow}>
                  {confirmData.driver.hygieneGrade ? (
                    <View style={ss.driverGradeBadge}>
                      <Text style={ss.driverGradeText}>
                        Grade {confirmData.driver.hygieneGrade} Hygiene
                      </Text>
                    </View>
                  ) : null}
                  <Text style={ss.driverRatingText}>
                    ★ {Number(confirmData.driver.rating || 4.8).toFixed(1)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={ss.driverActions}>
              <TouchableOpacity
                style={ss.driverCallBtn}
                onPress={handleInitiateCall}
                activeOpacity={0.85}
              >
                <PhoneIcon color={C.white} size={15} />
                <Text style={ss.driverCallText}>Call Driver</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={ss.driverChatBtn}
                onPress={handleOpenChat}
                activeOpacity={0.85}
              >
                <ChatIcon color={C.primary} size={15} />
                <Text style={ss.driverChatText}>In-App Chat</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* FULL-SCREEN INTERACTIVE ROUTE MAP MODAL */}
      <Modal
        visible={fullMapVisible}
        animationType="slide"
        onRequestClose={() => setFullMapVisible(false)}
      >
        <View style={ss.fullMapContainer}>
          <OsmMapView
            truckLat={liveTrip?.truck?.lat ?? mapOrigin.lat}
            truckLng={liveTrip?.truck?.lng ?? mapOrigin.lng}
            truckHeadingDeg={liveTrip?.truck?.headingDeg ?? 0}
            truckLabel={confirmData?.driver?.vehicleNumber || liveTrip?.bookingRef || 'Reefer'}
            temperature={liveChamberTemp != null ? Number(liveChamberTemp) : null}
            origin={mapOrigin}
            destination={mapDest}
            stops={mapStops}
            routeCoordinates={routeCoords}
            height={Dimensions.get('window').height}
          />

          {/* Floating Top Header */}
          <View style={[ss.fullMapHeader, { top: Math.max(insets.top, 12) + 6 }]}>
            <TouchableOpacity
              style={ss.fullMapCloseBtn}
              onPress={() => setFullMapVisible(false)}
              activeOpacity={0.85}
            >
              <ChevronLeft color={C.ink} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={ss.fullMapTitle}>
                {liveTrip?.bookingRef || 'Live Route'}
              </Text>
              <Text style={ss.fullMapSub} numberOfLines={1}>
                {mapOrigin.title} → {mapDest.title}
              </Text>
            </View>
            <TouchableOpacity
              style={ss.fullMapRefreshBtn}
              onPress={onRefresh}
              activeOpacity={0.85}
            >
              <RefreshIcon color={C.primary} size={16} />
            </TouchableOpacity>
          </View>

          {/* Floating Bottom Telemetry & ETA Card */}
          <View style={[ss.fullMapBottomCard, { bottom: Math.max(insets.bottom, 16) + 8 }]}>
            <View style={ss.fullMapStatsRow}>
              <View style={ss.fullMapStat}>
                <Text style={ss.fullMapStatLabel}>Remaining</Text>
                <Text style={ss.fullMapStatVal}>
                  {(liveTrip?.truck?.distanceRemainingKm ?? routeData?.totalDistanceKm) != null
                    ? `${Math.round(Number(liveTrip?.truck?.distanceRemainingKm ?? routeData?.totalDistanceKm))} km`
                    : '--'}
                </Text>
              </View>
              <View style={ss.fullMapStatDivider} />
              <View style={ss.fullMapStat}>
                <Text style={ss.fullMapStatLabel}>Chamber</Text>
                <Text style={[ss.fullMapStatVal, { color: '#0284C7' }]}>{formattedTemp}</Text>
              </View>
              <View style={ss.fullMapStatDivider} />
              <View style={ss.fullMapStat}>
                <Text style={ss.fullMapStatLabel}>SPEED</Text>
                <Text style={ss.fullMapStatVal}>{liveSpeed}</Text>
              </View>
            </View>
            <Text style={ss.fullMapEtaLine} numberOfLines={1}>
              {liveTrip?.truck?.etaLabel ||
                (liveTrip?.tripStatus
                  ? `Status: ${String(liveTrip.tripStatus).replace(/_/g, ' ').toUpperCase()}`
                  : 'Live GPS Tracking Active')}
            </Text>
          </View>
        </View>
      </Modal>

      {/* FULL-SCREEN VOICE CALL MODAL (Zoopp Purple Header + Light Body) */}
      <Modal
        visible={callModalVisible}
        transparent={false}
        statusBarTranslucent
        animationType="slide"
        onRequestClose={() => setCallModalVisible(false)}
      >
        <View style={ss.callModalScreen}>
          <View style={[ss.callTopHeader, { paddingTop: Math.max(insets.top, 12) + 6, justifyContent: 'center' }]}>
            <Text style={ss.callTopTitle}>Zoopp Voice Call</Text>
          </View>

          <View style={[ss.callModalContainer, { paddingBottom: Math.max(insets.bottom, 28) }]}>
            <View style={ss.callModalContent}>
              <View style={{ alignItems: 'center', width: '100%' }}>
                <View style={ss.callTopBadge}>
                  <View style={ss.callPulseDot} />
                  <Text style={ss.callTopBadgeText}>Connected via Zoopp</Text>
                </View>

                <View style={ss.callAvatarHalo}>
                  <View style={ss.callAvatar}>
                    <Text style={ss.callAvatarText}>{driverInitials}</Text>
                  </View>
                </View>

                <Text style={ss.callDriverName}>{driverName}</Text>
                {confirmData?.driver?.vehicleNumber ? (
                  <Text style={ss.callVehicleInfo}>
                    {confirmData.driver.vehicleNumber}
                    {confirmData.driver.vehicleClass ? ` · ${confirmData.driver.vehicleClass}` : ''}
                  </Text>
                ) : null}

                <View style={ss.callTimerPill}>
                  <Text style={ss.callTimer}>
                    {callSeconds > 0 ? formatCallTime(callSeconds) : 'Connecting...'}
                  </Text>
                </View>
              </View>

              <View style={ss.callControlsDock}>
                <TouchableOpacity
                  style={[ss.callControlBtn, isMuted && ss.callControlBtnActive]}
                  onPress={() => setIsMuted(!isMuted)}
                  activeOpacity={0.8}
                >
                  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"
                      stroke={isMuted ? C.white : C.ink}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <Path
                      d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"
                      stroke={isMuted ? C.white : C.ink}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {isMuted && (
                      <Path d="M2 2l20 20" stroke={C.yellow} strokeWidth={2.2} strokeLinecap="round" />
                    )}
                  </Svg>
                  <Text style={[ss.callControlLabel, isMuted && { color: C.white }]}>
                    {isMuted ? 'Unmute' : 'Mute'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={ss.callEndBtn}
                  onPress={() => setCallModalVisible(false)}
                  activeOpacity={0.85}
                >
                  <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M10.68 13.31a16 16 0 003.41 2.6l1.27-1.27a2 2 0 012.11-.45c.92.31 1.88.53 2.86.67a2 2 0 011.72 2v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.14.98.36 1.94.67 2.86a2 2 0 01-.45 2.11L8.09 9.91"
                      stroke={C.white}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[ss.callControlBtn, isSpeaker && ss.callControlBtnActive]}
                  onPress={() => setIsSpeaker(!isSpeaker)}
                  activeOpacity={0.8}
                >
                  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M11 5L6 9H2v6h4l5 4V5z"
                      stroke={isSpeaker ? C.white : C.ink}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {isSpeaker ? (
                      <Path
                        d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"
                        stroke={C.white}
                        strokeWidth={2}
                        strokeLinecap="round"
                      />
                    ) : (
                      <Path d="M22 9l-6 6M16 9l6 6" stroke={C.ink} strokeWidth={2} strokeLinecap="round" />
                    )}
                  </Svg>
                  <Text style={[ss.callControlLabel, isSpeaker && { color: C.white }]}>
                    {isSpeaker ? 'Speaker' : 'Earpiece'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* FULL-SCREEN DRIVER CHAT MODAL */}
      <Modal
        visible={chatModalVisible}
        statusBarTranslucent
        animationType="slide"
        onRequestClose={() => setChatModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={ss.chatFullScreen}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[ss.chatHeader, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
            <View style={ss.chatHeaderLeft}>
              <TouchableOpacity
                onPress={() => setChatModalVisible(false)}
                style={ss.chatBackBtn}
                activeOpacity={0.75}
              >
                <ChevronLeft color={C.white} />
              </TouchableOpacity>
              <View style={ss.chatAvatar}>
                <Text style={ss.chatAvatarText}>{driverInitials}</Text>
              </View>
              <View>
                <Text style={ss.chatName}>{driverName}</Text>
                <View style={ss.chatStatusRow}>
                  <View style={ss.chatStatusDot} />
                  <Text style={ss.chatStatus}>Online · Live Trip Chat</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={ss.chatCallShortcutBtn}
              onPress={() => {
                setChatModalVisible(false);
                handleInitiateCall();
              }}
              activeOpacity={0.8}
            >
              <PhoneIcon color={C.yellow} size={17} />
            </TouchableOpacity>
          </View>

          <ScrollView
            ref={chatScrollRef}
            style={ss.chatMessagesScroll}
            contentContainerStyle={ss.chatMessagesContent}
            onContentSizeChange={() => chatScrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.length === 0 ? (
              <View style={ss.chatEmptyState}>
                <View style={ss.chatEmptyIconWrap}>
                  <ChatIcon color={C.primary} size={26} />
                </View>
                <Text style={ss.chatEmptyTitle}>
                  Start a conversation with {driverName}
                </Text>
                <Text style={ss.chatEmptySub}>
                  Share loading bay details, gate instructions, or pickup updates.
                </Text>
              </View>
            ) : (
              messages.map((m) => {
                const isMe = m.sender === 'me' || m.sender === 'customer';
                return (
                  <View
                    key={m.id}
                    style={[ss.chatBubble, isMe ? ss.chatBubbleMe : ss.chatBubbleDriver]}
                  >
                    <Text style={[ss.chatBubbleText, isMe && { color: C.white }]}>{m.text}</Text>
                    <View style={ss.chatMetaRow}>
                      <Text
                        style={[ss.chatBubbleTime, isMe && { color: 'rgba(255,255,255,0.68)' }]}
                      >
                        {m.time}
                      </Text>
                      {isMe && (
                        <View style={{ marginLeft: 3 }}>
                          {m.status === 'sending' ? (
                            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                              <Path
                                d="M5 13l4 4L19 7"
                                stroke="rgba(255,255,255,0.65)"
                                strokeWidth={2.2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </Svg>
                          ) : (
                            <Svg width={16} height={14} viewBox="0 0 24 24" fill="none">
                              <Path
                                d="M2 13l4 4L14 7"
                                stroke="#34D399"
                                strokeWidth={2.3}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <Path
                                d="M9 13l4 4L22 7"
                                stroke="#34D399"
                                strokeWidth={2.3}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </Svg>
                          )}
                        </View>
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>

          <View style={[ss.chatInputBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <TextInput
              style={ss.chatInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder={canSendChat ? 'Message driver...' : 'Chat is read-only for this trip'}
              placeholderTextColor="#94A3B8"
              editable={canSendChat}
              multiline
              maxLength={1000}
            />
            <TouchableOpacity
              style={[
                ss.chatSendBtn,
                (!inputText.trim() || !canSendChat) && { backgroundColor: '#CBD5E1' },
              ]}
              onPress={handleSendMessage}
              disabled={!inputText.trim() || !canSendChat}
              activeOpacity={0.8}
            >
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
                  stroke={C.white}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const ss = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.canvas },

  // HEADER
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
    letterSpacing: -0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLogo: {
    width: 38,
    height: 38,
  },

  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 90 },

  // CONSIGNEE BANNER
  consigneeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.primary,
    padding: 12,
    marginBottom: 14,
    gap: 10,
    elevation: 2,
  },
  consigneeIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  consigneeBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: C.primaryDeep,
  },
  consigneeBannerSub: {
    fontSize: 10.5,
    color: C.muted,
    marginTop: 2,
  },
  consigneeArrowPill: {
    backgroundColor: 'rgba(111,3,166,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  consigneeArrowText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.primary,
  },

  // MAP CARD
  mapCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
    marginBottom: 14,
    elevation: 3,
  },
  mapGraphic: {
    position: 'relative',
    height: 230,
  },
  mapMilestonePill: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 7,
    elevation: 4,
  },
  pulseYellow: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EAB308',
  },
  mapMilestoneText: {
    fontSize: 11.5,
    color: C.ink,
    fontWeight: '600',
  },

  // DUAL-LAYER WATCHDOG (TOP-LEVEL LIGHT DESIGN - CRISP WHITE & GLACIER ACCENTS)
  watchdogCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  watchdogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  watchdogTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  watchdogDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#0284C7',
  },
  watchdogTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: 0.2,
  },
  watchdogSub: {
    fontSize: 10,
    color: C.muted,
    marginTop: 2,
  },
  liveSyncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 5,
  },
  pulseGreen: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#059669',
  },
  liveSyncText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#047857',
  },
  watchdogGrid: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 12,
  },
  watchdogTilePrimary: {
    flex: 1,
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 12,
    padding: 11,
  },
  watchdogTileLabelPrimary: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#0369A1',
    letterSpacing: 0.2,
  },
  watchdogValPrimary: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0284C7',
    marginVertical: 4,
  },
  watchdogTileSecondary: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 11,
  },
  watchdogTileLabelSecondary: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.2,
  },
  watchdogValSecondary: {
    fontSize: 22,
    fontWeight: '900',
    color: C.ink,
    marginVertical: 4,
  },
  watchdogPillRow: {
    flexDirection: 'row',
    gap: 5,
    flexWrap: 'wrap',
  },
  watchdogPillPrimary: {
    fontSize: 9,
    fontWeight: '700',
    color: '#0369A1',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  watchdogPillSecondary: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  watchdogFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  watchdogCheck: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  watchdogCheckText: {
    fontSize: 10.5,
    color: '#334155',
  },

  // CARD
  card: {
    backgroundColor: C.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  cardSuperTitle: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.blue,
    letterSpacing: 0.2,
  },
  cardMainTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: C.ink,
    marginTop: 2,
  },
  slaBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  slaBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#059669',
  },
  tempReadoutRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
    marginBottom: 10,
  },
  bigTempText: {
    fontSize: 34,
    fontWeight: '900',
    color: C.blue,
    letterSpacing: -1,
  },
  tempStatusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 5,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#059669',
  },
  tempStatusText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#059669',
  },
  graphWrapper: {
    marginTop: 6,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 8,
  },
  graphTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: 4,
  },
  graphTimeText: {
    fontSize: 9.5,
    color: C.muted,
  },

  // CARGO & OPERATIONS SUPPORT
  emergencyCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  emergencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 14,
  },
  supportHeaderIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergencyTitle: {
    fontSize: 14.5,
    fontWeight: '900',
    color: C.ink,
  },
  emergencySub: {
    fontSize: 11,
    color: C.muted,
    marginTop: 2,
  },
  supportList: {
    gap: 10,
  },
  supportOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 11,
  },
  supportIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportOptionLeft: {
    flex: 1,
  },
  supportOptionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: C.ink,
  },
  supportOptionSub: {
    fontSize: 11,
    color: C.muted,
    marginTop: 2,
  },
  supportCallCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(111,3,166,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(111,3,166,0.18)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 11,
  },
  supportCallTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: C.primaryDeep,
  },
  supportCallSub: {
    fontSize: 11,
    color: C.muted,
    marginTop: 2,
  },
  nocLivePill: {
    backgroundColor: C.primary,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  nocLiveText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.white,
  },

  // TIMELINE
  timelineWrap: { marginTop: 12 },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  timelineDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotDone: { backgroundColor: '#10B981' },
  timelineDotActive: { backgroundColor: C.primary },
  timelineDotPending: { backgroundColor: '#E2E8F0' },
  timelineDotIcon: {
    color: C.white,
    fontSize: 10,
    fontWeight: '800',
  },
  timelineBody: { flex: 1 },
  timelineTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: C.ink,
  },
  timelineNote: {
    fontSize: 10.5,
    color: C.muted,
    marginTop: 2,
  },

  // DRIVER CARD (Light Executive Zoopp UI)
  driverCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    gap: 14,
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  driverTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  driverAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FAF5FF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  driverOnlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: C.white,
  },
  driverInitials: {
    color: C.primary,
    fontWeight: '900',
    fontSize: 18,
  },
  driverName: {
    fontSize: 17.5,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: -0.2,
  },
  driverPlatePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FAF5FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 5,
  },
  driverPlateText: {
    fontSize: 12,
    fontWeight: '800',
    color: C.primary,
    letterSpacing: 0.2,
  },
  driverVehicle: {
    fontSize: 13,
    fontWeight: '600',
    color: C.muted,
    marginTop: 5,
  },
  driverMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  driverGradeBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  driverGradeText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.green,
  },
  driverRatingText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#D97706',
  },
  driverActions: {
    flexDirection: 'row',
    gap: 10,
  },
  driverCallBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  driverCallText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.white,
  },
  driverChatBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FAF5FF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  driverChatText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.primary,
  },
  expandMapBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 23, 42, 0.86)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    elevation: 4,
  },
  expandMapBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.white,
  },
  fullMapContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  fullMapHeader: {
    position: 'absolute',
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  fullMapCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullMapTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: C.ink,
  },
  fullMapSub: {
    fontSize: 11,
    color: C.muted,
    marginTop: 1,
  },
  fullMapRefreshBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(111,3,166,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullMapBottomCard: {
    position: 'absolute',
    left: 14,
    right: 14,
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderRadius: 18,
    padding: 14,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  fullMapStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fullMapStat: {
    flex: 1,
    alignItems: 'center',
  },
  fullMapStatLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
  },
  fullMapStatVal: {
    fontSize: 15,
    fontWeight: '900',
    color: C.ink,
    marginTop: 2,
  },
  fullMapStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: C.border,
  },
  fullMapEtaLine: {
    fontSize: 11.5,
    fontWeight: '700',
    color: C.primary,
    textAlign: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  callModalScreen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  callTopHeader: {
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  callTopTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.white,
  },
  callModalContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 48,
  },
  callModalContent: {
    width: '100%',
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  callTopBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FAF5FF',
    borderWidth: 1,
    borderColor: '#E9D5FF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 30,
  },
  callPulseDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: C.green },
  callTopBadgeText: { fontSize: 11.5, fontWeight: '900', color: C.primary, letterSpacing: 0.2 },
  callAvatarHalo: {
    width: 152,
    height: 152,
    borderRadius: 76,
    backgroundColor: '#F3E8FF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  callAvatar: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: C.primary,
    borderWidth: 3,
    borderColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  callAvatarText: { fontSize: 42, fontWeight: '900', color: C.white },
  callDriverName: { fontSize: 28, fontWeight: '900', color: C.ink, marginBottom: 6, textAlign: 'center' },
  callVehicleInfo: { fontSize: 13.5, fontWeight: '600', color: C.muted, marginBottom: 16, textAlign: 'center' },
  callTimerPill: {
    backgroundColor: '#FAF5FF',
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 999,
  },
  callTimer: { fontSize: 20, fontWeight: '900', color: C.primary, fontVariant: ['tabular-nums'] },
  callControlsDock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    width: '100%',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 28,
    paddingVertical: 18,
    paddingHorizontal: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  callControlBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callControlBtnActive: { backgroundColor: C.primary, borderColor: C.primary },
  callControlLabel: { fontSize: 10.5, fontWeight: '800', color: C.ink, marginTop: 4 },
  callEndBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  chatFullScreen: { flex: 1, backgroundColor: C.canvas },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: C.primary,
  },
  chatHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  chatBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1.5,
    borderColor: C.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatAvatarText: { fontSize: 15.5, fontWeight: '900', color: C.white },
  chatName: { fontSize: 17, fontWeight: '800', color: C.white },
  chatStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  chatStatusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ADE80' },
  chatStatus: { fontSize: 12, color: '#E9D5FF', fontWeight: '600' },
  chatCallShortcutBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 212, 0, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 212, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatMessagesScroll: { flex: 1, paddingHorizontal: 14 },
  chatMessagesContent: { paddingVertical: 14, gap: 10, flexGrow: 1 },
  chatEmptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  chatEmptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FAF5FF',
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  chatEmptyTitle: { fontSize: 16, fontWeight: '800', color: C.ink, textAlign: 'center' },
  chatEmptySub: { fontSize: 13, color: C.muted, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  chatBubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 18,
    elevation: 1,
  },
  chatBubbleDriver: {
    alignSelf: 'flex-start',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderBottomLeftRadius: 4,
  },
  chatBubbleMe: { alignSelf: 'flex-end', backgroundColor: C.primary, borderBottomRightRadius: 4 },
  chatBubbleText: { fontSize: 14.5, color: C.ink, lineHeight: 21 },
  chatMetaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 4 },
  chatBubbleTime: { fontSize: 10.5, color: C.muted },
  chatInputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 10,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  chatInput: {
    flex: 1,
    minHeight: 46,
    maxHeight: 110,
    borderRadius: 23,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: 14.5,
    color: C.ink,
  },
  chatSendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
