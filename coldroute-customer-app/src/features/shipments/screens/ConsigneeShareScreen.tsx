/**
 * features/shipments/screens/ConsigneeShareScreen.tsx
 * Screen 15: Consignee e-POD Handover Portal (No App / Login Required)
 * 4-Digit OTP Display, Live Handover Probe vs Chamber Audit, 4 Receiver Outcome Choices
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
  Alert,
  Modal,
  Linking,
  ActivityIndicator,
  Clipboard,
  RefreshControl,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { trackingApi } from '../api/tracking.api';
import { bookingApi } from '../../booking/api/booking.api';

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

const zoopLogo = require('../../../assets/images/zoopp.png');

function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CopyIcon({ color = C.primaryDeep }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path d="M8 4v12a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2h-8a2 2 0 00-2 2z" stroke={color} strokeWidth={2} />
      <Path d="M16 18v2a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h2" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

export default function ConsigneeShareScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const bookingId = route.params?.bookingId || '';

  const [selectedOutcome, setSelectedOutcome] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [shareToken, setShareToken] = useState<string>('');
  const [shareUrl, setShareUrl] = useState<string>('');
  const [deliveryOtp, setDeliveryOtp] = useState<string>('');
  const [otpVerified, setOtpVerified] = useState<boolean>(false);
  const [driverName, setDriverName] = useState<string>('Assigned Driver');
  const [destinationLabel, setDestinationLabel] = useState<string>('Destination Dock');
  const [bookingRefLabel, setBookingRefLabel] = useState<string>('');
  const [probeTemp, setProbeTemp] = useState<string>('Pending IoT');
  const [chamberTemp, setChamberTemp] = useState<string>('Pending IoT');
  const [slaRangeText, setSlaRangeText] = useState<string>('Controlled Cold-Chain SLA');
  const [auditStatusLabel, setAuditStatusLabel] = useState<string>('STANDBY');

  const loadPortalData = useCallback(async () => {
    if (!bookingId) {
      setLoading(false);
      return;
    }
    try {
      const [shareRes, confRes, liveRes, routeRes] = await Promise.allSettled([
        trackingApi.generateConsigneeShareLink(bookingId, {}),
        bookingApi.getBookingConfirmation(bookingId),
        trackingApi.getLiveSnapshot(bookingId),
        trackingApi.getPlannedRoute(bookingId),
      ]);

      let activeToken = '';
      if (shareRes.status === 'fulfilled' && shareRes.value) {
        const sr = shareRes.value;
        activeToken = sr.shareToken || '';
        if (activeToken) setShareToken(activeToken);
        if (sr.shareUrl) setShareUrl(sr.shareUrl);
        if (sr.deliveryOtp) setDeliveryOtp(String(sr.deliveryOtp));
        if (sr.bookingRef) setBookingRefLabel(sr.bookingRef);
      }

      if (activeToken) {
        try {
          const portal = await trackingApi.getConsigneePortal(activeToken);
          if (portal?.deliveryOtp) setDeliveryOtp(String(portal.deliveryOtp));
          if (portal?.otpVerified) setOtpVerified(true);
          if (portal?.driverName) setDriverName(portal.driverName);
          if (portal?.destinationLabel) setDestinationLabel(portal.destinationLabel);
          if (portal?.bookingRef) setBookingRefLabel(portal.bookingRef);
          const audit = portal?.handoverTempAudit;
          if (audit) {
            if (audit.probeTempC != null) {
              const p = Number(audit.probeTempC);
              setProbeTemp(`${p > 0 ? '+' : ''}${p.toFixed(1)}°C`);
            }
            if (audit.chamberTempC != null) {
              const ch = Number(audit.chamberTempC);
              setChamberTemp(`${ch > 0 ? '+' : ''}${ch.toFixed(1)}°C`);
            }
            if (audit.slaMinC != null && audit.slaMaxC != null) {
              setSlaRangeText(`${audit.slaMinC}°C to ${audit.slaMaxC}°C`);
            }
            setAuditStatusLabel(
              audit.status === 'in_spec'
                ? 'IN SPEC ✓'
                : audit.status === 'excursion'
                  ? 'EXCURSION !'
                  : 'PENDING IOT',
            );
          }
        } catch {}
      }

      if (confRes.status === 'fulfilled' && confRes.value) {
        if (confRes.value.driver?.name) setDriverName(confRes.value.driver.name);
        if (confRes.value.bookingNumber) setBookingRefLabel(confRes.value.bookingNumber);
      }

      if (routeRes.status === 'fulfilled' && routeRes.value?.destination) {
        const d = routeRes.value.destination;
        setDestinationLabel(d.address || d.label || 'Destination Dock');
      }

      if (liveRes.status === 'fulfilled' && liveRes.value) {
        const lt = liveRes.value;
        const cTemp = lt?.iot?.primaryGeoTracker?.chamberTempC;
        if (cTemp != null) {
          const n = Number(cTemp);
          setChamberTemp(`${n > 0 ? '+' : ''}${n.toFixed(1)}°C`);
          setProbeTemp(`${n > 0 ? '+' : ''}${n.toFixed(1)}°C`);
        }
        if (lt?.tempSla?.label) setSlaRangeText(lt.tempSla.label);
      }
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadPortalData();
    setRefreshing(false);
  }, [loadPortalData]);

  const confirmAndSubmitOutcome = (
    outcome: 'full_acceptance' | 'partial_acceptance' | 'excursion_claim' | 'full_rejection',
    title: string,
    summary: string,
  ) => {
    if (!shareToken) {
      Alert.alert('Not Ready', 'Please wait for the portal link to finish loading.');
      return;
    }
    Alert.alert(
      `Confirm ${title}`,
      summary,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm & Sign e-POD',
          onPress: async () => {
            try {
              const res: any = await trackingApi.submitReceiverOutcome(shareToken, {
                outcome,
                otpVerified: true,
              });
              setSelectedOutcome(outcome);
              if (outcome === 'full_acceptance') {
                Alert.alert('e-POD Recorded ✓', 'Delivery marked complete.', [
                  { text: 'Done', style: 'cancel' },
                  {
                    text: 'Rate Trip ★',
                    onPress: () => navigation.replace('RateTrip', { bookingId }),
                  },
                ]);
              } else if (outcome === 'partial_acceptance') {
                Alert.alert(
                  'Partial Delivery Recorded',
                  'Good cartons accepted. You can file a shortage/damage claim if needed.',
                  [
                    { text: 'Done', style: 'cancel' },
                    {
                      text: 'File Claim',
                      onPress: () => navigation.replace('Claims', { bookingId }),
                    },
                  ],
                );
              } else if (outcome === 'excursion_claim') {
                Alert.alert(
                  'Excursion Logged',
                  'Shipment flagged for temperature excursion. Proceed to Claims to submit claim details.',
                  [
                    { text: 'Later', style: 'cancel' },
                    {
                      text: 'Open Claims',
                      onPress: () => navigation.replace('Claims', { bookingId }),
                    },
                  ],
                );
              } else {
                const ticketLine = res?.escalationTicketCode
                  ? `\nOperations Ticket: ${res.escalationTicketCode}`
                  : '';
                Alert.alert(
                  'Full Rejection Escalated',
                  `Cargo refused at dock and 24/7 Operations alerted.${ticketLine}`,
                  [
                    { text: 'Close', style: 'cancel' },
                    {
                      text: 'Resolve Delivery',
                      onPress: () => navigation.replace('DeliveryProof', { bookingId }),
                    },
                    {
                      text: 'File Claim',
                      onPress: () => navigation.replace('Claims', { bookingId }),
                    },
                  ],
                );
              }
            } catch (e: any) {
              Alert.alert('Submission Failed', e?.message || 'Could not record delivery outcome.');
            }
          },
        },
      ],
    );
  };

  const displayShareUrl = shareUrl || 'Generating portal link...';

  const copyToClipboard = () => {
    if (!shareUrl) return;
    Clipboard.setString(shareUrl);
    setCopied(true);
    Alert.alert('Link Copied', `Consignee portal link copied to clipboard:\n${shareUrl}`);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsapp = () => {
    const msg = `Zoopp Consignee Handover (${bookingRefLabel || bookingId})\nOpen link to view Delivery OTP & temperature audit:\n${shareUrl}`;
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(msg)}`).catch(() => {
      Alert.alert('WhatsApp Not Installed', msg);
    });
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
          <Text style={ss.headerTitle}>Delivery Handover</Text>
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
        {/* SECTION HEADER (HOMESCREEN STYLE) */}
        <View style={ss.welcomeRow}>
          <View>
            <Text style={ss.welcomeLabel}>Consignment handover</Text>
            <Text style={ss.welcomeName}>Delivery OTP & Audit</Text>
          </View>
          <View style={ss.liveStatusPill}>
            <View style={ss.livePulseDot} />
            <Text style={ss.liveStatusText}>Active at Bay</Text>
          </View>
        </View>

        {/* 4-DIGIT DELIVERY OTP HERO CARD */}
        <View style={ss.otpCard}>
          <Text style={ss.otpLabel}>Delivery confirmation OTP</Text>
          <Text style={ss.otpSubLabel}>
            Share this 4-digit code with Driver {driverName} upon inspection
          </Text>

          <View style={ss.otpBox}>
            {loading && !deliveryOtp ? (
              <ActivityIndicator size="small" color={C.primary} />
            ) : (
              <Text style={ss.otpNumber}>
                {deliveryOtp ? deliveryOtp.split('').join(' ') : '• • • •'}
              </Text>
            )}
          </View>

          {otpVerified ? (
            <View
              style={{
                backgroundColor: C.greenLight,
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: 12,
                marginBottom: 8,
              }}
            >
              <Text style={{ fontSize: 11.5, fontWeight: '800', color: C.green }}>
                OTP Used · Handover Verified ✓
              </Text>
            </View>
          ) : null}

          <Text style={ss.otpDockLabel} numberOfLines={3}>
            Valid for {destinationLabel}
          </Text>
          {!otpVerified ? (
            <Text style={{ fontSize: 12, color: C.muted, textAlign: 'center', marginTop: 8, lineHeight: 17 }}>
              Once the driver enters this OTP at delivery, receiver delivery outcome options will unlock below.
            </Text>
          ) : null}
        </View>

        {/* SHARE LINK ACTIONS */}
        <View style={ss.shareCard}>
          <Text style={ss.shareLabel}>IF RECEIVER IS DIFFERENT, SHARE THIS LINK</Text>
          <View style={ss.urlRow}>
            <Text style={ss.urlText} numberOfLines={1}>
              {displayShareUrl}
            </Text>
            <TouchableOpacity style={ss.copyBtn} onPress={copyToClipboard} activeOpacity={0.8}>
              <CopyIcon color={C.primaryDeep} />
              <Text style={ss.copyBtnText}>{copied ? 'Copied!' : 'Copy'}</Text>
            </TouchableOpacity>
          </View>

          <View style={ss.shareActionRow}>
            <TouchableOpacity style={ss.btnWhatsapp} onPress={shareWhatsapp} activeOpacity={0.85}>
              <Text style={ss.btnWhatsappText}>Share via WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* HANDOVER TEMPERATURE AUDIT ROW */}
        <View style={ss.auditCard}>
          <View style={ss.auditHeader}>
            <Text style={ss.auditTitle}>Handover temperature audit</Text>
            <View style={ss.auditStatusPill}>
              <Text style={ss.auditStatusText}>{auditStatusLabel}</Text>
            </View>
          </View>

          <View style={ss.auditGrid}>
            <View style={ss.auditBox}>
              <Text style={ss.auditBoxLabel}>Handover probe reading</Text>
              <Text style={ss.auditBoxValBlue}>{probeTemp}</Text>
              <Text style={ss.auditBoxSub}>Dock calibrated probe</Text>
            </View>
            <View style={ss.auditBox}>
              <Text style={ss.auditBoxLabel}>Chamber sensor reading</Text>
              <Text style={ss.auditBoxValTeal}>{chamberTemp}</Text>
              <Text style={ss.auditBoxSub}>GeoTracker BLE Sensor</Text>
            </View>
          </View>

          <View style={ss.auditFooter}>
            <Text style={ss.auditFooterText}>
              SLA Requirement: <Text style={{ fontWeight: '800' }}>{slaRangeText}</Text>
            </Text>
          </View>
        </View>

        {/* 4 MANDATORY RECEIVER OUTCOME TILES (UNLOCKED AFTER DRIVER VERIFIES OTP) */}
        {otpVerified && (
          <View style={ss.card}>
          <Text style={ss.outcomeHeaderTitle}>Select Receiver Delivery Outcome</Text>
          <Text style={ss.outcomeHeaderSub}>
            Only tap below if you are the receiver inspecting cargo at the dock:
          </Text>

          <View style={ss.outcomeGrid}>
            {/* FULL ACCEPTANCE */}
            <TouchableOpacity
              style={[
                ss.outcomeTile,
                ss.tileAccept,
                selectedOutcome === 'full_acceptance' && ss.tileSelected,
              ]}
              onPress={() =>
                confirmAndSubmitOutcome(
                  'full_acceptance',
                  'Full Acceptance',
                  '100% cartons received in good condition at delivery dock.',
                )
              }
              activeOpacity={0.8}
            >
              <Text style={ss.outcomeTileIcon}>✅</Text>
              <Text style={ss.outcomeTileTitle}>Full Acceptance</Text>
              <Text style={ss.outcomeTileDesc}>100% cargo in good condition</Text>
            </TouchableOpacity>

            {/* REPORT ISSUE / CLAIM */}
            <TouchableOpacity
              style={[
                ss.outcomeTile,
                ss.tileExcursion,
                selectedOutcome === 'excursion_claim' && ss.tileSelected,
              ]}
              onPress={() =>
                confirmAndSubmitOutcome(
                  'excursion_claim',
                  'Report Issue / Claim',
                  'Report damage, shortage, or temperature issue and open Claims.',
                )
              }
              activeOpacity={0.8}
            >
              <Text style={ss.outcomeTileIcon}>⚠️</Text>
              <Text style={ss.outcomeTileTitle}>Report Issue / Claim</Text>
              <Text style={ss.outcomeTileDesc}>Damage, shortage, or temp issue</Text>
            </TouchableOpacity>
          </View>
        </View>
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

  scroll: { flex: 1 },
  content: { padding: 18, paddingBottom: 90 },

  // HOMESCREEN STYLE WELCOME ROW
  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  welcomeLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.2,
    color: '#0284C7',
    textTransform: 'uppercase',
  },
  welcomeName: {
    fontSize: 18,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.3,
    marginTop: 1,
  },
  liveStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 6,
  },
  livePulseDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
  },
  liveStatusText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#047857',
  },

  // OTP HERO
  otpCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  otpLabel: {
    fontSize: 11.5,
    fontWeight: '900',
    color: C.primary,
    letterSpacing: 0.2,
  },
  otpSubLabel: {
    fontSize: 13,
    color: C.muted,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 16,
    lineHeight: 19,
  },
  otpBox: {
    backgroundColor: '#FAF5FF',
    borderWidth: 2,
    borderColor: C.primary,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  otpNumber: {
    fontSize: 40,
    fontWeight: '900',
    color: C.primaryDeep,
    letterSpacing: 10,
  },
  otpDockLabel: {
    fontSize: 12.5,
    color: C.ink,
    marginTop: 14,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
  },

  // SHARE CARD
  shareCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  shareLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
    marginBottom: 10,
  },
  urlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingLeft: 12,
    paddingRight: 5,
    paddingVertical: 5,
  },
  urlText: {
    flex: 1,
    fontSize: 13,
    color: C.ink,
    fontWeight: '600',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.yellow,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    gap: 5,
  },
  copyBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: C.primaryDeep,
  },
  shareActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  btnWhatsapp: {
    flex: 2,
    backgroundColor: '#25D366',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  btnWhatsappText: {
    fontSize: 14,
    fontWeight: '800',
    color: C.white,
  },
  btnSms: {
    flex: 1,
    backgroundColor: 'rgba(111,3,166,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(111,3,166,0.2)',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  btnSmsText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.primary,
  },

  // AUDIT CARD
  auditCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  auditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  auditTitle: {
    fontSize: 12.5,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: 0.2,
  },
  auditStatusPill: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  auditStatusText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#059669',
  },
  auditGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  auditBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 12,
  },
  auditBoxLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.muted,
  },
  auditBoxValBlue: {
    fontSize: 24,
    fontWeight: '900',
    color: C.blue,
    marginTop: 4,
  },
  auditBoxValTeal: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0D9488',
    marginTop: 4,
  },
  auditBoxSub: {
    fontSize: 11,
    color: C.muted,
    marginTop: 2,
  },
  auditFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  auditFooterText: {
    fontSize: 12,
    color: C.muted,
  },

  // OUTCOME TILES
  card: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  outcomeHeaderTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: C.ink,
  },
  outcomeHeaderSub: {
    fontSize: 12.5,
    color: C.muted,
    marginTop: 3,
    marginBottom: 14,
    lineHeight: 18,
  },
  outcomeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  outcomeTile: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    alignItems: 'center',
    textAlign: 'center',
  },
  tileAccept: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
  tilePartial: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  tileExcursion: { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
  tileReject: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  tileSelected: {
    borderWidth: 2.5,
    borderColor: C.primary,
  },
  outcomeTileIcon: { fontSize: 28, marginBottom: 6 },
  outcomeTileTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: C.ink,
    textAlign: 'center',
  },
  outcomeTileDesc: {
    fontSize: 9.5,
    color: C.muted,
    marginTop: 2,
    textAlign: 'center',
  },
});
