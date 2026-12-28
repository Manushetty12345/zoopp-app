/**
 * features/home/screens/NotificationsScreen.tsx
 * Executive Customer Notifications Feed (Payments, Dispatch, Transit, Excursions, Delivery, Claims)
 */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { dashboardApi } from '../api/dashboard.api';

const C = {
  primary: '#6F03A6',
  primaryDeep: '#2A0245',
  primarySoft: '#F5ECFC',
  primaryBorder: '#E9D5FF',
  yellow: '#FFD400',
  white: '#FFFFFF',
  canvas: '#F7F3FA',
  ink: '#1F0A2E',
  inkSoft: '#4A3A58',
  muted: '#7A6A88',
  border: '#E8DDF0',
  green: '#059669',
  greenBg: '#ECFDF5',
  greenBorder: '#A7F3D0',
  blue: '#0284C7',
  blueBg: '#F0F9FF',
  blueBorder: '#BAE6FD',
  amber: '#D97706',
  amberBg: '#FFFBEB',
  amberBorder: '#FDE68A',
  red: '#DC2626',
  redBg: '#FEF2F2',
  redBorder: '#FECACA',
};

function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 18l-6-6 6-6"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BellEmptyIcon({ color = C.primary, size = 34 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function getTypeTheme(type: string) {
  if (type === 'payment') {
    return {
      accent: C.green,
      bg: C.greenBg,
      border: C.greenBorder,
      tag: 'PAYMENT',
    };
  }
  if (type === 'excursion') {
    return {
      accent: C.red,
      bg: C.redBg,
      border: C.redBorder,
      tag: 'TEMP ALERT',
    };
  }
  if (type === 'claim') {
    return {
      accent: C.amber,
      bg: C.amberBg,
      border: C.amberBorder,
      tag: 'CLAIM',
    };
  }
  if (type === 'delivered') {
    return {
      accent: C.green,
      bg: C.greenBg,
      border: C.greenBorder,
      tag: 'DELIVERED',
    };
  }
  if (type === 'transit') {
    return {
      accent: C.blue,
      bg: C.blueBg,
      border: C.blueBorder,
      tag: 'IN TRANSIT',
    };
  }
  return {
    accent: C.primary,
    bg: C.primarySoft,
    border: C.primaryBorder,
    tag: 'DISPATCH',
  };
}

function NotifTypeIcon({ type }: { type: string }) {
  const theme = getTypeTheme(type);
  if (type === 'payment') {
    return (
      <View style={[ss.iconCircle, { backgroundColor: theme.bg, borderColor: theme.border }]}>
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20 6L9 17l-5-5"
            stroke={theme.accent}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    );
  }
  if (type === 'excursion') {
    return (
      <View style={[ss.iconCircle, { backgroundColor: theme.bg, borderColor: theme.border }]}>
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Path
            d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
            stroke={theme.accent}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path d="M12 9v4M12 17h.01" stroke={theme.accent} strokeWidth={2.2} strokeLinecap="round" />
        </Svg>
      </View>
    );
  }
  if (type === 'claim') {
    return (
      <View style={[ss.iconCircle, { backgroundColor: theme.bg, borderColor: theme.border }]}>
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={9} stroke={theme.accent} strokeWidth={2} />
          <Path d="M12 8v4M12 16h.01" stroke={theme.accent} strokeWidth={2.2} strokeLinecap="round" />
        </Svg>
      </View>
    );
  }
  if (type === 'delivered') {
    return (
      <View style={[ss.iconCircle, { backgroundColor: theme.bg, borderColor: theme.border }]}>
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Path
            d="M22 11.08V12a10 10 0 11-5.93-9.14"
            stroke={theme.accent}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M22 4L12 14.01l-3-3"
            stroke={theme.accent}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    );
  }
  return (
    <View style={[ss.iconCircle, { backgroundColor: theme.bg, borderColor: theme.border }]}>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Path
          d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z"
          stroke={theme.accent}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={5.5} cy={18.5} r={2.5} stroke={theme.accent} strokeWidth={2} />
        <Circle cx={18.5} cy={18.5} r={2.5} stroke={theme.accent} strokeWidth={2} />
      </Svg>
    </View>
  );
}

type FilterTab = 'all' | 'payments' | 'trips' | 'alerts';

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [notifications, setNotifications] = useState<any[]>([]);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await dashboardApi.getNotifications();
      if (Array.isArray(res?.notifications)) {
        setNotifications(res.notifications);
      }
    } catch {
      // Keep clean empty state if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const counts = useMemo(
    () => ({
      all: notifications.length,
      payments: notifications.filter((n) => n.category === 'payments').length,
      trips: notifications.filter((n) => n.category === 'trips').length,
      alerts: notifications.filter((n) => n.category === 'alerts').length,
    }),
    [notifications],
  );

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  const handlePressItem = (item: any) => {
    if (!item?.bookingId) return;
    if (item.type === 'claim') {
      navigation.navigate('Main', {
        screen: 'Shipments',
        params: { screen: 'Claims', params: { bookingId: item.bookingId } },
      });
      return;
    }
    if (item.type === 'excursion') {
      navigation.navigate('Main', {
        screen: 'Shipments',
        params: { screen: 'TemperatureAnalytics', params: { bookingId: item.bookingId } },
      });
      return;
    }
    navigation.navigate('Main', {
      screen: 'Shipments',
      params: { screen: 'ShipmentDetail', params: { bookingId: item.bookingId } },
    });
  };

  const formatTime = (iso?: string) => {
    if (!iso) return '';
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={ss.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      {/* BRAND HEADER */}
      <View style={[ss.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <View style={ss.headerLeft}>
          <TouchableOpacity
            style={ss.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
          >
            <ChevronLeft color={C.white} />
          </TouchableOpacity>
          <Text style={ss.headerTitle}>Notifications</Text>
        </View>

        {notifications.length > 0 && (
          <View style={ss.countPill}>
            <Text style={ss.countPillText}>{notifications.length} Total</Text>
          </View>
        )}
      </View>

      {/* FILTER TABS */}
      <View style={ss.tabsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={ss.tabsRow}>
          {[
            { key: 'all', label: `All (${counts.all})` },
            { key: 'payments', label: `Payments (${counts.payments})` },
            { key: 'trips', label: `Trips (${counts.trips})` },
            { key: 'alerts', label: `Alerts (${counts.alerts})` },
          ].map((t) => {
            const active = filter === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                style={[ss.tabChip, active && ss.tabChipActive]}
                onPress={() => setFilter(t.key as FilterTab)}
                activeOpacity={0.78}
              >
                <Text style={[ss.tabText, active && ss.tabTextActive]}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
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
          <View style={ss.centerBox}>
            <ActivityIndicator size="large" color={C.primary} />
            <Text style={ss.loadingText}>Loading notifications...</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={ss.emptyCard}>
            <View style={ss.emptyIconRing}>
              <BellEmptyIcon color={C.primary} size={32} />
            </View>
            <Text style={ss.emptyTitle}>All Caught Up</Text>
            <Text style={ss.emptySub}>
              Payment confirmations, driver assignments, temperature alerts, and delivery updates will appear here automatically.
            </Text>
          </View>
        ) : (
          filtered.map((item) => {
            const theme = getTypeTheme(item.type);
            return (
              <TouchableOpacity
                key={item.id}
                style={[ss.notifCard, { borderLeftColor: theme.accent }]}
                onPress={() => handlePressItem(item)}
                activeOpacity={item.bookingId ? 0.82 : 1}
              >
                <NotifTypeIcon type={item.type} />
                <View style={{ flex: 1 }}>
                  <View style={ss.notifTopRow}>
                    <View style={[ss.typeBadge, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                      <Text style={[ss.typeBadgeText, { color: theme.accent }]}>{theme.tag}</Text>
                    </View>
                    <Text style={ss.notifTime}>{formatTime(item.createdAt)}</Text>
                  </View>

                  <Text style={ss.notifTitle}>{item.title}</Text>
                  <Text style={ss.notifMsg}>{item.message}</Text>

                  {item.bookingRef ? (
                    <View style={ss.refRow}>
                      <Text style={ss.notifRef}>{item.bookingRef}</Text>
                      {item.bookingId ? (
                        <Text style={ss.tapHint}>View →</Text>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              </TouchableOpacity>
            );
          })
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
    paddingBottom: 16,
    elevation: 4,
    shadowColor: C.primaryDeep,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '900', color: C.white },
  countPill: {
    backgroundColor: 'rgba(255,212,0,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,212,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countPillText: { fontSize: 11.5, fontWeight: '800', color: C.yellow },

  tabsWrap: {
    backgroundColor: C.white,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  tabsRow: { paddingHorizontal: 16, gap: 8 },
  tabChip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: C.border,
  },
  tabChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  tabText: { fontSize: 13, fontWeight: '700', color: C.muted },
  tabTextActive: { color: C.white, fontWeight: '800' },

  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 44 },
  centerBox: { paddingVertical: 68, alignItems: 'center' },
  loadingText: { fontSize: 14, color: C.muted, marginTop: 12, fontWeight: '600' },

  emptyCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 34,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  emptyIconRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: C.primarySoft,
    borderWidth: 1.5,
    borderColor: C.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: { fontSize: 18, fontWeight: '900', color: C.ink },
  emptySub: {
    fontSize: 13.5,
    color: C.muted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  notifCard: {
    flexDirection: 'row',
    gap: 13,
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 4,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 5,
  },
  typeBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  typeBadgeText: { fontSize: 9.5, fontWeight: '900', letterSpacing: 0.2 },
  notifTime: { fontSize: 11.5, color: C.muted, fontWeight: '600' },
  notifTitle: { fontSize: 15.5, fontWeight: '900', color: C.ink },
  notifMsg: { fontSize: 13.5, color: C.inkSoft, marginTop: 4, lineHeight: 19 },
  refRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  notifRef: { fontSize: 12, fontWeight: '800', color: C.primary },
  tapHint: { fontSize: 12, fontWeight: '800', color: C.blue },
});
