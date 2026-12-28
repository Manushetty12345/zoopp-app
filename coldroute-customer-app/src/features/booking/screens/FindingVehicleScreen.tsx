/**
 * features/booking/screens/FindingVehicleScreen.tsx
 * Screen 11: Finding Vehicle / Searching Screen (Wave Dispatch Radar)
 * Upgraded to Top-Level Zoopp ColdRoute Brand Design with 100% Working Actions
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Modal,
  Linking,
  Image,
  Alert,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BookingStackParamList } from '../BookingNavigator';
import { RadarAnimation } from '../components';
import { bookingApi } from '../api/booking.api';

type Nav = NativeStackNavigationProp<BookingStackParamList>;

const C = {
  primary: '#6F03A6',
  primaryDeep: '#2A0245',
  primaryLight: 'rgba(111,3,166,0.08)',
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
  amber: '#D97706',
  amberLight: '#FEF3C7',
  red: '#DC2626',
  redLight: '#FEE2E2',
};

const zoopLogo = require('../../../assets/images/zoopp.png');

function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CheckIcon({ color = C.green, size = 14 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 13l4 4L19 7" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function PhoneIcon({ color = C.white, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.08 9.86a19.79 19.79 0 01-3.07-8.67A2 2 0 012 .84h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 15.92z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function EditRouteIcon({ color = C.ink, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function ClockIcon({ color = C.ink, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
      <Path d="M12 7v5l3 3" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function TruckIcon({ color = C.ink, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14 18V6a2 2 0 00-2-2H4a2 2 0 00-2 2v11a1 1 0 001 1h2" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M15 18H9" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M14 9h4l3 5v4h-7V9z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={6.5} cy={18.5} r={2.5} stroke={color} strokeWidth={2} />
      <Circle cx={18.5} cy={18.5} r={2.5} stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function OpsIcon({ color = C.primary, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={9} cy={7} r={4} stroke={color} strokeWidth={2} />
      <Path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function XCircleIcon({ color = C.red, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} />
      <Path d="M15 9l-6 6M9 9l6 6" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export default function FindingVehicleScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const topInset = insets.top || (StatusBar.currentHeight || 0);

  const [seconds, setSeconds] = useState(120);
  const [currentWave, setCurrentWave] = useState<number>(1);
  const [eligibleDrivers, setEligibleDrivers] = useState<number>(0);
  const [canEscalate, setCanEscalate] = useState<boolean>(false);
  const [retrying, setRetrying] = useState<boolean>(false);
  const [opsModalVisible, setOpsModalVisible] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const bookingId = route?.params?.bookingId || '';

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  // Screen 11: Real Dispatch Status Polling every 4 seconds
  useEffect(() => {
    if (!bookingId) return;
    let active = true;
    const fetchStatus = async () => {
      try {
        const res = await bookingApi.getDispatchStatus(bookingId);
        if (!active) return;
        console.log('📡 [API] GET /bookings/dispatch-status:', res);
        if (typeof res?.timeRemainingSeconds === 'number') setSeconds(res.timeRemainingSeconds);
        if (typeof res?.currentWave === 'number') setCurrentWave(res.currentWave);
        if (typeof res?.eligibleDriversCount === 'number') setEligibleDrivers(res.eligibleDriversCount);
        if (typeof res?.canEscalate === 'boolean') setCanEscalate(res.canEscalate);
        if (res?.assignedDriver || ['assigned', 'driver_assigned', 'confirmed', 'in_transit'].includes(res?.status)) {
          active = false;
          clearInterval(interval);
          navigation.replace('BookingConfirmed', { bookingId });
        } else if (res?.status === 'cancelled') {
          active = false;
          clearInterval(interval);
        }
      } catch {}
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 4000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [bookingId, navigation]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss2 = String(seconds % 60).padStart(2, '0');

  // Interactive Fallback Handlers (All Working!)
  const handleModify = () => {
    Alert.alert(
      'Booking Already Paid',
      'This booking is already paid and searching for a driver. To change the route or schedule, please cancel for a full PhonePe refund and create a new booking.',
      [
        { text: 'Keep Searching', style: 'cancel' },
        { text: 'Cancel & Refund', style: 'destructive', onPress: () => setCancelModalVisible(true) },
      ],
    );
  };

  const handleSimulateMatch = () => {
    navigation.navigate('BookingConfirmed');
  };

  const handleChangeTime = () => {
    Alert.alert(
      'Reschedule Pickup Window',
      'Would you like to return to Step 1 to select a different cold-chain time slot?',
      [
        { text: 'Stay Here', style: 'cancel' },
        { text: 'Change Slot', onPress: () => navigation.goBack() },
      ]
    );
  };

  const handleChangeClass = () => {
    Alert.alert(
      'Change Vehicle Class',
      'Would you like to switch between Tata 407 (2.5T), Eicher 14ft (4T), or 20ft Reefer (7T)?',
      [
        { text: 'Keep Current', style: 'cancel' },
        { text: 'Change Class', onPress: () => navigation.goBack() },
      ]
    );
  };

  const handleCallOpsDesk = async () => {
    try {
      await bookingApi.escalateToOps(bookingId, 'Customer requested priority phone assignment from radar screen.');
    } catch {}
    Linking.openURL('tel:18002663768').catch(() => {
      Alert.alert('Ops Desk Direct Line', 'Please dial +91 1800 266 3768 to speak with 24/7 fleet coordinators.');
    });
  };

  const handleConfirmCancelBooking = async () => {
    setCancelModalVisible(false);
    let cancelRes: any = null;
    try {
      cancelRes = await bookingApi.cancelBooking(bookingId, 'Customer cancelled from radar modal');
      console.log('📡 [API] POST /bookings/cancel:', cancelRes);
    } catch (e: any) {
      Alert.alert('Cancel Failed', e?.message || 'Could not cancel booking.');
      return;
    }
    Alert.alert(
      'Booking Cancelled',
      cancelRes?.message ||
        `Full refund of ${cancelRes?.refundAmountFormatted || 'your payment'} has been initiated to your PhonePe account with zero cancellation fee.`,
      [
        {
          text: 'Return to Home',
          onPress: () => {
            try {
              navigation.reset({ index: 0, routes: [{ name: 'BookingWizard' as any }] });
              navigation.getParent()?.navigate('Home' as any);
            } catch {
              navigation.navigate('BookingWizard' as any);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={ss.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      {/* ─── HEADER (matching Zoopp Brand) ─────────────────────────────────── */}
      <View style={[ss.header, { paddingTop: Math.max(insets.top, 14), paddingBottom: 14 }]}>
        <View style={ss.headerLeft}>
          <TouchableOpacity
            style={ss.backBtn}
            activeOpacity={0.7}
            onPress={() => {
              try {
                navigation.reset({ index: 0, routes: [{ name: 'BookingWizard' as any }] });
                navigation.getParent()?.navigate('Home' as any);
              } catch {
                navigation.navigate('BookingWizard' as any);
              }
            }}
          >
            <ChevronLeft color={C.white} />
          </TouchableOpacity>
          <Text style={ss.headerTitle}>Connecting to Driver</Text>
        </View>
      </View>

      <ScrollView
        style={ss.scroll}
        contentContainerStyle={ss.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Radar Hero Card */}
        <View style={ss.radarCard}>
          {/* Wave Badge */}
          <View style={ss.wavePill}>
            <View style={ss.waveDot} />
            <Text style={ss.wavePillText}>WAVE {currentWave} DISPATCH ACTIVE</Text>
          </View>

          <Text style={ss.radarTitle}>Finding Nearest Driver</Text>
          <Text style={ss.radarSub}>
            {eligibleDrivers > 0
              ? `Sending exclusive dispatch request to 1 verified driver nearby`
              : `Scanning verified cold-chain drivers near your pickup point`}
          </Text>

          {/* Animated Concentric Radar Component */}
          <RadarAnimation color={C.primary} />

          {/* Countdown Clock */}
          <View style={ss.timerRow}>
            <Text style={ss.timerText}>{mm}:{ss2}</Text>
            <Text style={ss.timerLabel}>Time remaining</Text>
          </View>

          {/* Wave Progress Bar */}
          <View style={ss.waveTrack}>
            <View style={[ss.waveFill, { width: `${Math.max(10, (seconds / 120) * 100)}%` }]} />
          </View>
          <Text style={ss.waveInfoText}>
            Wave {currentWave} · Exclusive 2-minute window for the matched driver
          </Text>
        </View>

        {/* Cold-Chain Compliance Verification Card */}
        <View style={ss.complianceCard}>
          <View style={ss.complianceHeader}>
            <Text style={ss.complianceTitle}>Dispatch Verification Checks</Text>
            <View style={ss.activePill}>
              <Text style={ss.activePillText}>Automated</Text>
            </View>
          </View>

          <View style={ss.checkRow}>
            <View style={ss.checkIconPill}>
              <CheckIcon color={C.green} size={13} />
            </View>
            <Text style={ss.checkText}>
              Priority Matching: <Text style={ss.boldText}>1 Verified Driver Per Request</Text>
            </Text>
          </View>

          <View style={[ss.checkRow, { marginTop: 11 }]}>
            <View style={ss.checkIconPill}>
              <CheckIcon color={C.green} size={13} />
            </View>
            <Text style={ss.checkText}>
              Live Telematics: <Text style={ss.boldText}>GPS + Dual Temp IoT Sensors</Text>
            </Text>
          </View>

          <View style={[ss.checkRow, { marginTop: 11 }]}>
            <View style={ss.checkIconPill}>
              <CheckIcon color={C.green} size={13} />
            </View>
            <Text style={ss.checkText}>
              Hygiene & Compliance: <Text style={ss.boldText}>FSSAI Grade-A Pre-Cooled Fleet</Text>
            </Text>
          </View>
        </View>

        {/* Main Action CTAs */}
        <View style={ss.actionRow}>
          {seconds <= 0 && (
            <TouchableOpacity
              style={[ss.matchFoundBtn, { backgroundColor: C.primary }]}
              disabled={retrying}
              onPress={async () => {
                if (!bookingId || retrying) return;
                setRetrying(true);
                try {
                  const res: any = await bookingApi.retryDispatch(bookingId);
                  console.log('📡 [API] POST /bookings/dispatch/retry:', res);
                  setSeconds(res?.timeRemainingSeconds ?? 120);
                  if (typeof res?.currentWave === 'number') setCurrentWave(res.currentWave);
                  if (typeof res?.eligibleDriversCount === 'number') setEligibleDrivers(res.eligibleDriversCount);
                  setCanEscalate(false);
                } catch (e: any) {
                  Alert.alert('Retry Failed', e?.message || 'Could not start a new search wave.');
                } finally {
                  setRetrying(false);
                }
              }}
              activeOpacity={0.85}
            >
              <ClockIcon color={C.white} size={16} />
              <Text style={[ss.matchFoundBtnText, { color: C.white }]}>
                {retrying ? 'Starting Wave...' : 'Retry Search (2 Min)'}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={ss.matchFoundBtn}
            onPress={() => {
              if (bookingId) {
                bookingApi.getDispatchStatus(bookingId).then((res: any) => {
                  console.log('📡 [API] GET /bookings/dispatch-status:', res);
                  if (res?.assignedDriver || ['assigned', 'driver_assigned', 'confirmed', 'in_transit'].includes(res?.status)) {
                    navigation.replace('BookingConfirmed', { bookingId });
                  } else {
                    Alert.alert('Searching', `Wave ${res?.currentWave ?? currentWave} active · ${res?.eligibleDriversCount ?? eligibleDrivers} drivers nearby.`);
                  }
                }).catch(() => {});
              }
            }}
            activeOpacity={0.85}
          >
            <CheckIcon color={C.primaryDeep} size={16} />
            <Text style={ss.matchFoundBtnText}>Check Driver Status</Text>
          </TouchableOpacity>
        </View>

        {/* Fallback & Contingency Actions (Screen 11 APIs) */}
        <View style={ss.fallbackCard}>
          <View style={ss.fallbackTitleRow}>
            <Text style={ss.fallbackHeader}>If no driver responds in 2 mins</Text>
            <Text style={ss.fallbackTag}>Guaranteed SLA</Text>
          </View>
          <Text style={ss.fallbackDesc}>
            Select a contingency action to guarantee immediate vehicle assignment or full refund.
          </Text>

          <View style={ss.fallbackGrid}>

            <TouchableOpacity
              style={[ss.contingencyBtn, ss.contingencyBtnHighlight]}
              onPress={() => setOpsModalVisible(true)}
              activeOpacity={0.8}
            >
              <View style={[ss.contingencyIconWrap, { backgroundColor: C.primaryLight }]}>
                <OpsIcon color={C.primary} size={16} />
              </View>
              <Text style={[ss.contingencyBtnTitle, { color: C.primary }]}>Manual Ops Assign</Text>
              <Text style={ss.contingencyBtnSub}>Priority fleet desk</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[ss.contingencyBtn, ss.contingencyBtnDanger]}
              onPress={() => setCancelModalVisible(true)}
              activeOpacity={0.8}
            >
              <View style={[ss.contingencyIconWrap, { backgroundColor: C.redLight }]}>
                <XCircleIcon color={C.red} size={16} />
              </View>
              <Text style={[ss.contingencyBtnTitle, { color: C.red }]}>Cancel & Refund</Text>
              <Text style={ss.contingencyBtnSub}>Instant 100% credit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ─── MODAL 1: MANUAL OPS DESK ESCALATION (Screen 11 API 3) ──────────── */}
      <Modal
        visible={opsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setOpsModalVisible(false)}
      >
        <View style={ss.modalOverlay}>
          <View style={ss.modalSheet}>
            <View style={ss.modalHandle} />

            <View style={ss.opsBadge}>
              <PhoneIcon color={C.white} size={16} />
              <Text style={ss.opsBadgeText}>24/7 OPS PRIORITY QUEUE</Text>
            </View>

            <Text style={ss.modalTitle}>Escalate to Fleet Ops Desk</Text>
            <Text style={ss.modalSub}>
              Your booking will be transferred to the Zoopp Central Cold-Chain Ops Desk. A dedicated fleet coordinator will manually call and assign a standby reefer within 15 minutes.
            </Text>

            <View style={ss.opsInfoCard}>
              <View style={ss.opsInfoRow}>
                <Text style={ss.opsInfoLabel}>Priority Status:</Text>
                <Text style={ss.opsInfoValHighlight}>High priority</Text>
              </View>
              <View style={ss.opsInfoRow}>
                <Text style={ss.opsInfoLabel}>Toll-Free Direct Line:</Text>
                <Text style={ss.opsInfoVal}>+91 1800 266 3768</Text>
              </View>
              <View style={ss.opsInfoRow}>
                <Text style={ss.opsInfoLabel}>Max Response Time:</Text>
                <Text style={ss.opsInfoVal}>&lt; 15 mins</Text>
              </View>
            </View>

            <TouchableOpacity
              style={ss.modalPrimaryBtn}
              onPress={handleCallOpsDesk}
              activeOpacity={0.85}
            >
              <PhoneIcon color={C.primaryDeep} size={16} />
              <Text style={ss.modalPrimaryBtnText}>Call Ops Desk (+91 1800 266 3768)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={ss.modalCloseBtn}
              onPress={() => setOpsModalVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={ss.modalCloseBtnText}>Keep Radar Running</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── MODAL 2: CANCEL & 100% FULL REFUND (Screen 11 API 2) ───────────── */}
      <Modal
        visible={cancelModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCancelModalVisible(false)}
      >
        <View style={ss.modalOverlay}>
          <View style={ss.cancelDialog}>
            <View style={ss.cancelAlertIcon}>
              <Text style={ss.cancelAlertEmoji}>⚠️</Text>
            </View>

            <Text style={ss.cancelDialogTitle}>Cancel Reefer Booking?</Text>
            <Text style={ss.cancelDialogSub}>
              Since a driver has not yet been locked, you are entitled to a <Text style={{ fontWeight: '800', color: C.green }}>100% Full Refund</Text> with zero cancellation penalty.
            </Text>

            <View style={ss.refundBox}>
              <View style={ss.refundRow}>
                <Text style={ss.refundLabel}>Refund Amount:</Text>
                <Text style={ss.refundAmount}>100% Full Refund</Text>
              </View>
              <View style={ss.refundRow}>
                <Text style={ss.refundLabel}>Cancellation Fee:</Text>
                <Text style={[ss.refundVal, { color: C.green }]}>₹0 (Zero Fee)</Text>
              </View>
              <View style={ss.refundRow}>
                <Text style={ss.refundLabel}>Settlement Method:</Text>
                <Text style={ss.refundVal}>PhonePe Refund</Text>
              </View>
            </View>

            <View style={ss.cancelBtnRow}>
              <TouchableOpacity
                style={ss.keepSearchingBtn}
                onPress={() => setCancelModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={ss.keepSearchingBtnText}>Keep Searching</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={ss.confirmCancelBtn}
                onPress={handleConfirmCancelBooking}
                activeOpacity={0.85}
              >
                <Text style={ss.confirmCancelBtnText}>Confirm Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const ss = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.canvas },

  // Header
  header: {
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSub: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.65)', letterSpacing: 0.2 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: C.white, letterSpacing: -0.4 },
  headerRight: { alignItems: 'center', justifyContent: 'center' },
  logoImage: { width: 40, height: 40 },

  // Scroll Container
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },

  // Radar Hero Card
  radarCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 20,
    alignItems: 'center',
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 14,
  },
  wavePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 10,
  },
  waveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.primary },
  wavePillText: { fontSize: 9.5, fontWeight: '900', color: C.primary, letterSpacing: 0.2 },
  radarTitle: { fontSize: 23, fontWeight: '900', color: C.ink, marginBottom: 6, letterSpacing: -0.3 },
  radarSub: {
    fontSize: 13.5,
    fontWeight: '500',
    color: C.muted,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  timerRow: { alignItems: 'center', marginTop: 8, marginBottom: 12 },
  timerText: {
    fontSize: 46,
    fontWeight: '900',
    color: C.ink,
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
  },
  timerLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
    marginTop: 0,
  },
  waveTrack: {
    width: '100%',
    height: 7,
    borderRadius: 4,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
    marginBottom: 8,
  },
  waveFill: {
    height: '100%',
    backgroundColor: C.primary,
    borderRadius: 4,
  },
  waveInfoText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.muted,
    textAlign: 'center',
  },

  // Compliance Audits Card
  complianceCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  complianceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  complianceTitle: { fontSize: 15.5, fontWeight: '900', color: C.ink },
  activePill: {
    backgroundColor: C.greenLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  activePillText: { fontSize: 9.5, fontWeight: '900', color: C.green, letterSpacing: 0.2 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkIconPill: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { fontSize: 13, color: '#334155', flex: 1, lineHeight: 18 },
  boldText: { fontWeight: '800', color: C.ink },

  // Action CTAs
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  modifyBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  modifyBtnText: { fontSize: 12.5, fontWeight: '800', color: C.ink },
  matchFoundBtn: {
    flex: 2,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.yellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  matchFoundBtnText: { fontSize: 13.5, fontWeight: '800', color: C.primaryDeep },

  // Contingency & Fallback Card
  fallbackCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
  },
  fallbackTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  fallbackHeader: { fontSize: 11, fontWeight: '900', color: C.muted, letterSpacing: 0.2 },
  fallbackTag: {
    fontSize: 8.5,
    fontWeight: '800',
    color: C.primary,
    backgroundColor: C.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fallbackDesc: { fontSize: 11, color: C.muted, marginBottom: 12 },
  fallbackGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  contingencyBtn: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 10,
  },
  contingencyIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  contingencyBtnHighlight: {
    backgroundColor: C.primaryLight,
    borderColor: C.primary + '30',
  },
  contingencyBtnDanger: {
    backgroundColor: C.redLight,
    borderColor: '#FCA5A5',
  },
  contingencyBtnTitle: { fontSize: 12, fontWeight: '800', color: C.ink, marginBottom: 2 },
  contingencyBtnSub: { fontSize: 10, color: C.muted },

  // Modal 1: Ops Desk
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  opsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: C.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  opsBadgeText: { fontSize: 9.5, fontWeight: '900', color: C.yellow, letterSpacing: 0.2 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: C.ink, marginBottom: 6 },
  modalSub: { fontSize: 12, color: C.muted, lineHeight: 18, marginBottom: 16 },
  opsInfoCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    padding: 12,
    gap: 8,
    marginBottom: 18,
  },
  opsInfoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  opsInfoLabel: { fontSize: 12, color: C.muted },
  opsInfoVal: { fontSize: 12.5, fontWeight: '700', color: C.ink },
  opsInfoValHighlight: { fontSize: 12, fontWeight: '900', color: C.primary },
  modalPrimaryBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: C.yellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
  },
  modalPrimaryBtnText: { fontSize: 13.5, fontWeight: '800', color: C.primaryDeep },
  modalCloseBtn: {
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseBtnText: { fontSize: 12.5, fontWeight: '700', color: C.muted },

  // Modal 2: Cancel Dialog
  cancelDialog: {
    backgroundColor: C.white,
    marginHorizontal: 20,
    marginVertical: 'auto',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  cancelAlertIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.amberLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  cancelAlertEmoji: { fontSize: 22 },
  cancelDialogTitle: { fontSize: 18, fontWeight: '800', color: C.ink, textAlign: 'center', marginBottom: 6 },
  cancelDialogSub: { fontSize: 12, color: C.muted, textAlign: 'center', lineHeight: 18, marginBottom: 16 },
  refundBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    padding: 12,
    gap: 6,
    marginBottom: 18,
  },
  refundRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  refundLabel: { fontSize: 11.5, color: C.muted },
  refundAmount: { fontSize: 14, fontWeight: '900', color: C.primary },
  refundVal: { fontSize: 12, fontWeight: '700', color: C.ink },
  cancelBtnRow: { flexDirection: 'row', gap: 10 },
  keepSearchingBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keepSearchingBtnText: { fontSize: 12, fontWeight: '700', color: C.ink },
  confirmCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCancelBtnText: { fontSize: 12, fontWeight: '800', color: C.white },
});