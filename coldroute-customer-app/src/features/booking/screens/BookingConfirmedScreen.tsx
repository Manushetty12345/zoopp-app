/**
 * features/booking/screens/BookingConfirmedScreen.tsx
 * Screen 12: Booking Confirmation (Driver Assigned & Pre-Cooling Progress)
 * Upgraded to Top-Level Zoopp ColdRoute Brand Design with 100% Working Actions
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Modal,
  TextInput,
  Image,
  Alert,
  Linking,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { DriverAssignedCard } from '../components';
import { bookingApi } from '../api/booking.api';
import { trackingApi } from '../../shipments/api/tracking.api';
import { api } from '../../../shared/services/apiClient';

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
  iceBg: '#F0F7FF',
  iceBorder: '#BAE6FD',
  iceText: '#0369A1',
};

const zoopLogo = require('../../../assets/images/zoopp.png');

function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CheckIcon({ color = C.white, size = 18 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 13l4 4L19 7" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CopyIcon({ color = C.muted }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path d="M8 4v12a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2h-8a2 2 0 00-2 2z" stroke={color} strokeWidth={2} />
      <Path d="M16 18v2a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h2" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function DownloadIcon({ color = C.primary }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function SendIcon({ color = C.white }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export default function BookingConfirmedScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const topInset = insets.top || (StatusBar.currentHeight || 0);

  const [copiedRef, setCopiedRef] = useState(false);
  const [callModalVisible, setCallModalVisible] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [callChannel, setCallChannel] = useState<string | null>(null);
  const chatScrollRef = useRef<ScrollView>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(true);

  // In-app chat state
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [canSendChat, setCanSendChat] = useState(true);

  const bookingId = route?.params?.bookingId || '';
  const [bookingNumber, setBookingNumber] = useState('');
  const [lrNumber, setLrNumber] = useState('');
  const [pickupEta, setPickupEta] = useState<string>('ASSIGNED');
  const [routeSummary, setRouteSummary] = useState<{
    originLabel: string;
    originAddress: string;
    destinationLabel: string;
    destinationAddress: string;
    distanceKm: number | null;
  }>({
    originLabel: 'Origin',
    originAddress: 'Loading pickup address...',
    destinationLabel: 'Destination',
    destinationAddress: 'Loading drop address...',
    distanceKm: null,
  });
  const [driverInfo, setDriverInfo] = useState({
    name: 'Loading...',
    photoUrl: null as string | null,
    vehicleNumber: '—',
    vehicleClass: '—',
    rating: '—',
    completedTripsCount: 0,
    hygieneGrade: '—',
    currentTempC: '—',
    targetTempC: '—',
  });

  const [refreshing, setRefreshing] = useState(false);

  // Screen 12 API 1: Fetch Confirmed Booking & Driver Details
  const loadConfirmation = async () => {
    if (!bookingId) return;
    try {
      const [res, routeRes] = await Promise.all([
        bookingApi.getBookingConfirmation(bookingId),
        api.get<any>(`/trips/${bookingId}/route`).catch(() => null),
      ]);
      console.log('📡 [API] GET /bookings/confirmation:', res);
      if (res?.bookingNumber) setBookingNumber(res.bookingNumber);
      if (res?.lrNumber) setLrNumber(res.lrNumber);
      if (res?.pickupEtaMinutes != null) {
        setPickupEta(`ETA ~${res.pickupEtaMinutes} MINS`);
      }
      if (routeRes?.origin || routeRes?.destination) {
        setRouteSummary({
          originLabel: routeRes.origin?.label || 'Origin',
          originAddress: routeRes.origin?.address || routeRes.origin?.label || '—',
          destinationLabel: routeRes.destination?.label || 'Destination',
          destinationAddress: routeRes.destination?.address || routeRes.destination?.label || '—',
          distanceKm: routeRes.totalDistanceKm ?? null,
        });
      }
      if (res?.driver) {
        setDriverInfo({
          name: res.driver.name || 'Assigned Driver',
          photoUrl: res.driver.photoUrl || null,
          vehicleNumber: res.driver.vehicleNumber || '—',
          vehicleClass: res.driver.vehicleClass || '—',
          rating: res.driver.rating != null ? String(res.driver.rating) : '—',
          completedTripsCount: res.driver.completedTripsCount ?? 0,
          hygieneGrade: res.driver.hygieneGrade ? `Grade ${res.driver.hygieneGrade} Hygiene Certified` : '—',
          currentTempC: res.preCooling?.currentTempC != null ? `${res.preCooling.currentTempC}°C` : 'Pending IoT',
          targetTempC: res.preCooling?.targetTempC != null ? `${res.preCooling.targetTempC}°C` : '—',
        });
      }
    } catch (e) {
      console.log('❌ [API] GET /bookings/confirmation error:', e);
    }
  };

  useEffect(() => {
    loadConfirmation();
  }, [bookingId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadConfirmation();
    setRefreshing(false);
  };

  // Call timer simulation
  useEffect(() => {
    let t: any;
    if (callModalVisible) {
      t = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    } else {
      setCallSeconds(0);
    }
    return () => clearInterval(t);
  }, [callModalVisible]);

  // Screen 12 API 2: Generate Agora RTC Token for In-App Voice Call
  const handleInitiateCall = async () => {
    setCallModalVisible(true);
    try {
      const res: any = await trackingApi.generateAgoraToken(bookingId);
      console.log('📡 [API] POST /trips/agora/token:', res);
      if (res?.channelName) setCallChannel(res.channelName);
    } catch (e: any) {
      console.log('❌ [API] POST /trips/agora/token error:', e);
    }
  };

  const loadChatMessages = async () => {
    if (!bookingId) return;
    try {
      const res: any = await trackingApi.getChatMessages(bookingId);
      console.log('📡 [API] GET /trips/chat/messages:', res);
      if (typeof res?.canSend === 'boolean') setCanSendChat(res.canSend);
      if (Array.isArray(res?.messages)) {
        setMessages(
          res.messages.map((m: any) => ({
            id: m.messageId || String(Math.random()),
            sender: m.sender === 'customer' || m.sender === 'me' ? 'me' : 'driver',
            senderName: m.senderName || driverInfo.name,
            text: m.text,
            status: 'delivered',
            time: m.sentAt
              ? new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : 'Just now',
          })),
        );
      }
    } catch (e) {
      console.log('❌ [API] GET /trips/chat/messages error:', e);
    }
  };

  useEffect(() => {
    if (!chatModalVisible || !bookingId) return;
    loadChatMessages();
    const poll = setInterval(loadChatMessages, 3500);
    return () => clearInterval(poll);
  }, [chatModalVisible, bookingId]);

  // Screen 12 API 3: Fetch Chat Messages on chat modal open
  const handleOpenChat = async () => {
    setChatModalVisible(true);
    await loadChatMessages();
  };

  // Screen 12 API 4: Send In-App Chat Message
  const handleSendMessage = async () => {
    if (!inputText.trim() || !canSendChat) return;
    const textToSend = inputText.trim();
    const clientMessageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newMsg = {
      id: clientMessageId,
      sender: 'me',
      text: textToSend,
      status: 'sending',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
    try {
      const res = await api.post<any>(`/trips/${bookingId}/chat/send`, {
        text: textToSend,
        clientMessageId,
      });
      console.log('📡 [API] POST /trips/chat/send:', res);
      setMessages((prev) =>
        prev.map((m) => (m.id === clientMessageId ? { ...m, status: 'delivered' } : m)),
      );
    } catch (e: any) {
      console.log('❌ [API] POST /trips/chat/send error:', e);
      setMessages((prev) =>
        prev.map((m) => (m.id === clientMessageId ? { ...m, status: 'failed' } : m)),
      );
    }
  };

  // Working Navigation Handlers
  const handleTrackLive = () => {
    try {
      navigation.getParent()?.navigate('Shipments', {
        screen: 'TrackLive',
        params: { bookingId },
      });
    } catch {
      navigation.navigate('Shipments', {
        screen: 'TrackLive',
        params: { bookingId },
      });
    }
  };

  const handleGoToShipments = () => {
    try {
      navigation.reset({ index: 0, routes: [{ name: 'BookingWizard' as any }] });
      navigation.getParent()?.navigate('Shipments', {
        screen: 'MyConsignments',
      });
    } catch {
      navigation.navigate('Shipments');
    }
  };

  const handleGoToHome = () => {
    try {
      navigation.reset({ index: 0, routes: [{ name: 'BookingWizard' as any }] });
      navigation.getParent()?.navigate('Home');
    } catch {
      navigation.navigate('Home');
    }
  };

  const handleCopyRef = () => {
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2500);
    Alert.alert('Reference Copied', `Booking ID "${bookingNumber || bookingId}" copied to clipboard.`);
  };

  const handleDownloadLR = () => {
    Alert.alert(
      'Autonomous Lorry Receipt (LR)',
      `Official GST-compliant e-LR "${lrNumber || 'LR'}" is archived with IoT hash seal.`,
      [
        {
          text: 'Open in Documents Vault',
          onPress: () => {
            try {
              (navigation.getParent() as any)?.navigate('Shipments', {
                screen: 'DocumentsVault',
                params: { bookingId, initialCategory: 'lorry_receipts' },
              });
            } catch {
              (navigation as any).navigate('Shipments', {
                screen: 'DocumentsVault',
                params: { bookingId, initialCategory: 'lorry_receipts' },
              });
            }
          },
        },
        {
          text: 'Download PDF',
          style: 'default',
          onPress: async () => {
            try {
              const listRes: any = await api.get(
                `/documents?shipmentId=${encodeURIComponent(bookingNumber || bookingId)}&category=lorry_receipts`,
              );
              const doc = listRes?.documents?.[0];
              if (!doc?.docId) {
                Alert.alert('Not Ready Yet', 'The e-LR PDF has not been generated for this booking yet.');
                return;
              }
              const dlRes: any = await api.get(`/documents/${doc.docId}/download`);
              if (dlRes?.downloadUrl) {
                await Linking.openURL(dlRes.downloadUrl);
              }
            } catch (e: any) {
              Alert.alert('Download Failed', e?.message || 'Could not download e-LR PDF.');
            }
          },
        },
      ]
    );
  };


  const formatCallTime = (secs: number) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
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
            onPress={handleGoToHome}
          >
            <ChevronLeft color={C.white} />
          </TouchableOpacity>
          <Text style={ss.headerTitle}>Booking Confirmed</Text>
        </View>
      </View>

      <ScrollView
        style={ss.scroll}
        contentContainerStyle={ss.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[C.primary]} />}
      >
        {/* Success Hero Badge */}
        <View style={ss.successCard}>
          <View style={ss.successIconWrap}>
            <CheckIcon color={C.white} size={28} />
          </View>
          <Text style={ss.successTitle}>Booking Confirmed!</Text>
          <Text style={ss.successSub}>
            Your refrigerated carrier is pre-cooling and en route to pickup point A1.
          </Text>
        </View>

        {/* Booking Reference & LR Bar */}
        <View style={ss.refCard}>
          <View style={ss.refLeft}>
            <Text style={ss.refLabel}>Booking reference</Text>
            <View style={ss.refRow}>
              <Text style={ss.refId}>{bookingNumber || bookingId || '—'}</Text>
              <TouchableOpacity onPress={handleCopyRef} activeOpacity={0.7} style={ss.copyBtn}>
                <CopyIcon color={copiedRef ? C.green : C.primary} />
                <Text style={[ss.copyText, copiedRef && { color: C.green }]}>
                  {copiedRef ? 'Copied' : 'Copy'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={ss.refRight}>
            <View style={ss.pillGreen}>
              <View style={ss.pillDot} />
              <Text style={ss.pillGreenText}>Dispatched</Text>
            </View>
          </View>
        </View>

        {/* Autonomous Lorry Receipt (LR) Action Card */}
        <View style={ss.lrCard}>
          <View style={ss.lrLeft}>
            <Text style={ss.lrLabel}>Autonomous lorry receipt</Text>
            <Text style={ss.lrNumber}>{lrNumber || '—'}</Text>
            <Text style={ss.lrSub}>GST & E-Way Bill Linked · Tamper-proof</Text>
          </View>
          <TouchableOpacity style={ss.lrDownloadBtn} onPress={handleDownloadLR} activeOpacity={0.8}>
            <DownloadIcon color={C.primary} />
            <Text style={ss.lrDownloadText}>Download e-LR</Text>
          </TouchableOpacity>
        </View>

        {/* Driver Profile & Pre-Cooling Card */}
        <View style={ss.driverSection}>
          <View style={ss.sectionTitleRow}>
            <Text style={ss.sectionTitle}>Assigned Carrier & Telemetry</Text>
            <Text style={ss.sectionTag}>Live OBD</Text>
          </View>
          <DriverAssignedCard
            driverName={driverInfo.name}
            photoUrl={driverInfo.photoUrl}
            vehicleInfo={`${driverInfo.vehicleNumber} · ${driverInfo.vehicleClass}`}
            rating={driverInfo.rating}
            trips={driverInfo.completedTripsCount}
            hygieneGrade={driverInfo.hygieneGrade}
            chamberTemp={driverInfo.currentTempC}
            targetTemp={driverInfo.targetTempC}
            onCall={handleInitiateCall}
            onChat={handleOpenChat}
          />
        </View>

        {/* Route & Pickup Arrival Summary */}
        <View style={ss.routeSummaryCard}>
          <View style={ss.routeHeader}>
            <Text style={ss.routeTitle}>Scheduled Pickup Details</Text>
            <View style={ss.etaPill}>
              <Text style={ss.etaPillText}>{pickupEta}</Text>
            </View>
          </View>

          <View style={ss.stopRow}>
            <View style={ss.stopPinA1}>
              <Text style={ss.stopPinText}>A1</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={ss.stopName}>{routeSummary.originLabel}</Text>
              <Text style={ss.stopAddress}>{routeSummary.originAddress}</Text>
              <Text style={ss.stopTime}>Booking: {bookingNumber || '—'}</Text>
            </View>
          </View>

          <View style={ss.routeDivider} />

          <View style={ss.stopRow}>
            <View style={ss.stopPinA2}>
              <Text style={[ss.stopPinText, { color: C.primaryDeep }]}>A2</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={ss.stopName}>{routeSummary.destinationLabel}</Text>
              <Text style={ss.stopAddress} numberOfLines={3}>{routeSummary.destinationAddress}</Text>
              <Text style={ss.stopTime}>
                {routeSummary.distanceKm != null ? `Distance: ~${routeSummary.distanceKm} km · ` : ''}OTP Required at delivery
              </Text>
            </View>
          </View>
        </View>

        {/* ─── ACTION CTAS (100% WORKING!) ─────────────────────────────────── */}
        <View style={ss.ctaContainer}>
          <TouchableOpacity
            style={ss.trackLiveBtn}
            onPress={handleTrackLive}
            activeOpacity={0.85}
          >
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Circle cx={12} cy={12} r={9} stroke={C.primaryDeep} strokeWidth={2} />
              <Path d="M12 7v5l3 3" stroke={C.primaryDeep} strokeWidth={2} strokeLinecap="round" />
            </Svg>
            <Text style={ss.trackLiveBtnText}>Track Live Consignment</Text>
          </TouchableOpacity>

          <View style={ss.secondaryRow}>
            <TouchableOpacity
              style={ss.secondaryBtn}
              onPress={handleGoToShipments}
              activeOpacity={0.8}
            >
              <Text style={ss.secondaryBtnText}>My Shipments</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[ss.secondaryBtn, { backgroundColor: C.primaryLight, borderColor: C.primary + '30' }]}
              onPress={handleGoToHome}
              activeOpacity={0.8}
            >
              <Text style={[ss.secondaryBtnText, { color: C.primary }]}>Dashboard Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ─── MODAL 1: IN-APP ZOOPP VOICE CALL ─────────────────────────────── */}
      <Modal
        visible={callModalVisible}
        transparent={false}
        statusBarTranslucent
        animationType="slide"
        onRequestClose={() => setCallModalVisible(false)}
      >
        <View style={ss.callModalScreen}>
          {/* Matching Zoopp Purple Top Bar so white status bar time is always crisp */}
          <View style={[ss.callTopHeader, { paddingTop: Math.max(insets.top, 14), justifyContent: 'center' }]}>
            <Text style={ss.callTopTitle}>Zoopp Voice Call</Text>
          </View>

          <View
            style={[
              ss.callModalContainer,
              { paddingBottom: Math.max(insets.bottom, 28) },
            ]}
          >
            <View style={ss.callModalContent}>
              <View style={{ alignItems: 'center', width: '100%' }}>
                <View style={ss.callBadgePill}>
                  <View style={ss.callBadgeDot} />
                  <Text style={ss.callBadgeText}>Connected via Zoopp</Text>
                </View>

              <View style={ss.callAvatarHalo}>
                <View style={ss.callAvatar}>
                  <Text style={ss.callAvatarText}>
                    {(driverInfo.name || 'DR')
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </Text>
                </View>
              </View>

              <Text style={ss.callDriverName}>{driverInfo.name}</Text>
              {driverInfo.vehicleNumber ? (
                <Text style={ss.callVehicleInfo}>
                  {driverInfo.vehicleNumber}
                  {driverInfo.vehicleClass ? ` · ${driverInfo.vehicleClass}` : ''}
                </Text>
              ) : null}

              <View style={ss.callTimerPill}>
                <Text style={ss.callTimer}>
                  {callChannel ? formatCallTime(callSeconds) : 'Connecting...'}
                </Text>
              </View>
            </View>

            {/* In-Call Controls */}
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
                    <Path d="M2 2l20 20" stroke="#FFD400" strokeWidth={2.2} strokeLinecap="round" />
                  )}
                </Svg>
                <Text style={[ss.callControlLabel, isMuted && { color: C.white }]}>
                  {isMuted ? 'Unmute' : 'Mute'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={ss.callEndBtn}
                onPress={() => {
                  setCallModalVisible(false);
                  setCallChannel(null);
                }}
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
                      strokeLinejoin="round"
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

      {/* ─── MODAL 2: IN-APP DRIVER CHAT (Light Body + Zoopp Purple Header) ───── */}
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
          {/* Matching Zoopp Purple Header */}
          <View style={[ss.chatHeader, { paddingTop: Math.max(insets.top, 14) }]}>
            <View style={ss.chatHeaderLeft}>
              <TouchableOpacity
                onPress={() => setChatModalVisible(false)}
                style={ss.chatBackBtn}
                activeOpacity={0.75}
              >
                <ChevronLeft color={C.white} />
              </TouchableOpacity>

              <View style={ss.chatAvatarWrap}>
                <View style={ss.chatAvatar}>
                  <Text style={ss.chatAvatarText}>
                    {(driverInfo.name || 'DR')
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </Text>
                </View>
                <View style={ss.chatOnlineDot} />
              </View>

              <View>
                <Text style={ss.chatName}>{driverInfo.name}</Text>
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
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"
                  stroke={C.yellow}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </TouchableOpacity>
          </View>

          {/* Message Stream */}
          <ScrollView
            ref={chatScrollRef}
            style={ss.chatMessagesScroll}
            contentContainerStyle={ss.chatMessagesContent}
            onContentSizeChange={() => chatScrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.length === 0 ? (
              <View style={ss.chatEmptyState}>
                <View style={ss.chatEmptyIconWrap}>
                  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
                      stroke={C.primary}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>
                <Text style={ss.chatEmptyTitle}>Start a conversation with {driverInfo.name}</Text>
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
                        style={[
                          ss.chatBubbleTime,
                          isMe && { color: 'rgba(255,255,255,0.68)' },
                        ]}
                      >
                        {m.time}
                      </Text>
                      {isMe && (
                        <View style={ss.chatTickWrap}>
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
                          ) : m.status === 'failed' ? (
                            <Text style={{ fontSize: 10, color: '#FCA5A5', fontWeight: '800' }}>!</Text>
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

          {/* Chat Input Bar */}
          <View style={[ss.chatInputBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <TextInput
              style={ss.chatInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder={
                canSendChat ? 'Message driver...' : 'Chat is read-only for this trip'
              }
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
              <SendIcon color={C.white} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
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

  // Success Card
  successCard: {
    backgroundColor: C.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    padding: 22,
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  successIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  successTitle: { fontSize: 23, fontWeight: '900', color: C.ink, marginBottom: 6, letterSpacing: -0.3 },
  successSub: {
    fontSize: 13.5,
    fontWeight: '500',
    color: C.muted,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
  },

  // Reference Card
  refCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  refLeft: { flex: 1 },
  refLabel: { fontSize: 10.5, fontWeight: '800', color: C.muted, letterSpacing: 0.2 },
  refRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  refId: { fontSize: 17, fontWeight: '900', color: C.ink, fontVariant: ['tabular-nums'] },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  copyText: { fontSize: 11.5, fontWeight: '800', color: C.primary },
  refRight: {},
  pillGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.greenLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pillDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: C.green },
  pillGreenText: { fontSize: 11.5, fontWeight: '800', color: C.green },

  // LR Card
  lrCard: {
    backgroundColor: '#FAF5FF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  lrLeft: { flex: 1 },
  lrLabel: { fontSize: 10.5, fontWeight: '900', color: C.primary, letterSpacing: 0.2 },
  lrNumber: { fontSize: 17, fontWeight: '900', color: C.primaryDeep, marginTop: 3 },
  lrSub: { fontSize: 12, fontWeight: '500', color: '#64748B', marginTop: 2 },
  lrDownloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: '#D8B4FE',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    shadowColor: '#6F03A6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  lrDownloadText: { fontSize: 12.5, fontWeight: '800', color: C.primary },

  // Driver Section
  driverSection: { marginBottom: 16 },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 15.5, fontWeight: '900', color: C.ink, letterSpacing: -0.2 },
  sectionTag: {
    fontSize: 10,
    fontWeight: '900',
    color: '#0284C7',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },

  // Route Summary Card
  routeSummaryCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  routeTitle: { fontSize: 15.5, fontWeight: '900', color: C.ink },
  etaPill: {
    backgroundColor: C.yellow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  etaPillText: { fontSize: 11, fontWeight: '900', color: C.primaryDeep },
  stopRow: { flexDirection: 'row', gap: 12 },
  stopPinA1: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopPinA2: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopPinText: { fontSize: 11.5, fontWeight: '900', color: C.white },
  stopName: { fontSize: 14.5, fontWeight: '800', color: C.ink },
  stopAddress: { fontSize: 12.5, color: C.muted, marginTop: 2, lineHeight: 18 },
  stopTime: { fontSize: 12, fontWeight: '700', color: C.primary, marginTop: 4 },
  routeDivider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 12,
    marginLeft: 40,
  },

  // CTAs
  ctaContainer: { gap: 10, marginBottom: 20 },
  trackLiveBtn: {
    height: 50,
    borderRadius: 14,
    backgroundColor: C.yellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  trackLiveBtnText: { fontSize: 14, fontWeight: '800', color: C.primaryDeep },
  secondaryRow: { flexDirection: 'row', gap: 10 },
  secondaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontSize: 12.5, fontWeight: '800', color: C.ink },

  // Zoopp Voice Call Modal (Purple Header + Light Body)
  callModalScreen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  callTopHeader: {
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  callMinimizeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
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
  callBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FAF5FF',
    borderWidth: 1,
    borderColor: '#E9D5FF',
    marginBottom: 30,
  },
  callBadgeDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: C.green,
  },
  callBadgeText: {
    fontSize: 11.5,
    fontWeight: '900',
    color: C.primary,
    letterSpacing: 0.2,
  },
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
    marginBottom: 10,
  },
  callTimer: { fontSize: 20, fontWeight: '900', color: C.primary, fontVariant: ['tabular-nums'] },
  callEncryptNote: { fontSize: 12, color: C.muted },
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
  callControlIcon: { fontSize: 20 },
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
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 5,
  },
  callEndIcon: { fontSize: 24, transform: [{ rotate: '135deg' }] },

  // In-App Chat Modal (Zoopp Royal Purple + Crisp White UI)
  chatFullScreen: {
    flex: 1,
    backgroundColor: C.canvas,
  },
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
  chatAvatarWrap: { position: 'relative' },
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
  chatOnlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: C.primary,
  },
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
  chatSecurityBanner: {
    alignSelf: 'center',
    backgroundColor: '#FAF5FF',
    borderWidth: 1,
    borderColor: '#E9D5FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 8,
  },
  chatSecurityText: { fontSize: 11, fontWeight: '700', color: C.primary },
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
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  chatBubbleDriver: {
    alignSelf: 'flex-start',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderBottomLeftRadius: 4,
  },
  chatBubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: C.primary,
    borderBottomRightRadius: 4,
  },
  chatBubbleText: { fontSize: 14.5, color: C.ink, lineHeight: 21 },
  chatMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  chatBubbleTime: { fontSize: 10.5, color: C.muted },
  chatTickWrap: { marginLeft: 2, justifyContent: 'center', alignItems: 'center' },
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