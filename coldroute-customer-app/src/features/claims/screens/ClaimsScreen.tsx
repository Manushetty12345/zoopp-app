/**
 * features/claims/screens/ClaimsScreen.tsx
 * Screen 18: Claims & Disputes
 * Top-Level Zoopp ColdRoute Brand Design with 24-Hour Excursion Guarantee Window
 */
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { claimsApi } from '../api/claims.api';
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

const zoopLogo = require('../../../assets/images/zoopp.png');

function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function PlusIcon({ color = C.primaryDeep }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

function AlertTriangleIcon({ color = C.red, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
        stroke={color}
        strokeWidth={2}
      />
      <Path d="M12 9v4M12 17h.01" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function DocumentIcon({ color = C.primary, size = 14 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke={color} strokeWidth={2} />
      <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

interface ClaimItem {
  id: string;
  shipmentRef: string;
  issueLabel: string;
  status: 'under_review' | 'approved' | 'rejected' | 'settled';
  statusBadge: string;
  statusColor: string;
  statusBg: string;
  claimAmount: string;
  submittedAt: string;
  evidenceDocsCount: number;
}

const CLAIM_REASONS = [
  { key: 'temperature_excursion', label: 'Temperature Excursion (>3°C)' },
  { key: 'cargo_damage', label: 'Cargo Thawing / Spoilage' },
  { key: 'physical_shortage', label: 'Partial Shortage at Dock' },
  { key: 'other', label: 'Seal / Other Issue' },
];

export default function ClaimsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const initialBookingId = route.params?.bookingId || '';

  const [claimsList, setClaimsList] = useState<ClaimItem[]>([]);
  const [shipmentOptions, setShipmentOptions] = useState<{ id: string; ref: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedType, setSelectedType] = useState('temperature_excursion');
  const [claimShipment, setClaimShipment] = useState(initialBookingId);
  const [claimAmount, setClaimAmount] = useState('');
  const [claimDesc, setClaimDesc] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<
    { uri: string; name: string; type: string }[]
  >([]);

  const fetchClaimsAndShipments = useCallback(async () => {
    try {
      const [claimsRes, shipRes] = await Promise.allSettled([
        claimsApi.getClaims({ limit: 50 }),
        dashboardApi.getAllShipments({ limit: '25' }),
      ]);

      if (claimsRes.status === 'fulfilled' && Array.isArray(claimsRes.value?.claims)) {
        const mapped: ClaimItem[] = claimsRes.value.claims.map((c: any) => {
          const st = String(c.status || 'under_review').toLowerCase();
          const isPositive = st === 'approved' || st === 'settled';
          const isRejected = st === 'rejected';
          return {
            id: c.claimId || c.claim_code || c.id || 'CLAIM',
            shipmentRef: c.shipmentRef || c.booking_ref || 'Booking',
            issueLabel: c.issueLabel || c.description || 'Cold-Chain Claim',
            status: st as ClaimItem['status'],
            statusBadge: String(c.statusBadge || st.replace(/_/g, ' ')).toUpperCase(),
            statusColor: isPositive ? '#059669' : isRejected ? '#DC2626' : '#D97706',
            statusBg: isPositive ? '#D1FAE5' : isRejected ? '#FEE2E2' : '#FEF3C7',
            claimAmount:
              c.claimValueFormatted ||
              `₹${Number((c.claimValueMinor || 0) / 100).toLocaleString('en-IN')}`,
            submittedAt: c.filedAt
              ? new Date(c.filedAt).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Recent',
            evidenceDocsCount: Number(c.evidenceDocsCount ?? 0),
          };
        });
        setClaimsList(mapped);
      }

      if (shipRes.status === 'fulfilled' && Array.isArray(shipRes.value?.shipments)) {
        const eligibleStatuses = new Set([
          'delivered',
          'completed',
          'disputed',
          'delivery_rejected',
        ]);
        const opts = shipRes.value.shipments
          .filter((s: any) => {
            const st = String(s.rawStatus || s.status || '').toLowerCase();
            return eligibleStatuses.has(st);
          })
          .map((s: any) => ({
            id: s.shipmentId || s.id,
            ref: s.bookingRef || s.shipmentId,
          }));
        setShipmentOptions(opts);
        if (opts.length > 0 && !opts.some((o: any) => o.ref === claimShipment || o.id === claimShipment)) {
          setClaimShipment(opts[0].ref);
        } else if (opts.length === 0) {
          setClaimShipment('');
        }
      }
    } finally {
      setLoading(false);
    }
  }, [claimShipment]);

  useFocusEffect(
    useCallback(() => {
      fetchClaimsAndShipments();
    }, [fetchClaimsAndShipments]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchClaimsAndShipments();
    setRefreshing(false);
  };

  const handlePickEvidence = () => {
    const onAsset = (res: any) => {
      if (res?.didCancel || res?.errorCode) return;
      const assets = Array.isArray(res?.assets) ? res.assets : [];
      const mapped = assets
        .filter((a: any) => a?.uri)
        .map((a: any, idx: number) => ({
          uri: a.uri,
          name: a.fileName || `evidence_${Date.now()}_${idx}.jpg`,
          type:
            a.type === 'image/png' || a.type === 'application/pdf'
              ? a.type
              : 'image/jpeg',
        }));
      if (mapped.length > 0) {
        setEvidenceFiles((prev) => [...prev, ...mapped].slice(0, 10));
      }
    };

    Alert.alert('Add Evidence Photo', 'Select source for claim evidence photo:', [
      {
        text: 'Take Photo',
        onPress: async () => {
          if (Platform.OS === 'android') {
            const granted = await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.CAMERA,
            );
            if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
              Alert.alert('Camera Permission Needed', 'Please allow camera access to take a photo.');
              return;
            }
          }
          launchCamera({ mediaType: 'photo', quality: 0.8 }, onAsset).catch(() => {});
        },
      },
      {
        text: 'Choose from Gallery',
        onPress: () =>
          launchImageLibrary(
            { mediaType: 'photo', selectionLimit: 5, quality: 0.8 },
            onAsset,
          ).catch(() => {}),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const submitClaim = async () => {
    if (!claimShipment.trim()) {
      Alert.alert('Select Booking', 'Please select or enter a Booking ID.');
      return;
    }
    const amtNum = Number(claimAmount);
    if (!Number.isFinite(amtNum) || amtNum <= 0) {
      Alert.alert('Valid Amount Required', 'Please enter a valid claim amount in ₹.');
      return;
    }
    if (!claimDesc.trim()) {
      Alert.alert('Required Field', 'Please provide issue description.');
      return;
    }
    if (evidenceFiles.length === 0) {
      Alert.alert('Evidence Photo Required', 'Please attach at least one evidence photo.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('shipmentId', claimShipment.trim());
      formData.append('claimCategory', selectedType);
      formData.append('claimValueMinor', String(Math.round(amtNum * 100)));
      formData.append('evidenceType', 'photos_and_probe');
      formData.append('issueDescription', claimDesc.trim());
      formData.append('incidentDatetime', new Date().toISOString());
      for (const f of evidenceFiles) {
        formData.append('evidenceFiles', {
          uri: f.uri,
          name: f.name,
          type: f.type,
        } as any);
      }

      const res: any = await claimsApi.raiseClaim(formData);
      setShowModal(false);
      setClaimDesc('');
      setClaimAmount('');
      setEvidenceFiles([]);
      await fetchClaimsAndShipments();
      Alert.alert(
        'Claim Registered ✓',
        `Claim ${res?.claim?.claimId || ''} has been submitted for Operations review.`,
      );
    } catch (e: any) {
      Alert.alert('Claim Failed', e?.message || 'Could not submit claim.');
    } finally {
      setSubmitting(false);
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
            onPress={() => {
              try {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation.reset({ index: 0, routes: [{ name: 'MyConsignments' }] });
                  navigation.getParent()?.navigate('Home');
                }
              } catch {
                navigation.navigate('Home');
              }
            }}
            activeOpacity={0.75}
          >
            <ChevronLeft color={C.white} />
          </TouchableOpacity>
          <Text style={ss.headerTitle}>Claims & Disputes</Text>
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
        {/* 24-HOUR EXCURSION WARNING BANNER */}
        <View style={ss.warningBanner}>
          <AlertTriangleIcon color="#DC2626" size={20} />
          <View style={{ flex: 1 }}>
            <Text style={ss.warningTitle}>24-Hour Post-Trip Excursion Window</Text>
            <Text style={ss.warningSub}>
              Claims for thermal deviation, seal breakage, or physical shortage must be logged within 24 hours of e-POD generation.
            </Text>
          </View>
        </View>

        {/* TOP ACTION ROW: TOTAL CLAIMS + RAISE CLAIM BUTTON */}
        <View style={ss.actionRow}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={ss.sectionTitle}>ACTIVE CLAIMS ({claimsList.length})</Text>
            <Text style={ss.sectionSub}>Protected by Zoopp Transit SLA</Text>
          </View>
          <TouchableOpacity
            style={ss.btnRaiseClaim}
            onPress={() => setShowModal(true)}
            activeOpacity={0.8}
          >
            <PlusIcon color={C.primaryDeep} />
            <Text style={ss.btnRaiseClaimText}>Raise Claim</Text>
          </TouchableOpacity>
        </View>

        {/* CLAIMS LIST */}
        {loading ? (
          <View style={{ paddingVertical: 48, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={C.primary} />
            <Text style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>Loading claims...</Text>
          </View>
        ) : claimsList.length === 0 ? (
          <View style={[ss.card, { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 22 }]}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#FAF5FF', borderWidth: 1.5, borderColor: '#E9D5FF', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
              <AlertTriangleIcon color={C.primary} size={24} />
            </View>
            <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink }}>No Claims Filed</Text>
            <Text style={{ fontSize: 13.5, color: C.muted, marginTop: 6, textAlign: 'center', lineHeight: 20 }}>
              Tap "Raise Claim" above if you need to report a temperature excursion, seal issue, or cargo shortage.
            </Text>
          </View>
        ) : (
          claimsList.map((item) => (
            <View key={item.id} style={ss.card}>
              <View style={ss.cardHeader}>
                <View>
                  <Text style={ss.claimId}>{item.id}</Text>
                  <Text style={ss.shipmentRef}>Booking ID: <Text style={ss.boldRef}>{item.shipmentRef}</Text></Text>
                </View>

                <View style={[ss.statusPill, { backgroundColor: item.statusBg }]}>
                  <Text style={[ss.statusText, { color: item.statusColor }]}>
                    {item.statusBadge}
                  </Text>
                </View>
              </View>

              <Text style={ss.issueText}>{item.issueLabel}</Text>

              <View style={ss.cardFooter}>
                <View>
                  <Text style={ss.amountLabel}>Claim value</Text>
                  <Text style={ss.amountVal}>{item.claimAmount}</Text>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={ss.amountLabel}>Filed on</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: C.muted, marginTop: 2 }}>
                    {item.submittedAt}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* RAISE CLAIM BOTTOM SHEET MODAL */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={ss.modalOverlay}>
          <View style={[ss.modalSheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <View style={ss.sheetHandle} />

            <Text style={ss.modalTitle}>Raise Cold-Chain Claim</Text>
            <Text style={ss.modalSub}>
              24-Hour Excursion & Damage Guarantee Claim Form
            </Text>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {/* SELECT SHIPMENT */}
              <Text style={ss.fieldLabel}>Booking ID</Text>
              {shipmentOptions.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginBottom: 4 }}
                >
                  {shipmentOptions.map((opt) => {
                    const isSel = claimShipment === opt.ref || claimShipment === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        style={[
                          ss.typeChip,
                          { marginRight: 8 },
                          isSel && ss.typeChipActive,
                        ]}
                        onPress={() => setClaimShipment(opt.ref)}
                        activeOpacity={0.8}
                      >
                        <Text style={[ss.typeChipText, isSel && ss.typeChipTextActive]}>
                          {opt.ref}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              ) : (
                <View style={{ backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: 12, padding: 12, marginBottom: 6 }}>
                  <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#991B1B' }}>
                    No delivered trips eligible yet
                  </Text>
                  <Text style={{ fontSize: 11.5, color: '#B91C1C', marginTop: 2 }}>
                    Claims can only be filed after delivery OTP handover is completed.
                  </Text>
                </View>
              )}

              {/* CLAIM TYPE CHIPS */}
              <Text style={[ss.fieldLabel, { marginTop: 12 }]}>Dispute reason</Text>
              <View style={ss.typeGrid}>
                {CLAIM_REASONS.map((t) => (
                  <TouchableOpacity
                    key={t.key}
                    style={[ss.typeChip, selectedType === t.key && ss.typeChipActive]}
                    onPress={() => setSelectedType(t.key)}
                    activeOpacity={0.8}
                  >
                    <Text style={[ss.typeChipText, selectedType === t.key && ss.typeChipTextActive]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* CLAIM AMOUNT */}
              <Text style={[ss.fieldLabel, { marginTop: 12 }]}>ESTIMATED CLAIM AMOUNT (₹)</Text>
              <TextInput
                style={ss.textInput}
                keyboardType="numeric"
                value={claimAmount}
                onChangeText={setClaimAmount}
                placeholder="Enter value in ₹"
              />

              {/* DESCRIPTION */}
              <Text style={[ss.fieldLabel, { marginTop: 12 }]}>Incident details & notes</Text>
              <TextInput
                style={ss.textArea}
                multiline
                numberOfLines={3}
                placeholder="Detail dock handover temperature reading, cartons affected..."
                placeholderTextColor={C.muted}
                value={claimDesc}
                onChangeText={setClaimDesc}
              />

              {/* EVIDENCE PHOTO UPLOAD (REQUIRED) */}
              <Text style={[ss.fieldLabel, { marginTop: 12 }]}>
                EVIDENCE PHOTO ({evidenceFiles.length} ATTACHED)
              </Text>
              {evidenceFiles.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginBottom: 8 }}
                >
                  {evidenceFiles.map((f, idx) => (
                    <View key={idx} style={{ marginRight: 8, position: 'relative' }}>
                      <Image
                        source={{ uri: f.uri }}
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: 10,
                          borderWidth: 1,
                          borderColor: C.border,
                        }}
                      />
                      <TouchableOpacity
                        onPress={() =>
                          setEvidenceFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        style={{
                          position: 'absolute',
                          top: -5,
                          right: -5,
                          width: 20,
                          height: 20,
                          borderRadius: 10,
                          backgroundColor: C.red,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ color: C.white, fontSize: 10, fontWeight: '900' }}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              )}
              <TouchableOpacity
                style={ss.evidencePickBtn}
                onPress={handlePickEvidence}
                activeOpacity={0.8}
              >
                <PlusIcon color={C.primary} />
                <Text style={ss.evidencePickBtnText}>
                  Add Evidence Photo (Camera / Gallery)
                </Text>
              </TouchableOpacity>

              {/* BUTTONS */}
              <View style={ss.modalBtns}>
                <TouchableOpacity
                  style={ss.btnCancel}
                  onPress={() => setShowModal(false)}
                  activeOpacity={0.8}
                >
                  <Text style={ss.btnCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={ss.btnSubmit}
                  onPress={submitClaim}
                  disabled={submitting}
                  activeOpacity={0.85}
                >
                  <Text style={ss.btnSubmitText}>
                    {submitting ? 'Submitting...' : 'Submit Claim'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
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
    fontSize: 18,
    fontWeight: '900',
    color: C.white,
    letterSpacing: -0.2,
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
  content: { padding: 16, paddingBottom: 90 },

  // WARNING BANNER
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 16,
    padding: 14,
    gap: 11,
    marginBottom: 18,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#991B1B',
  },
  warningSub: {
    fontSize: 12,
    color: '#B91C1C',
    marginTop: 3,
    lineHeight: 17,
  },

  // ACTION ROW
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: 0.2,
  },
  sectionSub: {
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  btnRaiseClaim: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.yellow,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    gap: 5,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  btnRaiseClaimText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.primaryDeep,
  },

  // CARD
  card: {
    backgroundColor: C.white,
    borderRadius: 18,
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  claimId: {
    fontSize: 14.5,
    fontWeight: '900',
    color: C.ink,
  },
  shipmentRef: {
    fontSize: 12.5,
    color: C.muted,
    marginTop: 2,
  },
  boldRef: {
    fontWeight: '800',
    color: C.primary,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  issueText: {
    fontSize: 13.5,
    color: '#334155',
    lineHeight: 20,
    marginBottom: 14,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  amountLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
  },
  amountVal: {
    fontSize: 17,
    fontWeight: '900',
    color: C.ink,
    marginTop: 2,
  },
  btnEvidence: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(111,3,166,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(111,3,166,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 5,
  },
  btnEvidenceText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.primary,
  },

  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    maxHeight: '90%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: -0.3,
  },
  modalSub: {
    fontSize: 13,
    color: C.muted,
    marginTop: 2,
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.2,
    marginBottom: 8,
  },
  inputReadonly: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  inputReadonlyText: {
    fontSize: 14,
    fontWeight: '800',
    color: C.primary,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  typeChipActive: {
    backgroundColor: '#FAF5FF',
    borderColor: C.primary,
  },
  typeChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569',
  },
  typeChipTextActive: {
    fontWeight: '800',
    color: C.primary,
  },
  evidencePickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.primary,
    borderRadius: 14,
    paddingVertical: 13,
    backgroundColor: '#FAF5FF',
  },
  evidencePickBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.primary,
  },
  textInput: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 50,
    fontSize: 15,
    fontWeight: '600',
    color: C.ink,
  },
  textArea: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14.5,
    color: C.ink,
    minHeight: 96,
    textAlignVertical: 'top',
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
    marginBottom: 10,
  },
  btnCancel: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnCancelText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#475569',
  },
  btnSubmit: {
    flex: 2,
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnSubmitText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.white,
  },
});
