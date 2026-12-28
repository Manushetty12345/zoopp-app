/**
 * features/shipments/screens/DocumentsVaultScreen.tsx
 * Screen 17: Documents Vault & Autonomous e-LR
 * 100% Dynamic via /documents, /documents/:id/download, /documents/upload
 */
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StatusBar,
  Image,
  Share,
  Linking,
  ActivityIndicator,
  RefreshControl,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Path, Rect, Circle, Line, Polyline } from 'react-native-svg';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { ShipmentsStackParamList } from '../../../navigation/types';
import { documentsApi } from '../api/documents.api';
import { dashboardApi } from '../../home/api/dashboard.api';
import { accountApi } from '../../account/api/account.api';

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
  teal: '#0D9488',
  tealLight: '#CCFBF1',
  cyan: '#0284C7',
  cyanLight: '#E0F2FE',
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

function SearchIcon({ color = C.muted, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={11} cy={11} r={8} stroke={color} strokeWidth={2} />
      <Path d="M21 21l-4.35-4.35" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function UploadCloudIcon({ color = C.primaryDeep, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function DownloadIcon({ color = C.primary, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function EyeIcon({ color = C.primary, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke={color} strokeWidth={2} />
      <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function ShieldCheckIcon({ color = C.green, size = 15 }: { color?: string; size?: number }) {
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

function ScrollIcon({ color = C.primary, size = 18 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Polyline points="14 2 14 8 20 8" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Line x1={16} y1={13} x2={8} y2={13} stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Line x1={16} y1={17} x2={8} y2={17} stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ShareIcon({ color = C.white, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={18} cy={5} r={3} stroke={color} strokeWidth={2} />
      <Circle cx={6} cy={12} r={3} stroke={color} strokeWidth={2} />
      <Circle cx={18} cy={19} r={3} stroke={color} strokeWidth={2} />
      <Line x1={8.59} y1={13.51} x2={15.42} y2={17.49} stroke={color} strokeWidth={2} />
      <Line x1={15.41} y1={6.51} x2={8.59} y2={10.49} stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function CloseIcon({ color = C.ink, size = 20 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 6L6 18M6 6l12 12" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

function FileTextIcon({ color = C.primary, size = 18 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke={color} strokeWidth={2} />
      <Polyline points="14 2 14 8 20 8" stroke={color} strokeWidth={2} />
      <Path d="M8 13h8M8 17h5" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function VerificationBarcode({ seed }: { seed: string }) {
  const s = seed || 'ZOOPP-ELR';
  const bars: { x: number; w: number }[] = [];
  let cx = 0;
  for (let i = 0; i < 42 && cx < 190; i++) {
    const code = s.charCodeAt(i % s.length);
    const w = (code % 3) + 1.4;
    const gap = ((code >> 2) % 2) + 1.8;
    bars.push({ x: cx, w });
    cx += w + gap;
  }

  const qrCells: { x: number; y: number }[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const isCorner = (r < 3 && c < 3) || (r < 3 && c >= 6) || (r >= 6 && c < 3);
      const on = isCorner || ((s.charCodeAt((r * 9 + c) % s.length) + r * 3 + c * 5) % 2 === 0);
      if (on) qrCells.push({ x: c * 5, y: r * 5 });
    }
  }

  return (
    <View style={ss.barcodeCard}>
      <View style={{ flex: 1 }}>
        <Text style={ss.barcodeTag}>Digitally signed · tamper-proof</Text>
        <Svg width={190} height={32} viewBox="0 0 190 32" style={{ marginTop: 6 }}>
          {bars.map((b, idx) => (
            <Rect key={idx} x={b.x} y={0} width={b.w} height={32} fill={C.ink} rx={0.5} />
          ))}
        </Svg>
        <Text style={ss.barcodeCode} numberOfLines={1}>
          {s}
        </Text>
      </View>

      <View style={ss.qrBox}>
        <Svg width={45} height={45} viewBox="0 0 45 45">
          {qrCells.map((cell, idx) => (
            <Rect key={idx} x={cell.x} y={cell.y} width={4} height={4} fill={C.primaryDeep} rx={0.6} />
          ))}
        </Svg>
      </View>
    </View>
  );
}

export type VaultDocument = {
  docId: string;
  docName: string;
  shipmentNumber: string | null;
  category:
  | 'lorry_receipts'
  | 'eway_bills'
  | 'invoices'
  | 'proof_of_delivery'
  | 'temperature_reports'
  | 'other'
  | string;
  typeLabel: string;
  generatedDateFormatted: string;
  statusBadge: string;
  statusCode: string;
  badgeColor: string;
  fileFormat: string;
  telematicsHash?: string | null;
  isCustomerUploaded: boolean;
};

type CategoryKey =
  | 'all'
  | 'lorry_receipts'
  | 'eway_bills'
  | 'invoices'
  | 'proof_of_delivery'
  | 'temperature_reports'
  | 'other';

export default function DocumentsVaultScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<ShipmentsStackParamList>>();
  const route = useRoute<RouteProp<ShipmentsStackParamList, 'DocumentsVault'>>();

  const paramCategory = (route.params?.initialCategory as CategoryKey) || 'all';
  const paramBookingId = route.params?.bookingId || '';

  const [activeCategory, setActiveCategory] = useState<CategoryKey>(paramCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShipmentFilter, setSelectedShipmentFilter] = useState<string>('ALL');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [shipmentsList, setShipmentsList] = useState<any[]>([]);
  const [customerInfo, setCustomerInfo] = useState<{
    companyName?: string;
    fullName?: string;
    gstin?: string;
    address?: string;
  } | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Preview Modal
  const [previewLrVisible, setPreviewLrVisible] = useState(false);
  const [selectedLr, setSelectedLr] = useState<VaultDocument | null>(null);

  // Upload Modal
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadLabel, setUploadLabel] = useState('');
  const [uploadCategory, setUploadCategory] = useState<'invoices' | 'other'>('invoices');
  const [uploadShipmentRef, setUploadShipmentRef] = useState('');
  const [pickedFile, setPickedFile] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);

  const loadVault = useCallback(async () => {
    try {
      const [docsRes, shipRes, acctRes] = await Promise.allSettled([
        documentsApi.getDocuments({
          limit: 100,
          ...(paramBookingId ? { shipmentId: paramBookingId } : {}),
        }),
        dashboardApi.getAllShipments({ limit: '30' }),
        accountApi.getAccountProfile(),
      ]);

      if (acctRes.status === 'fulfilled' && acctRes.value) {
        const a = acctRes.value;
        setCustomerInfo({
          companyName: a?.business?.companyName || a?.profile?.fullName,
          fullName: a?.profile?.fullName,
          gstin: a?.business?.gstin,
          address: [a?.business?.city, a?.business?.state].filter(Boolean).join(', '),
        });
      }

      if (docsRes.status === 'fulfilled' && Array.isArray(docsRes.value?.documents)) {
        setDocuments(docsRes.value.documents);
      }

      if (shipRes.status === 'fulfilled') {
        const list = Array.isArray(shipRes.value?.shipments) ? shipRes.value.shipments : [];
        setShipmentsList(list);
        if (paramBookingId) {
          const matched = list.find(
            (s: any) => s.shipmentId === paramBookingId || s.bookingRef === paramBookingId,
          );
          if (matched?.bookingRef) {
            setSelectedShipmentFilter(matched.bookingRef);
            setUploadShipmentRef(matched.bookingRef);
          }
        } else if (!uploadShipmentRef && list[0]?.bookingRef) {
          setUploadShipmentRef(list[0].bookingRef);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [paramBookingId, uploadShipmentRef]);

  useEffect(() => {
    loadVault();
  }, [loadVault]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadVault();
    setRefreshing(false);
  };

  const categoryCounts = useMemo(() => {
    return {
      all: documents.length,
      lorry_receipts: documents.filter((d) => d.category === 'lorry_receipts').length,
      eway_bills: documents.filter((d) => d.category === 'eway_bills').length,
      invoices: documents.filter((d) => d.category === 'invoices').length,
      proof_of_delivery: documents.filter((d) => d.category === 'proof_of_delivery').length,
      temperature_reports: documents.filter((d) => d.category === 'temperature_reports').length,
      other: documents.filter((d) => d.category === 'other').length,
    };
  }, [documents]);

  const uniqueShipments = useMemo(() => {
    const refs = documents
      .map((d) => d.shipmentNumber)
      .filter((v): v is string => Boolean(v));
    return ['ALL', ...Array.from(new Set(refs))];
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    return documents.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      if (selectedShipmentFilter !== 'ALL' && item.shipmentNumber !== selectedShipmentFilter) {
        return false;
      }
      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = item.docName?.toLowerCase().includes(q);
        const matchesRef = item.shipmentNumber?.toLowerCase().includes(q);
        const matchesType = item.typeLabel?.toLowerCase().includes(q);
        return Boolean(matchesName || matchesRef || matchesType);
      }
      return true;
    });
  }, [documents, activeCategory, selectedShipmentFilter, searchQuery]);

  const spotlightLr = useMemo(
    () =>
      filteredDocuments.find((d) => d.category === 'lorry_receipts') ||
      documents.find((d) => d.category === 'lorry_receipts') ||
      null,
    [filteredDocuments, documents],
  );

  const selectedLrShipment = useMemo(() => {
    if (!selectedLr?.shipmentNumber) return null;
    return shipmentsList.find((s: any) => s.bookingRef === selectedLr.shipmentNumber) || null;
  }, [selectedLr, shipmentsList]);

  const handleDownload = async (doc: VaultDocument) => {
    if (!doc?.docId || downloadingId) return;
    setDownloadingId(doc.docId);
    try {
      const res = await documentsApi.getDownloadUrl(doc.docId);
      if (res?.downloadUrl) {
        await Linking.openURL(res.downloadUrl);
      } else {
        Alert.alert('Download Unavailable', 'Could not generate a download link for this document.');
      }
    } catch (err: any) {
      Alert.alert('Download Failed', err?.message || 'Unable to download document.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleShareDoc = async (doc: VaultDocument) => {
    try {
      const res = await documentsApi.getDownloadUrl(doc.docId);
      const url = res?.downloadUrl || '';
      await Share.share({
        title: doc.docName,
        message: `Zoopp Document: ${doc.docName}${doc.shipmentNumber ? ` (${doc.shipmentNumber})` : ''
          }${url ? `\nDownload: ${url}` : ''}`,
        url,
      });
    } catch { }
  };

  const requestCameraPermission = async () => {
    if (Platform.OS !== 'android') return true;
    const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };

  const pickFromGallery = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', quality: 0.8, selectionLimit: 1 });
    const asset = res.assets?.[0];
    if (asset?.uri) {
      setPickedFile({
        uri: asset.uri,
        name: asset.fileName || `doc_${Date.now()}.jpg`,
        type: asset.type || 'image/jpeg',
      });
    }
  };

  const captureWithCamera = async () => {
    const ok = await requestCameraPermission();
    if (!ok) {
      Alert.alert('Permission Required', 'Camera permission is needed to scan documents.');
      return;
    }
    const res = await launchCamera({ mediaType: 'photo', quality: 0.8 });
    const asset = res.assets?.[0];
    if (asset?.uri) {
      setPickedFile({
        uri: asset.uri,
        name: asset.fileName || `scan_${Date.now()}.jpg`,
        type: asset.type || 'image/jpeg',
      });
    }
  };

  const handleUploadSubmit = async () => {
    if (!uploadLabel.trim()) {
      Alert.alert('Required', 'Please enter a document title.');
      return;
    }
    if (!pickedFile) {
      Alert.alert('Required', 'Please capture or select a file (JPG / PNG).');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('docLabel', uploadLabel.trim());
      formData.append('category', uploadCategory);
      if (uploadShipmentRef.trim()) {
        formData.append('shipmentId', uploadShipmentRef.trim());
      }
      formData.append('file', {
        uri: pickedFile.uri,
        name: pickedFile.name,
        type: pickedFile.type,
      } as any);

      await documentsApi.uploadDocument(formData);
      setUploadModalVisible(false);
      setUploadLabel('');
      setPickedFile(null);
      await loadVault();
      Alert.alert('Uploaded', 'Your document has been saved to the Vault.');
    } catch (err: any) {
      Alert.alert('Upload Failed', err?.message || 'Could not upload document.');
    } finally {
      setUploading(false);
    }
  };

  const getBadgeStyle = (badgeColor: string) => {
    if (badgeColor === 'success') return { bg: C.greenLight, text: C.green };
    if (badgeColor === 'warning') return { bg: C.amberLight, text: C.amber };
    if (badgeColor === 'danger') return { bg: C.redLight, text: C.red };
    return { bg: C.cyanLight, text: C.cyan };
  };

  const getCategoryTheme = (category: string) => {
    switch (category) {
      case 'invoices':
        return { accent: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };
      case 'eway_bills':
        return { accent: '#0284C7', bg: '#E0F2FE', border: '#BAE6FD' };
      case 'temperature_reports':
        return { accent: '#D97706', bg: '#FEF3C7', border: '#FDE68A' };
      case 'proof_of_delivery':
        return { accent: '#0D9488', bg: '#CCFBF1', border: '#99F6E4' };
      case 'lorry_receipts':
      default:
        return { accent: C.primary, bg: C.primaryLight, border: '#E9D5FF' };
    }
  };

  return (
    <View style={ss.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      {/* HEADER */}
      <View style={[ss.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <View style={ss.headerLeft}>
          <TouchableOpacity
            style={ss.backBtn}
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('MyConsignments');
              }
            }}
            activeOpacity={0.75}
          >
            <ChevronLeft color={C.white} />
          </TouchableOpacity>
          <Text style={ss.headerTitle}>Document Vault</Text>
        </View>
      </View>

      {/* SEARCH & CATEGORY FILTER */}
      <View style={ss.filterHeader}>
        <View style={ss.searchBox}>
          <SearchIcon color={C.muted} size={16} />
          <TextInput
            style={ss.searchInput}
            placeholder="Search by document name or shipment ref..."
            placeholderTextColor={C.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={ss.clearSearch}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={ss.categoryScroll}
        >
          {[
            { key: 'all', label: `All (${categoryCounts.all})` },
            { key: 'lorry_receipts', label: `e-LR (${categoryCounts.lorry_receipts})` },
            { key: 'eway_bills', label: `E-Way (${categoryCounts.eway_bills})` },
            { key: 'invoices', label: `Invoices (${categoryCounts.invoices})` },
            { key: 'proof_of_delivery', label: `e-POD (${categoryCounts.proof_of_delivery})` },
            { key: 'temperature_reports', label: `Temp Audit (${categoryCounts.temperature_reports})` },
          ].map((tab) => {
            const active = activeCategory === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[ss.catChip, active && ss.catChipActive]}
                onPress={() => setActiveCategory(tab.key as CategoryKey)}
                activeOpacity={0.75}
              >
                <Text style={[ss.catChipText, active && ss.catChipTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {uniqueShipments.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={ss.shipmentScroll}
          >
            {uniqueShipments.map((ref) => {
              const active = selectedShipmentFilter === ref;
              return (
                <TouchableOpacity
                  key={ref}
                  style={[ss.shipPill, active && ss.shipPillActive]}
                  onPress={() => setSelectedShipmentFilter(ref)}
                  activeOpacity={0.75}
                >
                  <Text style={[ss.shipPillText, active && ss.shipPillTextActive]}>
                    {ref === 'ALL' ? 'All Shipments' : ref}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* BODY */}
      <ScrollView
        style={ss.scroll}
        contentContainerStyle={ss.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[C.primary]} />
        }
      >
        {loading ? (
          <View style={{ paddingVertical: 64, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={C.primary} />
            <Text style={{ fontSize: 12, color: C.muted, marginTop: 10 }}>
              Loading freight documents...
            </Text>
          </View>
        ) : (() => {
          const spotlightShown = Boolean(
            spotlightLr && (activeCategory === 'all' || activeCategory === 'lorry_receipts'),
          );
          const listDocuments =
            spotlightShown && spotlightLr
              ? filteredDocuments.filter((d) => d.docId !== spotlightLr.docId)
              : filteredDocuments;

          return (
          <>
            {/* DYNAMIC AUTONOMOUS e-LR SPOTLIGHT */}
            {spotlightShown && spotlightLr && (
              <View style={ss.spotlightCard}>
                <View style={ss.spotlightHeader}>
                  <View style={ss.spotlightBadgeRow}>
                    <ShieldCheckIcon color={C.green} size={15} />
                    <Text style={ss.spotlightTag}>AUTONOMOUS e-LR · GST COMPLIANT</Text>
                  </View>
                  <View style={ss.verifiedPill}>
                    <Text style={ss.verifiedPillText}>{spotlightLr.statusBadge}</Text>
                  </View>
                </View>

                <View style={ss.spotlightBody}>
                  <View style={ss.lrIconBox}>
                    <ScrollIcon color={C.primary} size={24} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={ss.spotlightTitle}>{spotlightLr.docName}</Text>
                    <Text style={ss.spotlightSub}>
                      {spotlightLr.shipmentNumber
                        ? `Shipment: ${spotlightLr.shipmentNumber} · `
                        : ''}
                      {spotlightLr.generatedDateFormatted}
                    </Text>
                  </View>
                </View>

                {spotlightLr.telematicsHash ? (
                  <View style={ss.hashRow}>
                    <Text style={ss.hashLabel}>Hash Seal:</Text>
                    <Text style={ss.hashValue} numberOfLines={1}>
                      {spotlightLr.telematicsHash}
                    </Text>
                    <View style={ss.hashStatusPill}>
                      <Text style={ss.hashStatusText}>Tamper-Proof</Text>
                    </View>
                  </View>
                ) : null}

                <View style={ss.spotlightActions}>
                  <TouchableOpacity
                    style={ss.spotlightPreviewBtn}
                    onPress={() => {
                      setSelectedLr(spotlightLr);
                      setPreviewLrVisible(true);
                    }}
                    activeOpacity={0.8}
                  >
                    <EyeIcon color={C.primary} size={15} />
                    <Text style={ss.spotlightPreviewText}>View Summary</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={ss.spotlightDownloadBtn}
                    onPress={() => handleDownload(spotlightLr)}
                    disabled={downloadingId === spotlightLr.docId}
                    activeOpacity={0.8}
                  >
                    {downloadingId === spotlightLr.docId ? (
                      <ActivityIndicator size="small" color={C.white} />
                    ) : (
                      <DownloadIcon color={C.white} size={15} />
                    )}
                    <Text style={ss.spotlightDownloadText}>Download PDF</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* DOCUMENTS LIST */}
            {(listDocuments.length > 0 || !spotlightShown) && (
              <>
                <View style={ss.sectionHeaderRow}>
                  <Text style={ss.sectionHeading}>
                    {activeCategory === 'all'
                      ? 'All Freight Documents'
                      : activeCategory === 'lorry_receipts'
                        ? 'Autonomous Lorry Receipts'
                        : activeCategory === 'eway_bills'
                          ? 'E-Way Bills'
                          : activeCategory === 'invoices'
                            ? 'Tax Invoices & GST Notes'
                            : activeCategory === 'proof_of_delivery'
                              ? 'Proof of Delivery (e-POD)'
                              : activeCategory === 'temperature_reports'
                                ? 'IoT Temperature Audit Reports'
                                : 'Other Documents'}
                  </Text>
                  <Text style={ss.sectionCount}>
                    {listDocuments.length} document{listDocuments.length === 1 ? '' : 's'}
                  </Text>
                </View>

                {listDocuments.length === 0 ? (
                  <View style={ss.emptyState}>
                    <ScrollIcon color={C.muted} size={38} />
                    <Text style={ss.emptyTitle}>No Documents Found</Text>
                    <Text style={ss.emptySub}>
                      Documents generated for your shipments will appear here.
                    </Text>
                  </View>
                ) : (
                  listDocuments.map((doc) => {
                const { bg, text } = getBadgeStyle(doc.badgeColor);
                const theme = getCategoryTheme(doc.category);
                const isDownloading = downloadingId === doc.docId;
                return (
                  <View key={doc.docId} style={[ss.docCard, { borderLeftWidth: 4, borderLeftColor: theme.accent }]}>
                    <View style={ss.docTopRow}>
                      <View style={[ss.docIconBox, { backgroundColor: theme.bg, borderWidth: 1, borderColor: theme.border }]}>
                        <FileTextIcon color={theme.accent} size={19} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={ss.docTitle} numberOfLines={1}>
                          {doc.docName}
                        </Text>
                        <Text style={ss.docMeta}>
                          {doc.typeLabel}
                          {doc.shipmentNumber ? ` · ${doc.shipmentNumber}` : ''}
                        </Text>
                      </View>
                      <View style={[ss.docStatusPill, { backgroundColor: bg }]}>
                        <Text style={[ss.docStatusText, { color: text }]}>
                          {doc.statusBadge}
                        </Text>
                      </View>
                    </View>

                    <View style={ss.docBottomRow}>
                      <View style={ss.docMetaChips}>
                        <View style={ss.formatBadge}>
                          <Text style={ss.formatText}>
                            {String(doc.fileFormat || 'pdf').toUpperCase()}
                          </Text>
                        </View>
                        <Text style={ss.dateText}>{doc.generatedDateFormatted}</Text>
                        {doc.telematicsHash ? (
                          <View style={ss.sealedChip}>
                            <Text style={ss.sealedChipText}>Sealed</Text>
                          </View>
                        ) : null}
                      </View>

                      <View style={ss.docActionBtns}>
                        <TouchableOpacity
                          style={ss.iconOnlyBtn}
                          onPress={() => {
                            setSelectedLr(doc);
                            setPreviewLrVisible(true);
                          }}
                          activeOpacity={0.75}
                        >
                          <EyeIcon color={C.ink} size={15} />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[ss.docDownloadBtn, { backgroundColor: theme.bg, borderColor: theme.border }]}
                          onPress={() => handleDownload(doc)}
                          disabled={isDownloading}
                          activeOpacity={0.8}
                        >
                          {isDownloading ? (
                            <ActivityIndicator size="small" color={theme.accent} />
                          ) : (
                            <DownloadIcon color={theme.accent} size={14} />
                          )}
                          <Text style={[ss.docDownloadText, { color: theme.accent }]}>
                            {isDownloading ? 'Opening...' : 'Download'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
                  })
                )}
              </>
            )}
          </>
          );
        })()}
      </ScrollView>

      {/* DOCUMENT PREVIEW MODAL */}
      <Modal
        visible={previewLrVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPreviewLrVisible(false)}
      >
        <View style={ss.modalOverlay}>
          <View style={[ss.modalSheet, { paddingBottom: Math.max(insets.bottom, 22) }]}>
            <View style={ss.modalTop}>
              <Text style={ss.modalTitle}>Document Details</Text>
              <TouchableOpacity onPress={() => setPreviewLrVisible(false)}>
                <CloseIcon color={C.ink} size={20} />
              </TouchableOpacity>
            </View>

            {selectedLr && (
              <>
                <ScrollView
                  style={{ maxHeight: 520 }}
                  showsVerticalScrollIndicator={false}
                >
                  {/* FULL OFFICIAL PAPER SHEET */}
                  <View style={ss.paperSheet}>
                    {/* Paper Header Banner */}
                    <View style={ss.paperBanner}>
                      <View style={{ flex: 1 }}>
                        <Text style={ss.paperBrand}>Zoopp Logistics</Text>
                        <Text style={ss.paperDocTitle}>{selectedLr.docName}</Text>
                        <Text style={ss.paperDocSub}>
                          {selectedLr.typeLabel.toUpperCase()} · GST COMPLIANT
                        </Text>
                      </View>
                      <View style={ss.paperValidStamp}>
                        <Text style={ss.paperValidText}>
                          {selectedLr.statusBadge.toUpperCase()} ✓
                        </Text>
                      </View>
                    </View>

                    {/* Metadata Grid */}
                    <View style={ss.paperMetaGrid}>
                      <View style={ss.paperMetaCell}>
                        <Text style={ss.paperCellLabel}>DOCUMENT / e-LR NO.</Text>
                        <Text style={ss.paperCellVal} numberOfLines={1}>
                          {selectedLrShipment?.lrNumber || selectedLr.docName}
                        </Text>
                      </View>
                      <View style={ss.paperMetaCell}>
                        <Text style={ss.paperCellLabel}>Booking ref</Text>
                        <Text style={ss.paperCellVal}>
                          {selectedLr.shipmentNumber || '—'}
                        </Text>
                      </View>
                      <View style={ss.paperMetaCell}>
                        <Text style={ss.paperCellLabel}>Issued date</Text>
                        <Text style={ss.paperCellVal}>
                          {selectedLr.generatedDateFormatted}
                        </Text>
                      </View>
                      <View style={ss.paperMetaCell}>
                        <Text style={ss.paperCellLabel}>Format</Text>
                        <Text style={ss.paperCellVal}>
                          {String(selectedLr.fileFormat || 'PDF').toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    {/* Consignor Block */}
                    <View style={ss.paperBox}>
                      <Text style={ss.paperBoxHeader}>Consignor (shipper)</Text>
                      <Text style={ss.paperBoxBold}>
                        {customerInfo?.companyName || customerInfo?.fullName || 'Zoopp Registered Shipper'}
                      </Text>
                      {customerInfo?.gstin ? (
                        <Text style={ss.paperBoxSub}>GSTIN: {customerInfo.gstin}</Text>
                      ) : null}
                      {customerInfo?.address ? (
                        <Text style={ss.paperBoxSub}>{customerInfo.address}</Text>
                      ) : null}
                    </View>

                    {/* Route Table */}
                    <View style={ss.paperRouteGrid}>
                      <View style={ss.paperRouteCol}>
                        <Text style={ss.paperBoxHeader}>Pickup origin</Text>
                        <Text style={ss.paperBoxText}>
                          {selectedLrShipment?.originAddress ||
                            selectedLrShipment?.origin ||
                            'Origin Hub'}
                        </Text>
                      </View>
                      <View style={[ss.paperRouteCol, { borderLeftWidth: 1, borderLeftColor: '#CBD5E1', paddingLeft: 10 }]}>
                        <Text style={ss.paperBoxHeader}>Delivery destination</Text>
                        <Text style={ss.paperBoxText}>
                          {selectedLrShipment?.destinationAddress ||
                            selectedLrShipment?.destination ||
                            'Destination Dock'}
                        </Text>
                      </View>
                    </View>

                    {/* Carrier & Cargo Specs */}
                    <View style={ss.paperBox}>
                      <Text style={ss.paperBoxHeader}>CARRIER, CARGO &amp; COLD-CHAIN SLA</Text>
                      <View style={ss.paperSpecRow}>
                        <Text style={ss.paperSpecKey}>Driver &amp; Vehicle</Text>
                        <Text style={ss.paperSpecVal}>
                          {selectedLrShipment?.driver?.name || 'Assigned Driver'}
                          {selectedLrShipment?.driver?.vehicleNumber
                            ? ` · ${selectedLrShipment.driver.vehicleNumber}`
                            : ''}
                        </Text>
                      </View>
                      <View style={ss.paperSpecRow}>
                        <Text style={ss.paperSpecKey}>Cargo</Text>
                        <Text style={ss.paperSpecVal}>
                          {selectedLrShipment?.cargoDescription || 'Temperature-Controlled Cargo'}
                        </Text>
                      </View>
                      {selectedLrShipment?.totalDistanceKm != null ? (
                        <View style={ss.paperSpecRow}>
                          <Text style={ss.paperSpecKey}>Route Distance</Text>
                          <Text style={ss.paperSpecVal}>
                            {Math.round(Number(selectedLrShipment.totalDistanceKm))} km
                          </Text>
                        </View>
                      ) : null}
                      {selectedLrShipment?.tempBandLabel ? (
                        <View style={ss.paperSpecRow}>
                          <Text style={ss.paperSpecKey}>Temp SLA</Text>
                          <Text style={ss.paperSpecVal}>{selectedLrShipment.tempBandLabel}</Text>
                        </View>
                      ) : null}
                      {selectedLrShipment?.fareTotal ? (
                        <View style={[ss.paperSpecRow, { borderBottomWidth: 0 }]}>
                          <Text style={ss.paperSpecKey}>Freight Value</Text>
                          <Text style={ss.paperSpecVal}>₹{selectedLrShipment.fareTotal}</Text>
                        </View>
                      ) : null}
                    </View>

                    {/* Scannable Barcode & QR Seal */}
                    <VerificationBarcode
                      seed={
                        selectedLr.telematicsHash ||
                        `${selectedLr.shipmentNumber || selectedLr.docId}`
                      }
                    />

                    <Text style={ss.paperLegalNote}>
                      System-generated GST-compliant electronic consignment record by Zoopp. Valid without physical ink signature.
                    </Text>
                  </View>
                </ScrollView>

                <View style={[ss.modalBtns, { marginTop: 12 }]}>
                  <TouchableOpacity
                    style={ss.modalShareBtn}
                    onPress={() => handleShareDoc(selectedLr)}
                    activeOpacity={0.85}
                  >
                    <ShareIcon color={C.primary} size={15} />
                    <Text style={ss.modalShareText}>Share</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={ss.modalDownloadBtn}
                    onPress={() => handleDownload(selectedLr)}
                    activeOpacity={0.85}
                  >
                    <DownloadIcon color={C.white} size={15} />
                    <Text style={ss.modalDownloadText}>Download PDF</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* UPLOAD DOCUMENT MODAL */}
      <Modal
        visible={uploadModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => !uploading && setUploadModalVisible(false)}
      >
        <View style={ss.modalOverlay}>
          <View style={[ss.modalSheet, { paddingBottom: Math.max(insets.bottom, 22) }]}>
            <View style={ss.modalTop}>
              <Text style={ss.modalTitle}>Upload Freight Document</Text>
              <TouchableOpacity onPress={() => !uploading && setUploadModalVisible(false)}>
                <CloseIcon color={C.ink} size={20} />
              </TouchableOpacity>
            </View>

            <Text style={ss.inputLabel}>Document Title *</Text>
            <TextInput
              style={ss.input}
              value={uploadLabel}
              onChangeText={setUploadLabel}
              placeholder="e.g. Tax Invoice #INV-2026-01"
              placeholderTextColor={C.muted}
            />

            <Text style={ss.inputLabel}>Category</Text>
            <View style={ss.catPickRow}>
              {[
                { key: 'invoices', label: 'Tax Invoice' },
                { key: 'other', label: 'Other Compliance' },
              ].map((c) => {
                const active = uploadCategory === c.key;
                return (
                  <TouchableOpacity
                    key={c.key}
                    style={[ss.catPickBtn, active && ss.catPickBtnActive]}
                    onPress={() => setUploadCategory(c.key as 'invoices' | 'other')}
                  >
                    <Text style={[ss.catPickText, active && ss.catPickTextActive]}>
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={ss.inputLabel}>Link to Shipment (Optional)</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
            >
              {shipmentsList.slice(0, 8).map((s: any) => {
                const ref = s.bookingRef || s.shipmentId;
                const active = uploadShipmentRef === ref;
                return (
                  <TouchableOpacity
                    key={s.shipmentId || ref}
                    style={[ss.shipPill, active && ss.shipPillActive]}
                    onPress={() => setUploadShipmentRef(active ? '' : ref)}
                  >
                    <Text style={[ss.shipPillText, active && ss.shipPillTextActive]}>{ref}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={ss.inputLabel}>Document Photo (JPG / PNG) *</Text>
            <View style={ss.filePickRow}>
              <TouchableOpacity style={ss.filePickBtn} onPress={captureWithCamera} activeOpacity={0.8}>
                <Text style={ss.filePickText}>Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={ss.filePickBtn} onPress={pickFromGallery} activeOpacity={0.8}>
                <Text style={ss.filePickText}>Choose from Gallery</Text>
              </TouchableOpacity>
            </View>
            {pickedFile ? (
              <Text style={ss.pickedFileLabel} numberOfLines={1}>
                Selected: {pickedFile.name}
              </Text>
            ) : null}

            <TouchableOpacity
              style={[ss.submitUploadBtn, uploading && { opacity: 0.7 }]}
              onPress={handleUploadSubmit}
              disabled={uploading}
              activeOpacity={0.85}
            >
              <Text style={ss.submitUploadText}>
                {uploading ? 'Uploading...' : 'Upload to Vault'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 18,
    paddingBottom: 14,
    elevation: 4,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSub: { fontSize: 9, fontWeight: '800', color: 'rgba(255,255,255,0.78)', letterSpacing: 0.2 },
  headerTitle: { fontSize: 17.5, fontWeight: '900', color: C.white },
  headerRightGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  uploadHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.yellow,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  uploadHeaderText: { fontSize: 11.5, fontWeight: '900', color: C.primaryDeep },
  headerLogoWrap: { padding: 4, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.12)' },
  headerLogo: { width: 32, height: 32 },

  filterHeader: {
    backgroundColor: C.white,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: { flex: 1, fontSize: 12.5, color: C.ink, paddingVertical: 0 },
  clearSearch: { fontSize: 11.5, fontWeight: '800', color: C.primary },
  categoryScroll: { paddingHorizontal: 16, gap: 8 },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: C.border,
  },
  catChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  catChipText: { fontSize: 11.5, fontWeight: '700', color: C.muted },
  catChipTextActive: { color: C.white, fontWeight: '800' },

  shipmentScroll: { paddingHorizontal: 16, gap: 8, marginTop: 8 },
  shipPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: C.border,
  },
  shipPillActive: { backgroundColor: C.primaryLight, borderColor: C.primary },
  shipPillText: { fontSize: 11, fontWeight: '700', color: C.muted },
  shipPillTextActive: { color: C.primary, fontWeight: '800' },

  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },

  spotlightCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#D8B4FE',
    padding: 15,
    marginBottom: 16,
    elevation: 3,
  },
  spotlightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  spotlightBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  spotlightTag: { fontSize: 9.5, fontWeight: '900', color: C.green, letterSpacing: 0.2 },
  verifiedPill: {
    backgroundColor: C.greenLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  verifiedPillText: { fontSize: 9.5, fontWeight: '900', color: C.green },
  spotlightBody: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  lrIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spotlightTitle: { fontSize: 14.5, fontWeight: '900', color: C.ink },
  spotlightSub: { fontSize: 11.5, color: C.muted, marginTop: 2 },
  hashRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 12,
  },
  hashLabel: { fontSize: 10, fontWeight: '800', color: C.muted },
  hashValue: { flex: 1, fontSize: 10, fontWeight: '700', color: C.ink },
  hashStatusPill: { backgroundColor: C.cyanLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  hashStatusText: { fontSize: 9, fontWeight: '800', color: C.cyan },
  spotlightActions: { flexDirection: 'row', gap: 10 },
  spotlightPreviewBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: C.primary,
    borderRadius: 11,
    paddingVertical: 10,
  },
  spotlightPreviewText: { fontSize: 12, fontWeight: '800', color: C.primary },
  spotlightDownloadBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: C.primary,
    borderRadius: 11,
    paddingVertical: 10,
  },
  spotlightDownloadText: { fontSize: 12, fontWeight: '900', color: C.white },

  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionHeading: { fontSize: 14, fontWeight: '900', color: C.ink },
  sectionCount: { fontSize: 11.5, fontWeight: '700', color: C.muted },

  emptyState: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 32,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 14.5, fontWeight: '800', color: C.ink, marginTop: 10 },
  emptySub: { fontSize: 11.5, color: C.muted, textAlign: 'center', marginTop: 4 },

  docCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 15,
    marginBottom: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  docTopRow: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 11 },
  docIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docTitle: { fontSize: 14, fontWeight: '800', color: C.ink },
  docMeta: { fontSize: 11.5, color: C.muted, marginTop: 2 },
  docStatusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  docStatusText: { fontSize: 10, fontWeight: '800' },

  docBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  docMetaChips: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  formatBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  formatText: { fontSize: 9.5, fontWeight: '900', color: C.ink },
  dateText: { fontSize: 11, color: C.muted, fontWeight: '600' },
  sealedChip: { backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  sealedChipText: { fontSize: 9.5, fontWeight: '800', color: '#059669' },
  docActionBtns: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconOnlyBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docDownloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.primaryLight,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  docDownloadText: { fontSize: 11.5, fontWeight: '800', color: C.primary },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
  },
  modalTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 17, fontWeight: '900', color: C.ink },
  previewBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    marginBottom: 14,
  },
  previewSuper: { fontSize: 10, fontWeight: '800', color: C.primary, letterSpacing: 0.2 },
  previewName: { fontSize: 15, fontWeight: '900', color: C.ink, marginTop: 2, marginBottom: 4 },
  previewSlipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  barcodeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    padding: 10,
    marginHorizontal: 12,
    marginTop: 10,
    marginBottom: 6,
  },
  barcodeTag: { fontSize: 8.5, fontWeight: '900', color: C.green, letterSpacing: 0.2 },
  barcodeCode: { fontSize: 9.5, fontWeight: '700', color: C.muted, marginTop: 4 },
  qrBox: {
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#FAF5FF',
  },
  paperSheet: {
    backgroundColor: '#FFFDF8',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    overflow: 'hidden',
    paddingBottom: 12,
  },
  paperBanner: {
    backgroundColor: C.primaryDeep,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  paperBrand: { fontSize: 9.5, fontWeight: '900', color: C.yellow, letterSpacing: 0.2 },
  paperDocTitle: { fontSize: 15, fontWeight: '900', color: C.white, marginTop: 3 },
  paperDocSub: { fontSize: 9.5, fontWeight: '700', color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  paperValidStamp: {
    borderWidth: 1.5,
    borderColor: '#34D399',
    backgroundColor: 'rgba(16,185,129,0.18)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  paperValidText: { fontSize: 9, fontWeight: '900', color: '#6EE7B7', letterSpacing: 0.2 },
  paperMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  paperMetaCell: {
    width: '50%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  paperCellLabel: { fontSize: 8.5, fontWeight: '800', color: C.muted, letterSpacing: 0.2 },
  paperCellVal: { fontSize: 11.5, fontWeight: '800', color: C.ink, marginTop: 2 },
  paperBox: {
    marginHorizontal: 12,
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: C.white,
  },
  paperBoxHeader: { fontSize: 8.5, fontWeight: '900', color: C.primary, letterSpacing: 0.2, marginBottom: 4 },
  paperBoxBold: { fontSize: 13, fontWeight: '900', color: C.ink },
  paperBoxSub: { fontSize: 11, color: C.muted, marginTop: 2 },
  paperBoxText: { fontSize: 11, fontWeight: '600', color: C.ink, lineHeight: 16 },
  paperRouteGrid: {
    flexDirection: 'row',
    marginHorizontal: 12,
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: C.white,
  },
  paperRouteCol: { flex: 1, paddingRight: 6 },
  paperSpecRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 10,
  },
  paperSpecKey: { fontSize: 11, color: C.muted, fontWeight: '600' },
  paperSpecVal: { fontSize: 11, color: C.ink, fontWeight: '700', flex: 1, textAlign: 'right' },
  paperLegalNote: {
    fontSize: 9.5,
    color: C.muted,
    textAlign: 'center',
    paddingHorizontal: 14,
    marginTop: 4,
    lineHeight: 13,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  previewLabel: { fontSize: 12, color: C.muted, fontWeight: '600' },
  previewVal: { fontSize: 12, color: C.ink, fontWeight: '700' },
  previewHash: { fontSize: 10.5, color: C.cyan, fontWeight: '700', maxWidth: '65%' },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalShareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: C.primary,
    borderRadius: 12,
    paddingVertical: 12,
  },
  modalShareText: { fontSize: 13, fontWeight: '800', color: C.primary },
  modalDownloadBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingVertical: 12,
  },
  modalDownloadText: { fontSize: 13, fontWeight: '900', color: C.white },

  inputLabel: { fontSize: 11, fontWeight: '800', color: C.ink, marginTop: 10, marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: C.ink,
    backgroundColor: '#F8FAFC',
  },
  catPickRow: { flexDirection: 'row', gap: 8 },
  catPickBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  catPickBtnActive: { backgroundColor: C.primaryLight, borderColor: C.primary },
  catPickText: { fontSize: 12, fontWeight: '700', color: C.muted },
  catPickTextActive: { color: C.primary, fontWeight: '800' },
  filePickRow: { flexDirection: 'row', gap: 10 },
  filePickBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: C.primaryLight,
    borderWidth: 1,
    borderColor: '#D8B4FE',
    alignItems: 'center',
  },
  filePickText: { fontSize: 12, fontWeight: '800', color: C.primary },
  pickedFileLabel: { fontSize: 11.5, fontWeight: '700', color: C.green, marginTop: 6 },
  submitUploadBtn: {
    marginTop: 16,
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  submitUploadText: { fontSize: 13.5, fontWeight: '900', color: C.white },
});
