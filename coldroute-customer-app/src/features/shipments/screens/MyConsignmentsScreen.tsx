/**
 * features/shipments/screens/MyConsignmentsScreen.tsx
 * Screen 13: My Shipments (Consignments List & Filters)
 * Top-Level Zoopp ColdRoute Brand Design with 100% Vector Icons & Active Field Mapping
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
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
  teal: '#0D9488',
  tealLight: '#CCFBF1',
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

function TruckTagIcon({ color = C.primary, size = 14 }: { color?: string; size?: number }) {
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

function PinIcon({ color = C.primary, size = 14 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={10} r={3} stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function SnowflakeIcon({ color = C.iceText, size = 14 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07l14.14-14.14" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M9 3l3 3 3-3M9 21l3-3 3 3M3 9l3 3-3 3M21 9l-3 3 3 3" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function TrackLiveIcon({ color = C.white, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
      <Circle cx={12} cy={12} r={4} stroke={color} strokeWidth={1.8} />
      <Path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ShareLinkIcon({ color = C.primary, size = 15 }: { color?: string; size?: number }) {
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

function DocumentIcon({ color = C.primary, size = 12 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M14 2v6h6M8 13h8M8 17h5" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ClockEtaIcon({ color = '#0284C7', size = 12 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
      <Path d="M12 7v5l3 3" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function PackageBoxIcon({ color = '#0284C7', size = 13 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function AlertIcon({ color = C.red, size = 14 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke={color} strokeWidth={2} />
      <Path d="M12 9v4M12 17h.01" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function SearchIcon({ color = C.muted, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={11} cy={11} r={8} stroke={color} strokeWidth={2} />
      <Path d="M21 21l-4.35-4.35" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function SignalSyncIcon({ size = 12, color = '#0284C7' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 14.5a8 8 0 0 1 16 0M7 17.5a4 4 0 0 1 10 0" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Circle cx={12} cy={20} r={1.5} fill={color} />
    </Svg>
  );
}

function LockSealIcon({ size = 12, color = '#059669' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={10} width={16} height={11} rx={2} stroke={color} strokeWidth={2} />
      <Path d="M8 10V7a4 4 0 1 1 8 0v3" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function DriverSteerIcon({ size = 15, color = C.primary }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
      <Circle cx={12} cy={12} r={2.5} fill={color} />
      <Path d="M12 3v6.5M4 16l6-2.5M20 16l-6-2.5" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

type Filter = 'ALL' | 'IN_TRANSIT' | 'SCHEDULED' | 'DELIVERED' | 'CANCELLED' | 'DISPUTED';

interface Shipment {
  id: string;
  rawStatus?: string;
  shipmentNumber: string;
  lrNumber: string;
  origin: string;
  originHub: string;
  destination: string;
  destHub: string;
  commodity: string;
  targetTemp: string;
  tempBand: string;
  currentTempC: string;
  tempStatus: 'safe' | 'excursion_reported';
  status: string;
  statusFilter: Filter;
  statusBadgeBg: string;
  statusBadgeColor: string;
  isPreCoolingActive?: boolean;
  etaFormatted: string;
  consigneeShareUrl: string;
  claimAmount?: string;
  telematics?: {
    dataFreshnessSeconds: number;
    isDualSyncActive: boolean;
    digitalSealNumber: string | null;
    isSealLocked: boolean;
  };
  driver?: {
    name: string;
    vehicleNumber: string | null;
    vehicleClass: string | null;
    hygieneGrade: string | null;
  } | null;
  userRating?: {
    ratingStars: number;
    hygieneGradeObserved: string | null;
    tags: string[];
    feedback: string | null;
    ratedAt: string;
  } | null;
  actions: ('track_live' | 'consignee_link' | 'view_claim' | 'details' | 'rate_trip')[];
}

interface StatusCounts {
  all: number;
  in_transit: number;
  scheduled: number;
  delivered: number;
  cancelled: number;
  disputed: number;
}

const HYGIENE_GRADE_META: Record<string, { label: string; bg: string; color: string; border: string }> = {
  grade_a: {
    label: 'Grade A · Immaculate & Odourless',
    bg: '#ECFDF5',
    color: '#047857',
    border: '#A7F3D0',
  },
  grade_b: {
    label: 'Grade B · Acceptable Sanitation',
    bg: '#FEF3C7',
    color: '#B45309',
    border: '#FDE68A',
  },
  grade_c: {
    label: 'Grade C · Requires Cleaning',
    bg: '#FEE2E2',
    color: '#B91C1C',
    border: '#FECACA',
  },
};

const RATING_TAG_LABELS: Record<string, string> = {
  temp_maintained_perfectly: 'Temp Maintained',
  clean_odour_free_reefer: 'Clean & Odour-Free Reefer',
  prompt_otp_handover: 'Fast Handover',
  polite_driver: 'Courteous Driver',
  dock_on_time: 'On Time',
};

const getHygieneMeta = (rawGrade?: string | null) => {
  const key = String(rawGrade || '').trim().toLowerCase();
  if (HYGIENE_GRADE_META[key]) return HYGIENE_GRADE_META[key];
  const formatted = key
    .replace(/^grade_/, 'Grade ')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    label: formatted || 'Inspected',
    bg: '#FEF3C7',
    color: '#92400E',
    border: '#FDE68A',
  };
};

const formatRatingTag = (tag: string) =>
  RATING_TAG_LABELS[tag] ||
  tag.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const getStatusBadgeStyle = (status: string) => {
  const s = String(status || '').toLowerCase();
  if (s === 'searching') return { bg: '#FEF3C7', color: '#B45309', filter: 'SCHEDULED' as Filter, label: 'SEARCHING DRIVER' };
  if (s === 'escalated_to_ops') return { bg: '#FAF5FF', color: '#6F03A6', filter: 'SCHEDULED' as Filter, label: 'OPS ASSIGNING' };
  if (s === 'in_transit') return { bg: '#D1FAE5', color: '#059669', filter: 'IN_TRANSIT' as Filter, label: 'IN TRANSIT' };
  if (s === 'scheduled') return { bg: '#FEF3C7', color: '#B45309', filter: 'SCHEDULED' as Filter, label: 'SCHEDULED' };
  if (s === 'delivered') return { bg: '#E0F2FE', color: '#0369A1', filter: 'DELIVERED' as Filter, label: 'DELIVERED' };
  if (s === 'disputed') return { bg: '#FEE2E2', color: '#DC2626', filter: 'DISPUTED' as Filter, label: 'DISPUTED' };
  if (s === 'cancelled') return { bg: '#F1F5F9', color: '#64748B', filter: 'CANCELLED' as Filter, label: 'CANCELLED' };
  return { bg: '#E0F2FE', color: '#0369A1', filter: 'SCHEDULED' as Filter, label: s.replace(/_/g, ' ').toUpperCase() || 'ACTIVE' };
};

export default function MyConsignmentsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [activeFilter, setActiveFilter] = useState<Filter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveShipments, setLiveShipments] = useState<Shipment[]>([]);
  const [counts, setCounts] = useState<StatusCounts>({
    all: 0,
    in_transit: 0,
    scheduled: 0,
    delivered: 0,
    cancelled: 0,
    disputed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchShipments = useCallback(async () => {
    try {
      const res = await dashboardApi.getAllShipments({ limit: '50' });
      if (res?.countsByStatus) {
        setCounts({
          all: Number(res.countsByStatus.all || 0),
          in_transit: Number(res.countsByStatus.in_transit || 0),
          scheduled: Number(res.countsByStatus.scheduled || 0),
          delivered: Number(res.countsByStatus.delivered || 0),
          cancelled: Number(res.countsByStatus.cancelled || 0),
          disputed: Number(res.countsByStatus.disputed || 0),
        });
      }
      if (res && Array.isArray(res.shipments)) {
        const mapped: Shipment[] = res.shipments.map((item: any, idx: number) => {
          const badge = getStatusBadgeStyle(item.rawStatus || item.status);
          const distStr =
            item.totalDistanceKm != null && Number(item.totalDistanceKm) > 0
              ? `${Math.round(Number(item.totalDistanceKm))} km`
              : null;
          const pickupFormatted = item.pickupDate
            ? `Pickup: ${new Date(item.pickupDate).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
            })}`
            : badge.label;
          const summaryMeta = distStr ? `${distStr} · ${pickupFormatted}` : pickupFormatted;
          const tempNum = item.currentTempC != null ? Number(item.currentTempC) : null;
          const tempStr =
            tempNum != null && Number.isFinite(tempNum)
              ? `${tempNum > 0 ? `+${tempNum.toFixed(1)}` : tempNum.toFixed(1)}°C`
              : 'Pending IoT';
          const rawStatus = String(item.rawStatus || item.status || '').toLowerCase();
          const isSearchingBooking = rawStatus === 'searching' || rawStatus === 'escalated_to_ops';
          const baseActions: ('track_live' | 'consignee_link' | 'view_claim' | 'details' | 'rate_trip')[] =
            badge.filter === 'DISPUTED'
              ? ['view_claim', 'details']
              : badge.filter === 'DELIVERED'
                ? ['rate_trip', 'details']
                : badge.label === 'CANCELLED'
                  ? ['details']
                  : isSearchingBooking
                    ? ['track_live']
                    : ['track_live', 'consignee_link', 'details'];
          const actions = Array.from(
            new Set([
              ...baseActions,
              ...(Array.isArray(item.actions) ? item.actions : []),
            ]),
          ) as ('track_live' | 'consignee_link' | 'view_claim' | 'details' | 'rate_trip')[];

          return {
            id: item.shipmentId || item.id || `shp_${idx}`,
            rawStatus: String(item.rawStatus || item.status || '').toLowerCase(),
            shipmentNumber: item.bookingRef || item.booking_ref || 'BOOKING',
            lrNumber: item.lrNumber || 'Pending e-LR',
            origin: item.origin || 'Origin',
            originHub: item.originAddress && item.originAddress !== item.origin ? item.originAddress : '',
            destination: item.destination || 'Destination',
            destHub: item.destinationAddress && item.destinationAddress !== item.destination ? item.destinationAddress : '',
            commodity: item.cargoDescription || 'Cold-Chain Cargo',
            targetTemp: item.tempBandLabel || 'Controlled SLA',
            tempBand: item.tempBand
              ? String(item.tempBand).replace(/_/g, ' ').toUpperCase()
              : item.tempBandLabel || 'COLD CHAIN SLA',
            currentTempC: tempStr,
            tempStatus: item.tempStatus === 'excursion_reported' ? 'excursion_reported' : 'safe',
            status: badge.label,
            statusFilter: badge.filter,
            statusBadgeBg: badge.bg,
            statusBadgeColor: badge.color,
            isPreCoolingActive: Boolean(item.isPreCoolingActive),
            etaFormatted: item.claim?.amountFormatted
              ? `Excursion Claim · ${item.claim.amountFormatted}`
              : summaryMeta,
            consigneeShareUrl: `https://crte.in/t/${item.bookingRef || item.shipmentId}`,
            claimAmount: item.claim?.amountFormatted || undefined,
            telematics: item.telematics || undefined,
            driver: item.driver || null,
            userRating: item.userRating || null,
            actions,
          };
        });
        setLiveShipments(mapped);
      }
    } catch (e) {
      console.log('❌ [MyConsignments] fetch error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchShipments();
    }, [fetchShipments]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchShipments();
    setRefreshing(false);
  };

  const dynamicFilters: { key: Filter; label: string; count: number }[] = [
    { key: 'ALL', label: 'All', count: counts.all },
    { key: 'IN_TRANSIT', label: 'In Transit', count: counts.in_transit },
    { key: 'SCHEDULED', label: 'Scheduled', count: counts.scheduled },
    { key: 'DELIVERED', label: 'Delivered', count: counts.delivered },
    { key: 'CANCELLED', label: 'Cancelled', count: counts.cancelled },
    { key: 'DISPUTED', label: 'Claims', count: counts.disputed },
  ];

  const filtered = liveShipments.filter((s) => {
    const matchesFilter = activeFilter === 'ALL' || s.statusFilter === activeFilter;
    const matchesSearch =
      searchQuery.trim() === '' ||
      s.shipmentNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.lrNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.commodity.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <View style={ss.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      {/* TOP BRAND HEADER: BACK BUTTON + TITLE + ZOOPP LOGO RIGHT */}
      <View style={[ss.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <View style={ss.headerLeft}>
          <Text style={ss.headerTitle}>My Shipments</Text>
        </View>
      </View>

      {/* SEARCH BAR */}
      <View style={ss.searchWrap}>
        <View style={ss.searchBar}>
          <SearchIcon color={C.muted} size={16} />
          <TextInput
            style={ss.searchInput}
            placeholder="Search booking ref, LR, route, cargo..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Text style={{ fontSize: 13, color: C.muted, fontWeight: '700' }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* FILTER TABS (NO NEW BUTTON PER USER SPEC) */}
      <View style={ss.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={ss.filterScroll}
        >
          {dynamicFilters.map((f) => {
            const isActive = activeFilter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[ss.filterPill, isActive && ss.filterPillActive]}
                onPress={() => setActiveFilter(f.key)}
                activeOpacity={0.8}
              >
                <Text style={[ss.filterLabel, isActive && ss.filterLabelActive]}>
                  {f.label}
                </Text>
                <View style={[ss.badgeCount, isActive ? ss.badgeCountActive : ss.badgeCountInactive]}>
                  <Text style={[ss.badgeCountText, isActive && ss.badgeCountTextActive]}>
                    {f.count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* SHIPMENT CARDS SCROLL */}
      <ScrollView
        style={ss.scroll}
        contentContainerStyle={ss.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[C.primary]} />
        }
      >
        {loading ? (
          <View style={ss.emptyBox}>
            <ActivityIndicator size="large" color={C.primary} />
            <Text style={[ss.emptySub, { marginTop: 10 }]}>Loading live shipments...</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={ss.emptyBox}>
            <View style={ss.emptyIconCircle}>
              <TruckTagIcon color={C.primary} size={28} />
            </View>
            {liveShipments.length === 0 ? (
              <>
                <Text style={ss.emptyTitle}>No shipments yet</Text>
                <Text style={ss.emptySub}>
                  Your bookings will show here, with live tracking and temperature.
                </Text>
                <TouchableOpacity
                  style={ss.emptyCta}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  onPress={() => navigation.navigate('Book')}
                >
                  <Text style={ss.emptyCtaText}>+ Book your first truck</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={ss.emptyTitle}>No matching shipments</Text>
                <Text style={ss.emptySub}>Try a different filter or search term.</Text>
              </>
            )}
          </View>
        ) : (
          filtered.map((item) => (
            <View key={item.id} style={ss.card}>
              {/* 1. HEADER: SHIPMENT PILL + STATUS BADGE (Home Active Shipment Style) */}
              <View style={ss.cardHeader}>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('DocumentsVault', {
                      bookingId: item.id,
                      initialCategory: 'lorry_receipts',
                    });
                  }}
                  activeOpacity={0.75}
                >
                  <View style={ss.shipmentPill}>
                    <TruckTagIcon color={C.primary} size={14} />
                    <Text style={ss.shipmentRef}>{item.shipmentNumber}</Text>
                  </View>
                  <View style={ss.lrRow}>
                    <DocumentIcon color={C.muted} size={11} />
                    <Text style={ss.lrLabel}>
                      e-LR: <Text style={ss.lrBold}>{item.lrNumber}</Text>
                    </Text>
                  </View>
                </TouchableOpacity>

                <View style={[ss.statusBadge, { backgroundColor: item.statusBadgeBg, borderColor: item.statusBadgeColor + '33' }]}>
                  <View style={[ss.statusDot, { backgroundColor: item.statusBadgeColor }]} />
                  <Text style={[ss.statusText, { color: item.statusBadgeColor }]}>
                    {item.status}
                  </Text>
                </View>
              </View>

              {/* 2. VERTICAL ROUTE STEPPER (Home Active Shipment Style) */}
              <View style={ss.routeContainer}>
                <View style={ss.routeNode}>
                  <View style={ss.originDotRing}>
                    <View style={ss.originDotInner} />
                  </View>
                  <View style={ss.nodeTextWrap}>
                    <Text style={ss.nodeCity} numberOfLines={1}>{item.origin}</Text>
                    {item.originHub ? (
                      <Text style={ss.nodeAddress} numberOfLines={3}>{item.originHub}</Text>
                    ) : null}
                    <Text style={ss.roleLabel}>Pickup Hub</Text>
                  </View>
                </View>

                <View style={ss.routeConnectorWrap}>
                  <View style={ss.routeConnectorLine} />
                </View>

                <View style={ss.routeNode}>
                  <View style={ss.destDotRing}>
                    <View style={ss.destDotInner} />
                  </View>
                  <View style={ss.nodeTextWrap}>
                    <Text style={ss.nodeCity} numberOfLines={1}>{item.destination}</Text>
                    {item.destHub ? (
                      <Text style={ss.nodeAddress} numberOfLines={3}>{item.destHub}</Text>
                    ) : null}
                    <Text style={ss.roleLabel}>Delivery Hub</Text>
                  </View>
                </View>
              </View>

              {/* 3. LIVE COLD-CHAIN TELEMETRY MONITOR BOX */}
              <View style={ss.telemetryBox}>
                <View style={ss.telemetryMain}>
                  <View style={ss.telemetryLeft}>
                    <View style={ss.tempRow}>
                      <SnowflakeIcon color="#0284C7" size={18} />
                      <Text
                        style={[
                          ss.currentTempText,
                          item.tempStatus === 'excursion_reported' && { color: C.red },
                        ]}
                      >
                        {item.currentTempC}
                      </Text>
                    </View>
                    <View
                      style={[
                        ss.safeTag,
                        item.tempStatus === 'excursion_reported' && ss.safeTagBad,
                      ]}
                    >
                      <Text
                        style={[
                          ss.safeTagText,
                          item.tempStatus === 'excursion_reported' && ss.safeTagTextBad,
                        ]}
                      >
                        ● {item.tempStatus === 'excursion_reported' ? 'Excursion' : 'Safe'}
                      </Text>
                    </View>
                  </View>

                  <View style={ss.telemetryRight}>
                    <View style={ss.bandBadge}>
                      <SnowflakeIcon color="#0284C7" size={11} />
                      <Text style={ss.bandText}>{item.tempBand}</Text>
                    </View>
                    <View style={ss.etaRow}>
                      <ClockEtaIcon color="#0284C7" size={12} />
                      <Text style={ss.etaLabel}>{item.etaFormatted}</Text>
                    </View>
                  </View>
                </View>

                <View style={ss.telemetryDivider} />
                <View style={ss.cargoRow}>
                  <PackageBoxIcon color="#0284C7" size={13} />
                  <Text style={ss.cargoText} numberOfLines={1}>
                    Cargo: <Text style={{ color: C.ink, fontWeight: '700' }}>{item.commodity}</Text>
                  </Text>
                </View>

                {item.telematics && (
                  <View style={ss.telemetryFooter}>
                    <View style={ss.telematicsPill}>
                      <SignalSyncIcon size={12} color="#0284C7" />
                      <Text style={ss.telematicsText}>
                        {item.telematics.isDualSyncActive
                          ? `${item.telematics.dataFreshnessSeconds}s ago · Dual Sync`
                          : 'IoT Standby · Target SLA'}
                      </Text>
                    </View>

                    {item.telematics.digitalSealNumber ? (
                      <View style={ss.sealPill}>
                        <LockSealIcon
                          size={12}
                          color={item.telematics.isSealLocked ? '#059669' : '#D97706'}
                        />
                        <Text
                          style={[
                            ss.sealText,
                            { color: item.telematics.isSealLocked ? '#059669' : '#D97706' },
                          ]}
                        >
                          Seal {item.telematics.digitalSealNumber}{' '}
                          {item.telematics.isSealLocked ? 'Locked' : 'Open'}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                )}
              </View>

              {/* DRIVER & VEHICLE INFORMATION (Matches Home Screen) */}
              {item.driver && (
                <View style={ss.driverSection}>
                  <View style={ss.driverLeft}>
                    <View style={ss.driverAvatarCircle}>
                      <DriverSteerIcon size={15} color={C.primary} />
                    </View>
                    <View>
                      <Text style={ss.driverName}>{item.driver.name}</Text>
                      {item.driver.vehicleClass ? (
                        <Text style={ss.vehicleClassText}>{item.driver.vehicleClass}</Text>
                      ) : null}
                    </View>
                  </View>

                  <View style={ss.driverRight}>
                    {item.driver.vehicleNumber ? (
                      <View style={ss.plateBadge}>
                        <Text style={ss.plateText}>{item.driver.vehicleNumber}</Text>
                      </View>
                    ) : null}
                    {item.driver.hygieneGrade ? (
                      <View style={ss.hygieneBadge}>
                        <Text style={ss.hygieneText}>Grade {item.driver.hygieneGrade}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              )}

              {/* PRE-COOLING NOTICE IF ACTIVE */}
              {item.isPreCoolingActive && (
                <View style={ss.precoolingBanner}>
                  <View style={ss.pulseGreen} />
                  <Text style={ss.precoolingText}>
                    PRE-COOLING ACTIVE · Loading Bay Audit Locked until {item.targetTemp} Verified
                  </Text>
                </View>
              )}

              {/* DISPUTED CLAIM HIGHLIGHT */}
              {item.claimAmount && (
                <View style={ss.claimBanner}>
                  <AlertIcon color={C.red} size={14} />
                  <Text style={ss.claimBannerText}>
                    Temperature Excursion Logged · Claim Value: <Text style={{ fontWeight: '800' }}>{item.claimAmount}</Text>
                  </Text>
                </View>
              )}

              {/* 4. ACTION BUTTONS (Home Active Shipment Style) */}
              <View style={ss.actionRow}>
                {item.actions.includes('track_live') && (
                  <TouchableOpacity
                    style={ss.btnPrimary}
                    onPress={() => {
                      if (item.rawStatus === 'searching' || item.rawStatus === 'escalated_to_ops') {
                        (navigation as any).navigate('Book', {
                          screen: 'FindingVehicle',
                          params: { bookingId: item.id },
                        });
                      } else {
                        navigation.navigate('TrackLive', { bookingId: item.id });
                      }
                    }}
                    activeOpacity={0.85}
                  >
                    <TrackLiveIcon color={C.white} size={14} />
                    <Text style={ss.btnPrimaryText}>
                      {item.rawStatus === 'searching' || item.rawStatus === 'escalated_to_ops'
                        ? 'Find Driver'
                        : 'Live Tracking'}
                    </Text>
                  </TouchableOpacity>
                )}

                {item.actions.includes('consignee_link') && (
                  <TouchableOpacity
                    style={ss.btnSecondary}
                    onPress={() => {
                      navigation.navigate('ConsigneeShare', { bookingId: item.id });
                    }}
                    activeOpacity={0.85}
                  >
                    <ShareLinkIcon color={C.primary} size={14} />
                    <Text style={ss.btnSecondaryText}>Consignee Link</Text>
                  </TouchableOpacity>
                )}

                {item.actions.includes('view_claim') && (
                  <TouchableOpacity
                    style={ss.btnClaim}
                    onPress={() => {
                      navigation.navigate('Claims');
                    }}
                    activeOpacity={0.85}
                  >
                    <AlertIcon color={C.red} size={14} />
                    <Text style={ss.btnClaimText}>View Claim</Text>
                  </TouchableOpacity>
                )}

                {item.actions.includes('rate_trip' as any) && (
                  <TouchableOpacity
                    style={[ss.btnPrimary, { backgroundColor: C.yellow }]}
                    onPress={() => {
                      navigation.navigate('RateTrip', {
                        bookingId: item.id,
                        existingRating: item.userRating || null,
                      });
                    }}
                    activeOpacity={0.85}
                  >
                    <Text style={[ss.btnPrimaryText, { color: C.primaryDeep }]}>★ Rate Trip</Text>
                  </TouchableOpacity>
                )}

                {item.actions.includes('details') &&
                  !item.actions.includes('track_live') && (
                    <TouchableOpacity
                      style={ss.btnSecondary}
                      onPress={() => {
                        navigation.navigate('ShipmentDetail', { bookingId: item.id });
                      }}
                      activeOpacity={0.85}
                    >
                      <Text style={ss.btnSecondaryText}>View Details →</Text>
                    </TouchableOpacity>
                  )}
              </View>
            </View>
          ))
        )}
      </ScrollView>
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
    padding: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  headerLogo: {
    width: 38,
    height: 38,
  },

  // SEARCH BAR
  searchWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
    backgroundColor: C.canvas,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    height: 46,
    gap: 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: C.ink,
    paddingVertical: 0,
  },

  // FILTER BAR
  filterBar: {
    backgroundColor: C.canvas,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(226, 232, 240, 0.6)',
  },
  filterScroll: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    gap: 8,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    gap: 6,
  },
  filterPillActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  filterLabelActive: {
    color: C.white,
  },
  badgeCount: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeCountInactive: {
    backgroundColor: '#F1F5F9',
  },
  badgeCountActive: {
    backgroundColor: C.yellow,
  },
  badgeCountText: {
    fontSize: 10,
    fontWeight: '800',
    color: C.muted,
  },
  badgeCountTextActive: {
    color: C.primaryDeep,
  },

  // CONTENT
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 100 },

  // SHIPMENT CARD (Matches Home Screen ShipmentMotionCard)
  card: {
    backgroundColor: C.cardBg,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E5E9EC',
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
    alignSelf: 'flex-start',
  },
  shipmentRef: {
    fontSize: 14,
    fontWeight: '900',
    color: C.primary,
    letterSpacing: 0.3,
  },
  lrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
    marginLeft: 2,
  },
  lrLabel: {
    fontSize: 11.5,
    color: C.muted,
  },
  lrBold: {
    fontWeight: '800',
    color: C.primary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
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

  // ROUTE STEPPER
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
    backgroundColor: C.primary,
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
  nodeTextWrap: { flex: 1 },
  nodeCity: {
    fontSize: 15,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.2,
  },
  nodeAddress: {
    fontSize: 12.5,
    fontWeight: '500',
    color: C.muted,
    marginTop: 2,
    lineHeight: 18,
  },
  roleLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.2,
    marginTop: 1,
  },

  // TELEMETRY BOX
  telemetryBox: {
    backgroundColor: '#F0F7FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 13,
    marginBottom: 12,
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
  currentTempText: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '900',
    color: '#0369A1',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  bandText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0284C7',
    letterSpacing: 0.3,
  },
  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  etaLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: C.ink,
  },
  telemetryDivider: {
    height: 1,
    backgroundColor: '#E0F2FE',
    marginVertical: 9,
  },
  cargoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cargoText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: C.muted,
  },
  telemetryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    flexWrap: 'wrap',
    gap: 6,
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
    gap: 4,
  },
  sealText: {
    fontSize: 11,
    fontWeight: '800',
  },

  // DRIVER SECTION (Matches Home Screen)
  driverSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 2,
    marginBottom: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  driverLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  driverAvatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(111,3,166,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.ink,
  },
  vehicleClassText: {
    fontSize: 11,
    color: C.muted,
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
    color: C.ink,
    letterSpacing: 0.2,
  },
  hygieneBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  hygieneText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },

  // PRE-COOLING NOTICE
  precoolingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 7,
    marginBottom: 10,
  },
  pulseGreen: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.green,
  },
  precoolingText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#047857',
    flex: 1,
  },

  // CLAIM BANNER
  claimBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 7,
    marginBottom: 10,
  },
  claimBannerText: {
    fontSize: 10.5,
    color: '#991B1B',
    flex: 1,
    fontWeight: '600',
  },

  // ACTION BUTTONS (Matches Home Screen ShipmentMotionCard)
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  btnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.primary,
  },
  btnPrimaryText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.white,
  },
  btnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(111,3,166,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(111,3,166,0.2)',
  },
  btnSecondaryText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.primary,
  },
  btnClaim: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
    height: 44,
    borderRadius: 14,
    gap: 6,
  },
  btnClaimText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.red,
  },
  ratingSummaryBox: {
    marginTop: 12,
    marginBottom: 4,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#FFFDF7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    shadowColor: '#92400E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
    gap: 10,
  },
  ratingSummaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FEF3C7',
    gap: 8,
  },
  ratingStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingStarsPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  ratingStarsText: {
    fontSize: 14,
    color: '#D97706',
    letterSpacing: 1.5,
  },
  ratingScoreText: {
    fontSize: 15,
    fontWeight: '800',
    color: C.ink,
  },
  ratingScoreMax: {
    fontSize: 12,
    fontWeight: '600',
    color: C.muted,
  },
  ratingDoneBadge: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ratingDoneBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#047857',
    letterSpacing: 0.2,
  },
  ratingSection: {
    gap: 5,
  },
  ratingSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E',
    letterSpacing: 0.2,
  },
  ratingGradePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  ratingGradeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  ratingGradeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  ratingTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  ratingTagChip: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: '#FCD34D',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  ratingTagChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#78350F',
  },
  ratingFeedbackBox: {
    backgroundColor: C.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  ratingFeedbackText: {
    fontSize: 12.5,
    fontStyle: 'italic',
    color: C.ink,
    lineHeight: 18,
  },

  // EMPTY
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(111,3,166,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.ink,
    marginTop: 4,
  },
  emptySub: {
    fontSize: 14,
    lineHeight: 20,
    color: C.muted,
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 24,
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
});
