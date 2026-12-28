import React, { useEffect, useState, useCallback } from 'react';
import {
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { io, Socket } from 'socket.io-client';
import { colors, fontSize, fontWeight, spacing, radius, shadow, touchTarget } from '../../../theme';
import { API_BASE } from '../../../shared/services/apiClient';
import { storage } from '../../../shared/services/storage';
import { useAuth } from '../../auth/store/authStore';
import { dashboardApi } from '../api/dashboard.api';
import { accountApi } from '../../account/api/account.api';
import {
  NoticeCard,
  KpiGrid,
  ShipmentMotionCard,
  QuickOpTile,
  type KpiItem,
  type ShipmentMotion,
} from '../components';

function BellIcon() {
  return (
    <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"
        fill={colors.white}
      />
    </Svg>
  );
}

function ArrowRightIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12h14M13 6l6 6-6 6"
        stroke={colors.primary}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function PlusIcon({ size = 15, color = colors.white }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 5v14M5 12h14"
        stroke={color}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TruckIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 6h11v9H3zM14 9h4l3 3v3h-7zM7 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"
        stroke={colors.primary}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const DEFAULT_KPIS: KpiItem[] = [
  {
    id: 'trips',
    label: 'Active FTL Trips',
    value: '00',
    sub: 'No active trips',
    trend: 'Idle',
    trendColor: '#64748B',
    trendBg: '#F1F5F9',
  },
  {
    id: 'sla',
    label: 'SLA Compliance',
    value: '—',
    sub: 'No tracked trips yet',
    trend: 'New',
    trendColor: '#64748B',
    trendBg: '#F1F5F9',
  },
  {
    id: 'credit',
    label: 'Total Bookings',
    value: '00',
    valueColor: '#6F03A6',
    sub: '0 delivered',
    trend: 'All time',
    trendColor: '#6F03A6',
    trendBg: 'rgba(111,3,166,0.10)',
  },
  {
    id: 'pod',
    label: 'Completed Trips',
    value: '00',
    valueColor: '#D97706',
    sub: 'No deliveries yet',
    trend: 'Delivered',
    trendColor: '#B45309',
    trendBg: '#FEF3C7',
  },
];

const pad2 = (n: number) => String(n ?? 0).padStart(2, '0');

function buildKpis(s: any): KpiItem[] {
  const active = s.activeBookings ?? 0;
  const total = s.totalBookings ?? 0;
  const done = s.completedBookings ?? 0;
  const sla: number | null =
    typeof s.slaCompliancePercent === 'number' ? s.slaCompliancePercent : null;
  const breaches = s.slaBreaches ?? 0;

  const slaGood = sla !== null && sla >= 95;
  const slaColor = sla === null ? '#64748B' : slaGood ? '#059669' : '#DC2626';

  return [
    {
      id: 'trips',
      label: 'Active FTL Trips',
      value: pad2(active),
      sub: active > 0 ? `${active} on the road` : 'No active trips',
      subColor: active > 0 ? '#059669' : undefined,
      trend: active > 0 ? 'Live' : 'Idle',
      trendColor: active > 0 ? '#0284C7' : '#64748B',
      trendBg: active > 0 ? '#E0F2FE' : '#F1F5F9',
    },
    {
      id: 'sla',
      label: 'SLA Compliance',
      value: sla === null ? '—' : `${sla}%`,
      valueColor: slaColor,
      sub:
        sla === null
          ? 'No tracked trips yet'
          : breaches === 0
          ? 'Zero temperature breaches'
          : `${breaches} trip${breaches > 1 ? 's' : ''} with breach`,
      subColor: slaColor,
      trend: sla === null ? 'New' : slaGood ? 'On track' : 'Review',
      trendColor: slaColor,
      trendBg: sla === null ? '#F1F5F9' : slaGood ? '#D1FAE5' : '#FEE2E2',
    },
    {
      id: 'credit',
      label: 'Total Bookings',
      value: pad2(total),
      valueColor: '#6F03A6',
      sub: `${done} delivered`,
      trend: 'All time',
      trendColor: '#6F03A6',
      trendBg: 'rgba(111,3,166,0.10)',
    },
    {
      id: 'pod',
      label: 'Completed Trips',
      value: pad2(done),
      valueColor: '#D97706',
      sub: done > 0 ? 'e-PODs on record' : 'No deliveries yet',
      subColor: done > 0 ? '#059669' : undefined,
      trend: 'Delivered',
      trendColor: done > 0 ? '#059669' : '#B45309',
      trendBg: done > 0 ? '#D1FAE5' : '#FEF3C7',
    },
  ];
}

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { state: authState } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [kpis, setKpis] = useState<KpiItem[]>(DEFAULT_KPIS);
  const [shipments, setShipments] = useState<ShipmentMotion[]>([]);
  const [activeCount, setActiveCount] = useState<number>(0);
  const [profileDisplayName, setProfileDisplayName] = useState<string>('');
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0
  );

  const loadData = useCallback(async () => {
    try {
      const [sumRes, actRes, acctRes, notifRes] = await Promise.allSettled([
        dashboardApi.getSummary(),
        dashboardApi.getActiveShipments(),
        accountApi.getAccountProfile(),
        dashboardApi.getNotifications(),
      ]);

      if (acctRes.status === 'fulfilled' && acctRes.value) {
        const name =
          acctRes.value?.profile?.fullName ||
          acctRes.value?.business?.companyName ||
          '';
        if (name) setProfileDisplayName(name);
      }

      if (notifRes.status === 'fulfilled' && notifRes.value) {
        setUnreadNotifications(Number(notifRes.value?.unreadCount || 0));
      }

      if (sumRes.status === 'fulfilled' && sumRes.value?.summary) {
        setKpis(buildKpis(sumRes.value.summary));
      }

      if (actRes.status === 'fulfilled') {
        const list: any[] = actRes.value?.shipments || [];
        setActiveCount(actRes.value?.totalActiveCount ?? list.length);
        const mapped: ShipmentMotion[] = list.map((s: any) => {
          const origin =
            s.originAddress || s.pickupAddress?.line1 || s.originCity || s.pickupAddress?.city || 'Origin';
          const destination =
            s.destinationAddress || s.dropAddress?.line1 || s.destinationCity || s.dropAddress?.city || 'Destination';
          const rawStatus = String(s.status || 'in_transit');
          const lowerStatus = rawStatus.toLowerCase();
          const statusLabel =
            lowerStatus === 'searching'
              ? 'SEARCHING DRIVER'
              : lowerStatus === 'escalated_to_ops'
                ? 'OPS ASSIGNING'
                : rawStatus.replace(/_/g, ' ').toUpperCase();
          const eta = s.scheduledDeliveryEta || s.scheduledPickupAt || s.createdAt;
          return {
            id: s.id,
            shipmentNumber: s.bookingRef || String(s.id).slice(0, 8).toUpperCase(),
            origin,
            destination,
            totalDistanceKm: s.totalDistanceKm ?? null,
            distanceRemainingKm: s.distanceRemainingKm ?? s.totalDistanceKm ?? null,
            tempBandBadge: s.tempBand
              ? String(s.tempBand).replace(/_/g, ' ').toUpperCase()
              : 'TEMP CONTROLLED',
            currentTempC: s.currentTempC ?? s.targetSetpointC ?? 0,
            tempStatus: s.tempStatus || 'safe',
            status: lowerStatus,
            statusLabel,
            eta: eta || new Date().toISOString(),
            etaFormatted: eta
              ? new Date(eta).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'Awaiting schedule',
            telematics: {
              dataFreshnessSeconds: s.telematics?.dataFreshnessSeconds ?? 0,
              isDualSyncActive: Boolean(s.telematics?.isDualSyncActive),
              digitalSealNumber: s.telematics?.digitalSealNumber || s.digitalSealNumber || '—',
              isSealLocked: Boolean(s.telematics?.isSealLocked ?? s.isSealLocked),
            },
            driver: {
              name: s.driver?.name || 'Driver being assigned',
              vehicleNumber: s.driver?.vehicleNumber || '—',
              vehicleClass:
                s.driver?.vehicleClass ||
                (s.vehicleClass ? String(s.vehicleClass).replace(/_/g, ' ') : '—'),
              phoneMasked: s.driver?.phoneMasked || '—',
              hygieneGrade: s.driver?.hygieneGrade || '—',
            },
            consigneeShareUrl: `https://crte.in/t/${s.bookingRef || s.id}`,
            actions: ['live_tracking', 'consignee_link'],
          };
        });
        setShipments(mapped);
      }
    } catch (e) {
      console.warn('Dashboard load note', e);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  useEffect(() => {
    let active = true;
    let socket: Socket | null = null;

    (async () => {
      try {
        const token = await storage.getAccessToken();
        if (!token || !active) return;
        const wsBase = API_BASE.replace(/\/api\/v1\/?$/, '');
        socket = io(`${wsBase}/dashboard`, {
          transports: ['websocket'],
          auth: { token },
          reconnection: true,
          reconnectionDelay: 2000,
        });
        socket.on('dashboard:update', () => {
          if (active) loadData();
        });
      } catch {
        // Non-blocking fallback
      }
    })();

    return () => {
      active = false;
      if (socket) {
        socket.disconnect();
        socket = null;
      }
    };
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const rawUserName = profileDisplayName || authState.user?.name || '';
  const userInitials = rawUserName
    ? rawUserName.trim().split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase()
    : 'ZP';

  const firstName = rawUserName ? rawUserName.trim().split(/\s+/)[0] : '';

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      {/* Top bar */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <Text style={styles.headerTitle}>zoopp</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            onPress={() => navigation.navigate('Notifications')}>
            <BellIcon />
            {unreadNotifications > 0 && <View style={styles.badgeDot} />}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.avatarBtn}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Account Profile"
            onPress={() => navigation.navigate('Account')}>
            <Text style={styles.avatarText}>{userInitials}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accentYellow}
            colors={[colors.primary]}
          />
        }>

        {/* Greeting on purple */}
        <View style={styles.hero}>
          <Text style={styles.heroGreeting} numberOfLines={1}>
            {firstName ? `Hello, ${firstName}` : 'Welcome back'}
          </Text>
          <Text style={styles.heroSub}>Book a reefer truck in minutes</Text>
        </View>

        {/* Booking card — like the "Where to?" box in ride apps */}
        <View style={styles.bookCard}>
          <Text style={styles.bookCardTitle}>Where are you shipping?</Text>

          <TouchableOpacity
            style={styles.routeBox}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Start a booking"
            onPress={() => navigation.navigate('Book')}>
            <View style={styles.routeRow}>
              <View style={styles.pickupDot} />
              <Text style={styles.routePlaceholder}>Pickup location</Text>
            </View>
            <View style={styles.routeConnector} />
            <View style={styles.routeDivider} />
            <View style={styles.routeRow}>
              <View style={styles.dropSquare} />
              <Text style={styles.routePlaceholder}>Drop location</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnPrimary}
            activeOpacity={0.85}
            accessibilityRole="button"
            onPress={() => navigation.navigate('Book')}>
            <PlusIcon size={18} color={colors.primaryDeep} />
            <Text style={styles.btnPrimaryText}>Book FTL reefer truck</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          {/* Active shipments */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              {shipments.length > 0 && <View style={styles.livePulseDot} />}
              <Text style={styles.sectionTitle}>Active shipments</Text>
            </View>
            {shipments.length > 0 && (
              <TouchableOpacity
                onPress={() => navigation.navigate('Shipments')}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <View style={styles.viewAllRow}>
                  <Text style={styles.viewAllText}>View all ({activeCount})</Text>
                  <ArrowRightIcon />
                </View>
              </TouchableOpacity>
            )}
          </View>

          {shipments.length === 0 && (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <TruckIcon />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.emptyTitle}>No active shipments</Text>
                <Text style={styles.emptySub}>
                  Your trucks on the road will show here with live temperature.
                </Text>
              </View>
            </View>
          )}

          {shipments.map((shipment) => (
            <ShipmentMotionCard
              key={shipment.id}
              item={shipment}
              onTrack={() => {
                try {
                  if (shipment.status === 'searching' || shipment.status === 'escalated_to_ops') {
                    navigation.navigate('Book', {
                      screen: 'FindingVehicle',
                      params: { bookingId: shipment.id },
                    });
                  } else {
                    navigation.navigate('Shipments', {
                      screen: 'TrackLive',
                      params: { bookingId: shipment.id || shipment.shipmentNumber },
                    });
                  }
                } catch {
                  navigation.navigate('Shipments');
                }
              }}
              onConsignee={() => {
                try {
                  navigation.navigate('Shipments', {
                    screen: 'ConsigneeShare',
                    params: { bookingId: shipment.id || shipment.shipmentNumber },
                  });
                } catch {
                  navigation.navigate('Shipments');
                }
              }}
            />
          ))}

          {/* Overview numbers */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your overview</Text>
          </View>
          <KpiGrid items={kpis} />

          {/* Quick actions */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick actions</Text>
          </View>
          <View style={styles.quickGrid}>
            <QuickOpTile
              variant="booking"
              onPress={() => navigation.navigate('Book')}
            />
            <QuickOpTile
              variant="consignee"
              onPress={() => {
                if (shipments[0]?.id) {
                  (navigation as any).navigate('ConsigneeShare', {
                    bookingId: shipments[0].id,
                  });
                } else {
                  navigation.navigate('Shipments');
                }
              }}
            />
            <QuickOpTile
              variant="docs"
              onPress={() => {
                (navigation as any).navigate('DocumentsVault', {
                  initialCategory: 'all',
                });
              }}
            />
            <QuickOpTile
              variant="claim"
              onPress={() => {
                (navigation as any).navigate('Claims');
              }}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // Top bar
  header: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  headerTitle: {
    color: colors.white,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceOnPrimaryStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accentYellow,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceOnPrimaryStrong,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.accentYellow,
  },
  avatarText: {
    color: colors.white,
    fontSize: fontSize.body,
    fontWeight: '900',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xxl + spacing.lg,
  },

  // Purple greeting area
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 72, // room for the booking card to overlap
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroGreeting: {
    color: colors.white,
    fontSize: fontSize.heading,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  heroSub: {
    color: colors.lavender,
    fontSize: fontSize.bodyLarge,
    fontWeight: fontWeight.medium,
    marginTop: spacing.xs,
  },

  // Booking card
  bookCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    marginHorizontal: spacing.lg,
    marginTop: -56,
    padding: spacing.lg,
    ...shadow.card,
    elevation: 6,
  },
  bookCardTitle: {
    fontSize: fontSize.bodyLarge + 2,
    fontWeight: fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  routeBox: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTarget,
  },
  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },
  dropSquare: {
    width: 12,
    height: 12,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  routeConnector: {
    position: 'absolute',
    left: spacing.md + 5,
    top: 32,
    width: 2,
    height: 32,
    backgroundColor: colors.divider,
  },
  routeDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 24,
  },
  routePlaceholder: {
    fontSize: fontSize.bodyLarge,
    color: colors.textMuted,
    fontWeight: fontWeight.medium,
  },
  btnPrimary: {
    backgroundColor: colors.accentYellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.md,
  },
  btnPrimaryText: {
    color: colors.primaryDeep,
    fontSize: fontSize.bodyLarge,
    fontWeight: '900',
  },

  // Content below the card
  body: {
    paddingHorizontal: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  livePulseDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },
  sectionTitle: {
    fontSize: fontSize.title,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.2,
  },
  viewAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  viewAllText: {
    fontSize: fontSize.caption + 1,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },

  // Empty state
  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: fontSize.bodyLarge,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  emptySub: {
    fontSize: fontSize.body,
    color: colors.textMuted,
    marginTop: 2,
    lineHeight: 20,
  },
});
