/**
 * booking/screens/HiringModelRouteScreen.tsx
 * Full 4-step FTL Booking Wizard — Clean, extraordinary enterprise UI.
 * Features:
 *   - Route with dynamic stops: A1 (Pickup) -> optional A2, A3 (Via stops) -> final Delivery (A2 or A3/A4)
 *   - Interactive modal DateTimePicker with visual calendar & cold-chain time slots
 *   - Preferred Truck Size Dropdown Selector with payload & dimensions
 *   - Strictly aligned with cutomerapilist.md Screens 7–10
 */
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, StatusBar, Platform, Image, Modal, ActivityIndicator, LogBox, Alert,
  PermissionsAndroid,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { BookingStackParamList } from '../BookingNavigator';
import { bookingApi } from '../api/booking.api';
import { CargoTemperatureStep } from './CargoTemperatureScreen';
import { StatutoryEwayStep } from './StatutoryEwayScreen';
import { QuotePaymentStep } from './QuoteScreen';

const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyAfbGevzVcvG6RHzKy1BIYOVSQRbNg';

let MapLibreGL: any = null;
try {
  MapLibreGL = require('@maplibre/maplibre-react-native').default;
  LogBox.ignoreLogs([
    'Request failed due to a permanent error',
    'The status provided (0) is outside the range',
    'MapLibre warning',
  ]);
} catch {
  MapLibreGL = null;
}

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
  cardBg: '#FFFFFF',
  teal: '#0C827D',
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









// ─── SVG Icons ────────────────────────────────────────────────────────────────
function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function ChevronDown({ color = C.muted, size = 18 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9l6 6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function ArrowRight({ color = C.white, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12h14M13 6l6 6-6 6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function SnowflakeIcon({ color = '#38BDF8', size = 18 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07L19.07 4.93" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Circle cx={12} cy={12} r={2} fill={color} />
    </Svg>
  );
}
function LocationPinIcon({ color = C.primary, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Circle cx={12} cy={10} r={3} stroke={color} strokeWidth={2} />
    </Svg>
  );
}
function TruckIcon({ color = C.white, size = 20 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M15 18H9" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Circle cx={17} cy={18} r={2} stroke={color} strokeWidth={2} />
      <Circle cx={7} cy={18} r={2} stroke={color} strokeWidth={2} />
    </Svg>
  );
}
function PlusIcon({ color = C.white, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}
function CloseIcon({ color = C.red, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 6L6 18M6 6l12 12" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function CheckIcon({ color = C.white }: { color?: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Path d="M5 13l4 4L19 7" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function LockIcon({ color = C.yellow, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={10} width={16} height={11} rx={2} stroke={color} strokeWidth={2} />
      <Path d="M8 10V7a4 4 0 1 1 8 0v3" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}
function ClockIcon({ color = C.primary, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
      <Path d="M12 7v5l3 3" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function CalendarIcon({ color = C.primary, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3} y={4} width={18} height={18} rx={2} stroke={color} strokeWidth={2} />
      <Path d="M16 2v4M8 2v4M3 10h18" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

// ─── STEP PROGRESS BAR ────────────────────────────────────────────────────────
const STEP_LABELS = ['Route & Truck', 'Cargo SLA', 'Statutory', 'Quote'];

function StepProgressBar({ currentStep }: { currentStep: number }) {
  return (
    <View style={ss.stepBar}>
      {STEP_LABELS.map((label, i) => {
        const stepNum = i + 1;
        const isDone = stepNum < currentStep;
        const isActive = stepNum === currentStep;
        const circleColor = isDone ? C.green : isActive ? C.primary : '#CBD5E1';
        const textColor = isDone ? C.green : isActive ? C.primary : C.muted;
        return (
          <React.Fragment key={label}>
            <View style={ss.stepItem}>
              <View style={[ss.stepCircle, { backgroundColor: circleColor }]}>
                {isDone ? (
                  <CheckIcon color={C.white} />
                ) : (
                  <Text style={ss.stepNumText}>{stepNum}</Text>
                )}
              </View>
              <Text style={[ss.stepLabel, { color: textColor }]}>{label}</Text>
            </View>
            {i < STEP_LABELS.length - 1 && (
              <View style={[ss.stepConnector, { backgroundColor: isDone ? C.green : '#CBD5E1' }]} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

// ─── CARGO LINE FORM ──────────────────────────────────────────────────────────


// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function HiringModelRouteScreen({ initialStep = 1 }: { initialStep?: number }) {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0);

  // Wizard step
  const [step, setStep] = useState(initialStep);

  // Step 1: Hiring Model
  const [hiringModel, setHiringModel] = useState('on_call');
  const [contractModalPlan, setContractModalPlan] = useState<{ id: string; label: string } | null>(null);
  const [contractTripsEst, setContractTripsEst] = useState('');
  const [contractNotes, setContractNotes] = useState('');
  const [submittingContract, setSubmittingContract] = useState(false);

  const handleSubmitContractRequest = async () => {
    if (!contractModalPlan || submittingContract) return;
    setSubmittingContract(true);
    try {
      const res = await bookingApi.requestContract({
        contractType: contractModalPlan.id,
        planLabel: contractModalPlan.label,
        estimatedTripsPerMonth: contractTripsEst.trim() || undefined,
        notes: contractNotes.trim() || undefined,
      });
      setContractModalPlan(null);
      setContractTripsEst('');
      setContractNotes('');
      Alert.alert(
        'Contract Request Sent',
        res?.message || `Your ${contractModalPlan.label} inquiry has been sent to Zoopp Enterprise Sales.`,
      );
    } catch (err: any) {
      Alert.alert('Request Failed', err?.message || 'Unable to submit contract request right now.');
    } finally {
      setSubmittingContract(false);
    }
  };

  // Step 1: Route Stops
  // Stop A1 (Pickup)
  const [pickupAddress, setPickupAddress] = useState('');
  const [pickupCoords, setPickupCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  // Intermediate Stops (e.g. Stop A2, A3)
  const [intermediateStops, setIntermediateStops] = useState<{ id: string; address: string }[]>([]);
  // Delivery Stop (A2 if 0 intermediate stops, A3 if 1 stop, etc.)
  const [dropAddress, setDropAddress] = useState('');
  const [dropCoords, setDropCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  // Step 1: Date & Time Picker State
  const [pickupDateObj, setPickupDateObj] = useState(new Date());
  const [nativePickerMode, setNativePickerMode] = useState<'date' | 'time' | null>(null);
  const [selectedDay, setSelectedDay] = useState(28);
  const [selectedMonth] = useState('November 2026');
  const [formattedPickupDate, setFormattedPickupDate] = useState(
    new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }),
  );
  const [pickupHour, setPickupHour] = useState(12);
  const [pickupMinute, setPickupMinute] = useState('00');
  const [pickupAmPm, setPickupAmPm] = useState<'AM' | 'PM'>('PM');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
  );
  const [isDateTimePickerVisible, setIsDateTimePickerVisible] = useState(false);
  const [pickerActiveTab, setPickerActiveTab] = useState<'date' | 'time'>('date');

  // Step 1: Vehicle Dropdown State
  const [vehicleClassId, setVehicleClassId] = useState('eicher_20ft');
  const [isVehicleDropdownOpen, setIsVehicleDropdownOpen] = useState(false);

  // Step 1: Master API Data & Location Picker State
  const [hiringModels, setHiringModels] = useState<any[]>([]);
  const [loadingModels, setLoadingModels] = useState(true);
  const [vehicleClasses, setVehicleClasses] = useState<any[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [savedLocations, setSavedLocations] = useState<any[]>([]);
  const [originPincode, setOriginPincode] = useState('');
  const [destinationPincode, setDestinationPincode] = useState('');
  const [serviceability, setServiceability] = useState<any>(null);
  const [checkingServiceability, setCheckingServiceability] = useState(false);
  const [locationPickerTarget, setLocationPickerTarget] = useState<'pickup' | 'drop' | number | null>(null);
  const [placeQuery, setPlaceQuery] = useState('');
  const [placePredictions, setPlacePredictions] = useState<any[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [mapRegion, setMapRegion] = useState({
    latitude: 19.2967,
    longitude: 73.0631,
    latitudeDelta: 0.015,
    longitudeDelta: 0.015,
  });
  const [mapSelectedAddress, setMapSelectedAddress] = useState('');
  const [mapSelectedPincode, setMapSelectedPincode] = useState('');
  const [geocodingMap, setGeocodingMap] = useState(false);
  const [mapZoom, setMapZoom] = useState(17);

  const cameraRef = React.useRef<any>(null);
  const geocodeTimerRef = React.useRef<any>(null);

  const reverseGeocodeCoords = (lat: number, lng: number) => {
    if (geocodeTimerRef.current) clearTimeout(geocodeTimerRef.current);
    geocodeTimerRef.current = setTimeout(async () => {
      setGeocodingMap(true);
      const fetchWithTimeout = (url: string, ms = 3500, headers?: any) => {
        const timeoutPromise = new Promise<null>((resolve) =>
          setTimeout(() => resolve(null), ms),
        );
        const reqPromise = fetch(url, { headers: headers || { Accept: 'application/json' } })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
        return Promise.race([reqPromise, timeoutPromise]);
      };

      try {
        // Query Nominatim (full village/road/taluk/district/pincode) + ArcGIS + Photon + BigDataCloud in parallel
        const [nomRes, arcRes, photonRes, bdcRes] = await Promise.allSettled([
          fetchWithTimeout(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1&zoom=18`,
            5000,
            { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 ColdRoute/1.0' },
          ),
          fetchWithTimeout(
            `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?f=json&location=${lng},${lat}&featureTypes=PointAddress,StreetAddress,POI,Locality`,
            3500,
          ),
          fetchWithTimeout(
            `https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&limit=5`,
            3500,
          ),
          fetchWithTimeout(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
            3500,
          ),
        ]);

        const nom = nomRes.status === 'fulfilled' ? nomRes.value : null;
        const arcAddr = arcRes.status === 'fulfilled' ? arcRes.value?.address : null;

        if (nom?.display_name) {
          const cleanNom = String(nom.display_name).replace(/,\s*India$/i, '').trim();
          const arcPoi =
            arcAddr?.PlaceName &&
              arcAddr.PlaceName !== nom?.address?.postcode &&
              !cleanNom.toLowerCase().includes(String(arcAddr.PlaceName).toLowerCase())
              ? String(arcAddr.PlaceName).trim()
              : '';
          const rawAddr = arcPoi ? `${arcPoi}, ${cleanNom}` : cleanNom;
          const seenSeg: string[] = [];
          const normSeg = (v: string) =>
            v
              .toLowerCase()
              .replace(/\b(taluk|taluka|tehsil|district|subdistrict|division)\b/g, '')
              .replace(/[^a-z0-9]/g, '');
          const isDupSeg = (v: string) => {
            const n = normSeg(v);
            if (!n) return true;
            return seenSeg.some(
              (k) =>
                k === n ||
                (n.length >= 4 &&
                  k.length >= 4 &&
                  (k.startsWith(n) || n.startsWith(k)) &&
                  Math.abs(k.length - n.length) <= 2),
            );
          };
          const deduped = rawAddr
            .split(',')
            .map((s) => s.trim())
            .filter((s) => {
              if (!s || isDupSeg(s)) return false;
              seenSeg.push(normSeg(s));
              return true;
            });
          setMapSelectedAddress(deduped.join(', '));
          const pc = nom?.address?.postcode || arcAddr?.Postal || '';
          if (pc) setMapSelectedPincode(String(pc));
          return;
        }

        const features: any[] =
          photonRes.status === 'fulfilled' && Array.isArray(photonRes.value?.features)
            ? photonRes.value.features
            : [];
        const bdc = bdcRes.status === 'fulfilled' ? bdcRes.value : null;

        const bestPhoton =
          features.find((f) => f?.properties?.street || f?.properties?.name) ||
          features[0] ||
          null;
        const p = bestPhoton?.properties || {};
        const streetFeature = features.find((f) => f?.properties?.street)?.properties;
        const postcodeFeature = features.find((f) => f?.properties?.postcode)?.properties;

        const adminList: any[] = Array.isArray(bdc?.localityInfo?.administrative)
          ? bdc.localityInfo.administrative
          : [];
        const districtObj = adminList.find((a) =>
          String(a?.description || '').toLowerCase().includes('district'),
        );

        const resolvedPincode =
          arcAddr?.Postal ||
          p.postcode ||
          postcodeFeature?.postcode ||
          bdc?.postcode ||
          '';

        const arcPlace =
          arcAddr?.PlaceName && arcAddr.PlaceName !== resolvedPincode
            ? arcAddr.PlaceName
            : '';
        const arcStreet = arcAddr?.Address || '';
        const arcNeighborhood = arcAddr?.Neighborhood || arcAddr?.District || '';

        const autoStreet = [
          arcPlace,
          arcStreet,
          p.housenumber && (p.street || streetFeature?.street)
            ? `${p.housenumber} ${p.street || streetFeature?.street}`
            : null,
          p.name,
          p.street || streetFeature?.street,
        ]
          .map((v) => (v ? String(v).trim() : ''))
          .filter(Boolean)
          .filter((v, i, a) => a.indexOf(v) === i)
          .join(', ');

        const parts = [
          autoStreet,
          arcNeighborhood,
          p.suburb || p.locality || bdc?.locality,
          arcAddr?.City || p.district || p.city || p.town || p.village || bdc?.city,
          arcAddr?.Subregion || districtObj?.name,
          arcAddr?.Region || p.state || bdc?.principalSubdivision,
          resolvedPincode,
        ]
          .map((v) => (v ? String(v).trim() : ''))
          .filter(Boolean);

        // Smart deduplication preserving order (catches spelling variants like Amparu / Ampar)
        const seenNorms: string[] = [];
        const uniqueParts: string[] = [];
        for (const part of parts) {
          const n = part
            .toLowerCase()
            .replace(/\b(taluk|taluka|tehsil|district|subdistrict|division)\b/g, '')
            .replace(/[^a-z0-9]/g, '');
          if (!n) continue;
          const dup = seenNorms.some(
            (k) =>
              k === n ||
              (n.length >= 4 &&
                k.length >= 4 &&
                (k.startsWith(n) || n.startsWith(k)) &&
                Math.abs(k.length - n.length) <= 2),
          );
          if (!dup) {
            seenNorms.push(n);
            uniqueParts.push(part);
          }
        }

        if (uniqueParts.length > 0) {
          setMapSelectedAddress(uniqueParts.join(', '));
          if (resolvedPincode) setMapSelectedPincode(String(resolvedPincode));
          return;
        }
      } catch (err) {
        console.log('📍 [GEOCODE ERROR]:', err);
      } finally {
        setGeocodingMap(false);
      }
      setMapSelectedAddress((prev) => prev || `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
    }, 400);
  };

  const locateMe = async () => {
    try {
      if (Platform.OS === 'android') {
        const fine = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        if (fine !== PermissionsAndroid.RESULTS.GRANTED) {
          const coarse = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          );
          if (coarse !== PermissionsAndroid.RESULTS.GRANTED) {
            return;
          }
        }
      }
      const Geolocation = require('@react-native-community/geolocation').default;
      const onSuccess = (pos: any) => {
        const { latitude, longitude } = pos.coords;
        setMapRegion((prev) => ({ ...prev, latitude, longitude }));
        cameraRef.current?.setCamera({
          centerCoordinate: [longitude, latitude],
          zoomLevel: 17,
          animationDuration: 600,
        });
        reverseGeocodeCoords(latitude, longitude);
      };
      Geolocation.getCurrentPosition(
        onSuccess,
        () => {
          // Fallback to network/coarse location if high-accuracy GPS times out indoors
          Geolocation.getCurrentPosition(
            onSuccess,
            () => { },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
          );
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 },
      );
    } catch {
      // Geolocation native module not linked yet
    }
  };

  useEffect(() => {
    locateMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingModels(true);
        const res = await bookingApi.getHiringModels();
        console.log('📡 [API] GET /master/hiring-models:', res);
        const raw = res?.data ?? res;
        const list = Array.isArray(raw)
          ? raw
          : raw?.hiringModels ?? raw?.models ?? [];
        if (mounted && list.length > 0) {
          setHiringModels(list);
          if (!list.some((m: any) => (m.id || m.code) === hiringModel)) {
            setHiringModel(list[0].id || list[0].code);
          }
        }
        try {
          const acc: any = await bookingApi.getCustomerAccount();
          if (mounted && acc?.business?.gstin) {
            setConsignorGstin((prev: string) => prev || acc.business.gstin);
          }
        } catch { }
      } catch {
        // Keep empty on error; UI will show retry/empty state
      } finally {
        if (mounted) setLoadingModels(false);
      }
    })();

    (async () => {
      try {
        const res = await bookingApi.getSavedLocations();
        console.log('📡 [API] GET /customer/saved-locations:', res);
        const list = Array.isArray(res) ? res : res?.data ?? res?.locations ?? [];
        if (mounted) setSavedLocations(list);
      } catch {
        // Optional saved locations
      }
    })();

    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingVehicles(true);
        const res = await bookingApi.getVehicleClasses(hiringModel);
        console.log('📡 [API] GET /master/vehicle-classes:', res);
        const list = Array.isArray(res) ? res : res?.data ?? res?.vehicleClasses ?? [];
        if (mounted) {
          setVehicleClasses(list);
          if (list.length > 0 && !list.some((v: any) => v.id === vehicleClassId)) {
            setVehicleClassId(list[0].id);
          }
        }
      } catch {
        if (mounted) setVehicleClasses([]);
      } finally {
        if (mounted) setLoadingVehicles(false);
      }
    })();
    return () => { mounted = false; };
  }, [hiringModel]);

  useEffect(() => {
    if (!/^\d{6}$/.test(originPincode) || !/^\d{6}$/.test(destinationPincode)) {
      setServiceability(null);
      return;
    }
    let mounted = true;
    (async () => {
      try {
        setCheckingServiceability(true);
        const res = await bookingApi.checkServiceability(originPincode, destinationPincode, {
          originLat: pickupCoords?.latitude,
          originLng: pickupCoords?.longitude,
          destinationLat: dropCoords?.latitude,
          destinationLng: dropCoords?.longitude,
        });
        console.log('📡 [API] GET /master/serviceability:', res);
        if (mounted) setServiceability(res?.data ?? res);
      } catch (e: any) {
        if (mounted) setServiceability({ serviceable: false, message: e?.message || 'Route check unavailable' });
      } finally {
        if (mounted) setCheckingServiceability(false);
      }
    })();
    return () => { mounted = false; };
  }, [
    originPincode,
    destinationPincode,
    pickupCoords?.latitude,
    pickupCoords?.longitude,
    dropCoords?.latitude,
    dropCoords?.longitude,
  ]);

  const searchTimerRef = React.useRef<any>(null);

  const searchGooglePlaces = (text: string) => {
    setPlaceQuery(text);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (text.trim().length < 2) {
      setPlacePredictions([]);
      setSearchingPlaces(false);
      return;
    }
    setSearchingPlaces(true);
    searchTimerRef.current = setTimeout(async () => {
      const fetchJsonTimeout = async (url: string, headers?: any, ms = 3500) => {
        const ctrl = new AbortController();
        const timeoutPromise = new Promise<null>((resolve) =>
          setTimeout(() => {
            try { ctrl.abort(); } catch { }
            resolve(null);
          }, ms),
        );
        const reqPromise = fetch(url, { headers, signal: ctrl.signal })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
        return Promise.race([reqPromise, timeoutPromise]);
      };

      try {
        const q = text.trim();
        const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`;
        const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lat=${mapRegion.latitude}&lon=${mapRegion.longitude}`;
        const arcUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&SingleLine=${encodeURIComponent(q)}&countryCode=IND&maxLocations=5&outFields=Match_addr,LongLabel,PlaceName,City,Subregion,Region,Postal`;

        const [nomRes, arcRes, photonRes] = await Promise.allSettled([
          fetchJsonTimeout(
            nomUrl,
            { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 ColdRoute/1.0' },
            3500,
          ),
          fetchJsonTimeout(arcUrl, { Accept: 'application/json' }, 3500),
          fetchJsonTimeout(photonUrl, { Accept: 'application/json' }, 3500),
        ]);

        let mapped: any[] = [];
        if (nomRes.status === 'fulfilled' && Array.isArray(nomRes.value)) {
          mapped = nomRes.value.slice(0, 5).map((n: any, i: number) => ({
            ...n,
            place_id: `nom_${n.place_id || i}`,
            display_name: String(n.display_name || '').replace(/,\s*India$/i, '').trim(),
          }));
        }

        if (arcRes.status === 'fulfilled' && Array.isArray(arcRes.value?.candidates)) {
          const arcMapped = arcRes.value.candidates.slice(0, 4).map((c: any, i: number) => {
            const attr = c.attributes || {};
            const label = String(attr.LongLabel || c.address || '').replace(/,\s*IND$/i, '').trim();
            return {
              place_id: `arc_${i}_${c.location?.x || i}`,
              name: attr.PlaceName || c.address || label.split(',')[0] || 'Location',
              display_name: label,
              lon: String(c.location?.x || 0),
              lat: String(c.location?.y || 0),
              address: { postcode: attr.Postal || '' },
            };
          });
          mapped = [...mapped, ...arcMapped];
        }

        if (mapped.length < 4 && photonRes.status === 'fulfilled' && Array.isArray(photonRes.value?.features)) {
          const phMapped = photonRes.value.features
            .filter((f: any) => !f?.properties?.countrycode || f.properties.countrycode === 'IN')
            .slice(0, 4)
            .map((f: any, i: number) => {
              const p = f.properties || {};
              const coords = f.geometry?.coordinates || [0, 0];
              const parts = [p.name, p.street, p.district, p.city || p.town || p.village, p.state, p.postcode].filter(Boolean);
              const unique = parts.filter((v, idx, arr) => arr.indexOf(v) === idx);
              return {
                place_id: `ph_${p.osm_id || i}`,
                name: p.name || p.city || p.street || unique[0] || 'Location',
                display_name: unique.join(', '),
                lon: String(coords[0]),
                lat: String(coords[1]),
                address: { postcode: p.postcode || '' },
              };
            });
          mapped = [...mapped, ...phMapped];
        }

        mapped = mapped.slice(0, 7);

        setPlacePredictions(mapped);
      } catch {
        setPlacePredictions([]);
      } finally {
        setSearchingPlaces(false);
      }
    }, 280);
  };

  const handleSelectPrediction = async (item: any) => {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    const address = item.display_name || '';
    const pincode = item.address?.postcode ? String(item.address.postcode) : '';

    if (!isNaN(lat) && !isNaN(lon)) {
      setMapRegion((prev) => ({ ...prev, latitude: lat, longitude: lon }));
      cameraRef.current?.setCamera({
        centerCoordinate: [lon, lat],
        zoomLevel: 17,
        animationDuration: 600,
      });
      reverseGeocodeCoords(lat, lon);
    }
    setMapSelectedAddress(address);
    if (pincode) setMapSelectedPincode(pincode);
    setPlaceQuery(item.name || address);
    setPlacePredictions([]);
  };

  // Step 2: Temperature & Cargo
  const [tempBand, setTempBand] = useState('deep_frozen');
  const [handlingInstruction, setHandlingInstruction] = useState('');
  const [customInstruction, setCustomInstruction] = useState('');
  const [resolvedHandlingText, setResolvedHandlingText] = useState('');
  const [cargoCount, setCargoCount] = useState(1);
  const [cargoLines, setCargoLines] = useState<any[]>([
    {
      category: 'frozen_dairy_desserts',
      description: '',
      packaging: 'insulated_cartons',
      qty: '',
      weight: '',
      value: '',
      dietary: 'vegetarian',
      allergens: '',
    },
  ]);

  // Step 3: Statutory & E-Way Bill
  const [ewbType, setEwbType] = useState('existing');
  const [ewbNumber, setEwbNumber] = useState('');
  const [consigneeGstin, setConsigneeGstin] = useState('');
  const [consignorGstin, setConsignorGstin] = useState('');
  const [ewayBillId, setEwayBillId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [invoiceValue, setInvoiceValue] = useState('');
  const [hsnCode, setHsnCode] = useState('');
  const [consigneeMobile, setConsigneeMobile] = useState('');

  // Step 4: Quote & Settlement
  const [payTerms, setPayTerms] = useState('phonepe');
  const [agreedTerms, setAgreedTerms] = useState(false);

  const selectedVehicle =
    vehicleClasses.find((v: any) => v.id === vehicleClassId) ||
    vehicleClasses[0] || {
      id: '',
      label: loadingVehicles ? 'Loading vehicles...' : 'Select Vehicle',
      payload: '—',
      desc: 'Tap to choose truck size',
      popular: false,
    };

  // Helper: Add intermediate stop
  function handleAddIntermediateStop() {
    if (intermediateStops.length >= 2) return;
    setIntermediateStops([
      ...intermediateStops,
      { id: Date.now().toString(), address: '' },
    ]);
  }

  // Helper: Remove intermediate stop
  function handleRemoveIntermediateStop(index: number) {
    setIntermediateStops(intermediateStops.filter((_, i) => i !== index));
  }

  // Helper: Update intermediate stop address
  function handleUpdateIntermediateStop(index: number, text: string) {
    const updated = [...intermediateStops];
    updated[index].address = text;
    setIntermediateStops(updated);
  }

  // Delivery stop code label (A2 if 0 via stops, A3 if 1 via stop, A4 if 2 via stops)
  const deliveryCode = `A${intermediateStops.length + 2}`;

  // ─── HEADER (matches HomeScreen) ───────────────────────────────────────────
  const Header = () => (
    <View style={[ss.header, { paddingTop: Math.max(insets.top, 14), paddingBottom: 14 }]}>
      <View style={ss.headerLeft}>
        {step > 1 && (
          <TouchableOpacity
            style={ss.backBtn}
            activeOpacity={0.7}
            onPress={() => {
              if (step > 1) { setStep(step - 1); }
              else { navigation.goBack(); }
            }}
          >
            <ChevronLeft color={C.white} />
          </TouchableOpacity>
        )}
        <Text style={ss.headerTitle}>Book Truck</Text>
      </View>
    </View>
  );

  // ─── STEP 1: ROUTE, MULTI-STOP, DATETIMEPICKER & TRUCK DROPDOWN ────────────
  const Step1 = () => (
    <ScrollView style={ss.scroll} contentContainerStyle={ss.content} showsVerticalScrollIndicator={false}>
      <StepProgressBar currentStep={step} />

      {/* CARD 1: Hiring Model Selector */}
      <View style={ss.card}>
        <View style={ss.cardTitleRow}>
          <Text style={ss.cardTitle}>Hiring Model</Text>
          <Text style={ss.cardTag}>Contract type</Text>
        </View>
        <View style={ss.hiringRow}>
          {loadingModels ? (
            <View style={{ flex: 1, paddingVertical: 20, alignItems: 'center' }}>
              <ActivityIndicator color={C.primary} />
            </View>
          ) : (
            hiringModels.map((m: any) => {
              const id = m.id || m.code;
              const isSel = hiringModel === id;
              const isDisabled = m.enabled === false;
              const tagText = m.requiresContract ? 'CONTRACT' : (m.tag || m.badge || 'INSTANT');
              return (
                <TouchableOpacity
                  key={id}
                  style={[
                    ss.hiringTile,
                    isSel && ss.hiringTileActive,
                    isDisabled && ss.hiringTileContract,
                  ]}
                  onPress={() => {
                    if (isDisabled) {
                      setContractModalPlan({ id, label: m.label || m.name || id });
                    } else {
                      setHiringModel(id);
                    }
                  }}
                  activeOpacity={0.82}
                >
                  <View style={ss.hiringRowInner}>
                    <View
                      style={[
                        ss.hiringIconBox,
                        isSel && { backgroundColor: C.primary },
                        isDisabled && { backgroundColor: '#F3E8FF' },
                      ]}
                    >
                      <TruckIcon
                        color={isSel ? C.white : C.primary}
                        size={19}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <View style={ss.hiringTitleTopRow}>
                        <Text
                          style={[ss.hiringTitle, isSel && { color: C.primary }]}
                          numberOfLines={3}
                        >
                          {m.label || m.name}
                        </Text>
                        <View
                          style={[
                            ss.hiringTagPill,
                            isSel && { backgroundColor: C.primary },
                            isDisabled && { backgroundColor: '#F3E8FF' },
                          ]}
                        >
                          <Text
                            style={[
                              ss.hiringTagText,
                              isSel && { color: C.white },
                              isDisabled && { color: C.primary },
                            ]}
                          >
                            {isDisabled ? 'ENTERPRISE' : tagText}
                          </Text>
                        </View>
                      </View>

                      <Text style={ss.hiringDesc}>
                        {isDisabled
                          ? 'Tap to request negotiated enterprise rates'
                          : m.description || m.subtitle}
                      </Text>

                      {isDisabled && (
                        <View style={[ss.hiringRequestPill, ss.hiringRequestPillBelow]}>
                          <Text style={ss.hiringRequestText}>Request →</Text>
                        </View>
                      )}
                    </View>

                    {isDisabled ? null : isSel ? (
                      <View style={ss.hiringCheck}>
                        <CheckIcon color={C.white} />
                      </View>
                    ) : (
                      <View style={ss.hiringRadioEmpty} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </View>

      {/* CARD 2: Multi-Stop Route & Pickup DateTimePicker */}
      <View style={ss.card}>
        <View style={ss.cardTitleRow}>
          <Text style={ss.cardTitle}>Route Details</Text>
          {(checkingServiceability || serviceability?.serviceable === false) && (
            <View
              style={[
                ss.servicePill,
                serviceability?.serviceable === false && { backgroundColor: C.redLight },
              ]}
            >
              <View
                style={[
                  ss.serviceDot,
                  serviceability?.serviceable === false && { backgroundColor: C.red },
                ]}
              />
              <Text
                style={[
                  ss.servicePillText,
                  serviceability?.serviceable === false && { color: C.red },
                ]}
              >
                {checkingServiceability ? 'Checking...' : 'Not Serviceable'}
              </Text>
            </View>
          )}
        </View>

        <View style={ss.routeBlock}>
          {/* 1. PICKUP DATE & TIME */}
          <View style={ss.dateTimeTriggerBar}>
            <View>
              <Text style={[ss.routePointLabel, { marginBottom: 6 }]}>Pickup date *</Text>
              <TouchableOpacity
                style={ss.dateTimeBox}
                activeOpacity={0.8}
                onPress={() => {
                  if (Platform.OS === 'android') {
                    const { DateTimePickerAndroid } = require('@react-native-community/datetimepicker');
                    DateTimePickerAndroid.open({
                      value: pickupDateObj,
                      mode: 'date',
                      minimumDate: new Date(),
                      onChange: (_e: any, selectedDate?: Date) => {
                        if (selectedDate) {
                          setPickupDateObj(selectedDate);
                          setFormattedPickupDate(
                            selectedDate.toLocaleDateString('en-IN', {
                              weekday: 'short',
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            }),
                          );
                        }
                      },
                    });
                  }
                }}
              >
                <View style={ss.dateTimeIconWrap}>
                  <CalendarIcon color={C.primary} size={17} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={ss.dateTimeValue} numberOfLines={1}>{formattedPickupDate}</Text>
                </View>
                <ChevronDown color={C.muted} size={15} />
              </TouchableOpacity>
            </View>

            <View>
              <Text style={[ss.routePointLabel, { marginBottom: 6 }]}>Pickup time *</Text>
              <TouchableOpacity
                style={ss.dateTimeBox}
                activeOpacity={0.8}
                onPress={() => {
                  if (Platform.OS === 'android') {
                    const { DateTimePickerAndroid } = require('@react-native-community/datetimepicker');
                    DateTimePickerAndroid.open({
                      value: pickupDateObj,
                      mode: 'time',
                      is24Hour: false,
                      onChange: (_e: any, selectedDate?: Date) => {
                        if (selectedDate) {
                          setPickupDateObj(selectedDate);
                          setSelectedTimeSlot(
                            selectedDate.toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                            }),
                          );
                        }
                      },
                    });
                  }
                }}
              >
                <View style={ss.dateTimeIconWrap}>
                  <ClockIcon color={C.primary} size={17} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={ss.dateTimeValue} numberOfLines={1}>{selectedTimeSlot.split('(')[0].trim()}</Text>
                </View>
                <ChevronDown color={C.muted} size={15} />
              </TouchableOpacity>
            </View>
          </View>

          {/* 2. STOP A1: PICKUP POINT */}
          <View style={ss.routePointRow}>
            <View style={ss.pickupDot}>
              <Text style={ss.pickupDotText}>A1</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={ss.stopLabelRow}>
                <Text style={ss.routePointLabel}>Pickup point *</Text>
                <Text style={ss.originTag}>Tap to pick</Text>
              </View>
              <TouchableOpacity
                style={ss.locationPickerTrigger}
                onPress={() => {
                  setPlaceQuery('');
                  setPlacePredictions([]);
                  setMapSelectedAddress(pickupAddress || '');
                  setLocationPickerTarget('pickup');
                  reverseGeocodeCoords(mapRegion.latitude, mapRegion.longitude);
                  setTimeout(locateMe, 300);
                }}
                activeOpacity={0.8}
              >
                <LocationPinIcon color={C.primary} size={15} />
                <Text style={ss.locationPickerText}>
                  {pickupAddress || 'Tap to select pickup location'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>



          {/* Connected Corridor Path */}
          <View style={ss.corridorBridge}>
            <View style={ss.corridorLine} />
            {serviceability?.estimatedDistanceKm != null && (
              <View style={ss.corridorBadge}>
                <Text style={ss.corridorBadgeText}>
                  {`${serviceability.estimatedDistanceKm} km`}
                </Text>
              </View>
            )}
          </View>

          {/* DYNAMIC INTERMEDIATE STOPS (e.g. A2, A3) */}
          {intermediateStops.map((stop, index) => {
            const stopCode = `A${index + 2}`;
            return (
              <React.Fragment key={stop.id}>
                <View style={ss.routePointRow}>
                  <View style={ss.viaDot}>
                    <Text style={ss.viaDotText}>{stopCode}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={ss.stopLabelRow}>
                      <Text style={[ss.routePointLabel, { color: C.blue }]}>
                        MIDDLE STOP ({stopCode})
                      </Text>
                      <TouchableOpacity
                        onPress={() => handleRemoveIntermediateStop(index)}
                        style={ss.removeStopBtn}
                        activeOpacity={0.7}
                      >
                        <CloseIcon color={C.red} size={13} />
                        <Text style={ss.removeStopText}>Remove</Text>
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                      style={[ss.locationPickerTrigger, { borderColor: '#BAE6FD' }]}
                      onPress={() => {
                        setPlaceQuery('');
                        setPlacePredictions([]);
                        setMapSelectedAddress(stop.address || '');
                        setLocationPickerTarget(index);
                        reverseGeocodeCoords(mapRegion.latitude, mapRegion.longitude);
                        setTimeout(locateMe, 300);
                      }}
                      activeOpacity={0.8}
                    >
                      <LocationPinIcon color={C.blue} size={15} />
                      <Text style={ss.locationPickerText}>
                        {stop.address || `Tap to select via stop ${stopCode} location`}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Connecting Line between Via and Next Stop */}
                <View style={ss.corridorBridge}>
                  <View style={ss.corridorLine} />
                </View>
              </React.Fragment>
            );
          })}

          {/* FINAL DELIVERY POINT (A2 or A3/A4) */}
          <View style={ss.routePointRow}>
            <View style={ss.dropDot}>
              <Text style={ss.dropDotText}>{deliveryCode}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={ss.stopLabelRow}>
                <Text style={ss.routePointLabel}>Delivery point *</Text>
                <Text style={ss.destTag}>Tap to pick</Text>
              </View>
              <TouchableOpacity
                style={ss.locationPickerTrigger}
                onPress={() => {
                  setPlaceQuery('');
                  setPlacePredictions([]);
                  setMapSelectedAddress(dropAddress || '');
                  setLocationPickerTarget('drop');
                  reverseGeocodeCoords(mapRegion.latitude, mapRegion.longitude);
                  setTimeout(locateMe, 300);
                }}
                activeOpacity={0.8}
              >
                <LocationPinIcon color={C.red} size={15} />
                <Text style={ss.locationPickerText}>
                  {dropAddress || 'Tap to select delivery location'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Add Via Stop Button (Allows user to add middle stop A2, A3) */}
          {intermediateStops.length < 2 && (
            <TouchableOpacity
              style={ss.addStopBtn}
              onPress={handleAddIntermediateStop}
              activeOpacity={0.8}
            >
              <View style={ss.addStopPlusCircle}>
                <PlusIcon color={C.white} size={13} />
              </View>
              <Text style={ss.addStopBtnText}>
                Add Middle Stop (Via Stop {deliveryCode})
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* CARD 3: Preferred Truck Size Dropdown */}
      <View style={ss.card}>
        <View style={ss.cardTitleRow}>
          <Text style={ss.cardTitle}>Preferred Truck Size</Text>
        </View>

        {/* Dropdown Trigger Box */}
        <TouchableOpacity
          style={[ss.truckDropdownTrigger, isVehicleDropdownOpen && ss.truckDropdownTriggerActive]}
          onPress={() => setIsVehicleDropdownOpen(!isVehicleDropdownOpen)}
          activeOpacity={0.8}
        >
          <View style={ss.truckTriggerLeft}>
            <View style={ss.truckIconBadge}>
              <TruckIcon color={C.primary} size={18} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={ss.truckTitleRow}>
                <Text style={ss.truckTriggerName}>{selectedVehicle.label}</Text>
                {selectedVehicle.popular && (
                  <View style={ss.popularTag}>
                    <Text style={ss.popularTagText}>Popular</Text>
                  </View>
                )}
              </View>
              <Text style={ss.truckTriggerSub}>
                Payload: {selectedVehicle.payloadTons != null ? `${selectedVehicle.payloadTons} Tons` : (selectedVehicle.payload || '—')} · {selectedVehicle.description || selectedVehicle.desc || 'Reefer Carrier'}
              </Text>
            </View>
          </View>
          <View style={[ss.dropdownArrowWrap, isVehicleDropdownOpen && { transform: [{ rotate: '180deg' }] }]}>
            <ChevronDown color={C.primary} size={18} />
          </View>
        </TouchableOpacity>

        {/* Expanded Dropdown List */}
        {isVehicleDropdownOpen && (
          <View style={ss.truckDropdownMenu}>
            {loadingVehicles ? (
              <View style={{ paddingVertical: 16, alignItems: 'center' }}>
                <ActivityIndicator color={C.primary} />
              </View>
            ) : vehicleClasses.length === 0 ? (
              <Text style={{ padding: 14, fontSize: 12, color: C.muted, textAlign: 'center' }}>
                No vehicles available for this hiring model.
              </Text>
            ) : (
              vehicleClasses.map((vc: any) => {
                const isSel = vehicleClassId === vc.id;
                return (
                  <TouchableOpacity
                    key={vc.id}
                    style={[ss.truckMenuItem, isSel && ss.truckMenuItemActive]}
                    onPress={() => {
                      setVehicleClassId(vc.id);
                      setIsVehicleDropdownOpen(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={ss.truckMenuLeft}>
                      <View style={[ss.truckMenuRadio, isSel && ss.truckMenuRadioActive]}>
                        {isSel && <View style={ss.truckMenuRadioInner} />}
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={ss.truckTitleRow}>
                          <Text style={[ss.truckMenuName, isSel && { color: C.primary }]} numberOfLines={1}>
                            {vc.label || vc.name}
                          </Text>
                          {vc.popular && (
                            <View style={ss.popularTag}>
                              <Text style={ss.popularTagText}>Popular</Text>
                            </View>
                          )}
                        </View>
                        <Text style={ss.truckMenuDesc} numberOfLines={1}>
                          {vc.desc || vc.description || 'Reefer Carrier'}
                        </Text>
                      </View>
                    </View>
                    <View style={ss.truckMenuRight}>
                      <View style={[ss.payloadBadge, isSel && { backgroundColor: C.primary }]}>
                        <Text style={[ss.payloadBadgeText, isSel && { color: C.white }]}>
                          {vc.payloadTons != null ? `${vc.payloadTons} Tons` : (vc.payload || vc.capacity || 'Reefer')}
                        </Text>
                      </View>
                      {isSel && (
                        <View style={ss.truckCheckPill}>
                          <CheckIcon color={C.primary} />
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        )}
      </View>

      {/* Continue CTA */}
      <TouchableOpacity
        style={ss.ctaBtn}
        activeOpacity={0.85}
        onPress={() => {
          if (!hiringModel) {
            Alert.alert('Missing Details', 'Please select a Hiring Model.');
            return;
          }
          if (!pickupAddress.trim()) {
            Alert.alert('Missing Details', 'Please select a Pickup Point.');
            return;
          }
          if (!dropAddress.trim()) {
            Alert.alert('Missing Details', 'Please select a Delivery Point.');
            return;
          }
          const sameText =
            pickupAddress.trim().toLowerCase() === dropAddress.trim().toLowerCase();
          let tooClose = false;
          if (pickupCoords && dropCoords) {
            const toRad = (v: number) => (v * Math.PI) / 180;
            const dLat = toRad(dropCoords.latitude - pickupCoords.latitude);
            const dLon = toRad(dropCoords.longitude - pickupCoords.longitude);
            const a =
              Math.sin(dLat / 2) ** 2 +
              Math.cos(toRad(pickupCoords.latitude)) *
              Math.cos(toRad(dropCoords.latitude)) *
              Math.sin(dLon / 2) ** 2;
            const km = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            tooClose = km < 0.5;
          }
          if (sameText || tooClose) {
            Alert.alert(
              'Same Pickup & Delivery',
              'Pickup and delivery point cannot be the same location. Please select a different delivery point.',
            );
            return;
          }
          if (!vehicleClassId) {
            Alert.alert('Missing Details', 'Please select a Preferred Truck Size.');
            return;
          }
          setStep(2);
        }}
      >
        <Text style={ss.ctaBtnText}>Proceed to Cargo SLA (Step 2)</Text>
        <ArrowRight color={C.primaryDeep} size={18} />
      </TouchableOpacity>

      {/* ─── PORTER-STYLE FULLSCREEN MAP & HUBS LOCATION PICKER ──────────────── */}
      <Modal
        visible={locationPickerTarget !== null}
        animationType="slide"
        onRequestClose={() => setLocationPickerTarget(null)}
      >
        <View style={{ flex: 1, backgroundColor: C.canvas }}>
          {/* Map Background */}
          <View style={{ flex: 1, position: 'relative' }}>
            {MapLibreGL && locationPickerTarget !== null && (
              <MapLibreGL.MapView
                style={{ flex: 1 }}
                mapStyle="https://tiles.openfreemap.org/styles/liberty"
                logoEnabled={false}
                attributionEnabled={false}
                onPress={(feature: any) => {
                  const coords = feature?.geometry?.coordinates;
                  if (Array.isArray(coords) && coords.length === 2) {
                    const [lng, lat] = coords;
                    cameraRef.current?.setCamera({
                      centerCoordinate: [lng, lat],
                      zoomLevel: 17,
                      animationDuration: 400,
                    });
                    reverseGeocodeCoords(lat, lng);
                  }
                }}
                onRegionDidChange={(feature: any) => {
                  const coords = feature?.geometry?.coordinates;
                  if (Array.isArray(coords) && coords.length === 2) {
                    const [lng, lat] = coords;
                    setMapRegion((prev) => ({ ...prev, latitude: lat, longitude: lng }));
                    reverseGeocodeCoords(lat, lng);
                  }
                }}
              >
                <MapLibreGL.Camera
                  ref={cameraRef}
                  defaultSettings={{
                    centerCoordinate: [mapRegion.longitude, mapRegion.latitude],
                    zoomLevel: 17,
                  }}
                />
              </MapLibreGL.MapView>
            )}

            {/* Fixed Center Pin */}
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                marginLeft: -18,
                marginTop: -36,
                alignItems: 'center',
              }}
            >
              <LocationPinIcon
                color={locationPickerTarget === 'pickup' ? C.primary : C.red}
                size={36}
              />
            </View>

            {/* Top Floating Search Bar */}
            <View style={[ss.mapTopBar, { top: insets.top + 10 }]}>
              <View style={ss.mapSearchRow}>
                <TouchableOpacity
                  onPress={() => setLocationPickerTarget(null)}
                  style={ss.mapBackBtn}
                  activeOpacity={0.7}
                >
                  <ChevronLeft color={C.ink} />
                </TouchableOpacity>
                <TextInput
                  style={ss.mapSearchInput}
                  value={placeQuery}
                  onChangeText={searchGooglePlaces}
                  placeholder={
                    locationPickerTarget === 'pickup'
                      ? 'Search pickup address or pincode...'
                      : 'Search delivery address or pincode...'
                  }
                  placeholderTextColor="#94A3B8"
                />
                {placeQuery.length > 0 && (
                  <TouchableOpacity
                    onPress={() => {
                      setPlaceQuery('');
                      setPlacePredictions([]);
                    }}
                    style={ss.mapBackBtn}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 15, fontWeight: '700', color: C.muted }}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>

              {searchingPlaces && (
                <View style={{ paddingVertical: 10, alignItems: 'center', backgroundColor: C.white, borderRadius: 12, marginTop: 6 }}>
                  <ActivityIndicator color={C.primary} />
                </View>
              )}

              {placePredictions.length > 0 && (
                <ScrollView
                  style={{ maxHeight: 220, backgroundColor: C.white, borderRadius: 12, marginTop: 6, padding: 6 }}
                  keyboardShouldPersistTaps="handled"
                >
                  {placePredictions.map((pred: any, idx: number) => (
                    <TouchableOpacity
                      key={pred.place_id || idx}
                      style={ss.locModalItem}
                      onPress={() => handleSelectPrediction(pred)}
                      activeOpacity={0.75}
                    >
                      <LocationPinIcon color={C.primary} size={16} />
                      <View style={{ flex: 1 }}>
                        <Text style={ss.locModalTitle} numberOfLines={1}>
                          {pred.name || pred.display_name?.split(',')[0] || 'Location'}
                        </Text>
                        <Text style={ss.locModalSub} numberOfLines={1}>
                          {pred.display_name || ''}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            {/* Floating Zoom (+/-) & Current Location GPS Controls */}
            <View style={ss.mapRightControls}>
              <TouchableOpacity
                style={ss.zoomBtn}
                onPress={() => {
                  const next = Math.min(19, mapZoom + 1);
                  setMapZoom(next);
                  cameraRef.current?.setCamera({ zoomLevel: next, animationDuration: 250 });
                }}
                activeOpacity={0.8}
              >
                <Text style={ss.zoomBtnText}>+</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={ss.zoomBtn}
                onPress={() => {
                  const next = Math.max(3, mapZoom - 1);
                  setMapZoom(next);
                  cameraRef.current?.setCamera({ zoomLevel: next, animationDuration: 250 });
                }}
                activeOpacity={0.8}
              >
                <Text style={ss.zoomBtnText}>−</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={ss.gpsIconBtn}
                onPress={locateMe}
                activeOpacity={0.85}
              >
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                  <Circle cx={12} cy={12} r={4} stroke={C.primary} strokeWidth={2.2} />
                  <Path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke={C.primary} strokeWidth={2.2} strokeLinecap="round" />
                </Svg>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom Porter-style Confirmation Sheet */}
          <View style={[ss.mapBottomSheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Text style={ss.routePointLabel}>
              {locationPickerTarget === 'pickup' ? 'SELECTED PICKUP' : 'SELECTED DELIVERY'}
            </Text>
            <Text style={ss.mapSelectedAddr} numberOfLines={4}>
              {geocodingMap
                ? 'Fetching address...'
                : mapSelectedAddress || 'Move map or pick a saved hub'}
            </Text>

            {savedLocations.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 10 }}>
                {savedLocations.map((loc: any) => (
                  <TouchableOpacity
                    key={loc.id}
                    style={ss.savedChip}
                    onPress={() => {
                      if (locationPickerTarget === 'pickup') {
                        setPickupAddress(loc.address);
                        if (loc.pincode) setOriginPincode(loc.pincode);
                        if (loc.latitude != null && loc.longitude != null) {
                          setPickupCoords({ latitude: Number(loc.latitude), longitude: Number(loc.longitude) });
                        }
                      } else if (locationPickerTarget === 'drop') {
                        setDropAddress(loc.address);
                        if (loc.pincode) setDestinationPincode(loc.pincode);
                        if (loc.latitude != null && loc.longitude != null) {
                          setDropCoords({ latitude: Number(loc.latitude), longitude: Number(loc.longitude) });
                        }
                      } else if (typeof locationPickerTarget === 'number') {
                        handleUpdateIntermediateStop(locationPickerTarget, loc.address);
                      }
                      setLocationPickerTarget(null);
                    }}
                    activeOpacity={0.75}
                  >
                    <LocationPinIcon color={C.teal} size={13} />
                    <Text style={ss.savedChipText}>{loc.address || loc.label || loc.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <TouchableOpacity
              style={[
                ss.confirmBtn,
                { flex: 0, width: '100%' },
                !mapSelectedAddress && { opacity: 0.5 },
              ]}
              disabled={!mapSelectedAddress}
              onPress={() => {
                if (locationPickerTarget === 'pickup') {
                  setPickupAddress(mapSelectedAddress);
                  if (mapSelectedPincode) setOriginPincode(mapSelectedPincode);
                  setPickupCoords({ latitude: mapRegion.latitude, longitude: mapRegion.longitude });
                } else if (locationPickerTarget === 'drop') {
                  setDropAddress(mapSelectedAddress);
                  if (mapSelectedPincode) setDestinationPincode(mapSelectedPincode);
                  setDropCoords({ latitude: mapRegion.latitude, longitude: mapRegion.longitude });
                } else if (typeof locationPickerTarget === 'number') {
                  handleUpdateIntermediateStop(locationPickerTarget, mapSelectedAddress);
                }
                setLocationPickerTarget(null);
              }}
              activeOpacity={0.85}
            >
              <Text style={ss.confirmBtnText}>
                {locationPickerTarget === 'pickup' ? 'Confirm Pickup Location' : 'Confirm Delivery Location'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── EXTRAORDINARY DATETIMEPICKER MODAL ────────────────────────────── */}
      <Modal
        visible={isDateTimePickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsDateTimePickerVisible(false)}
      >
        <View style={ss.modalOverlay}>
          <View style={ss.modalSheet}>
            {/* Modal Header */}
            <View style={ss.modalHeader}>
              <View>
                <Text style={ss.modalTitle}>Pickup Schedule</Text>
                <Text style={ss.modalSub}>Select docking date & loading time window</Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsDateTimePickerVisible(false)}
                style={ss.modalCloseBtn}
                activeOpacity={0.7}
              >
                <CloseIcon color={C.ink} size={16} />
              </TouchableOpacity>
            </View>

            {/* Segmented Tab: Date vs Time */}
            <View style={ss.modalTabs}>
              <TouchableOpacity
                style={[ss.modalTabBtn, pickerActiveTab === 'date' && ss.modalTabBtnActive]}
                onPress={() => setPickerActiveTab('date')}
                activeOpacity={0.8}
              >
                <CalendarIcon color={pickerActiveTab === 'date' ? C.white : C.muted} size={15} />
                <Text style={[ss.modalTabText, pickerActiveTab === 'date' && ss.modalTabTextActive]}>
                  1. Select Date
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[ss.modalTabBtn, pickerActiveTab === 'time' && ss.modalTabBtnActive]}
                onPress={() => setPickerActiveTab('time')}
                activeOpacity={0.8}
              >
                <ClockIcon color={pickerActiveTab === 'time' ? C.white : C.muted} size={15} />
                <Text style={[ss.modalTabText, pickerActiveTab === 'time' && ss.modalTabTextActive]}>
                  2. Select Time Window
                </Text>
              </TouchableOpacity>
            </View>

            {/* TAB CONTENT: DATE CALENDAR */}
            {pickerActiveTab === 'date' && (
              <View style={ss.calendarContainer}>
                {/* Month Navigator */}
                <View style={ss.monthNavRow}>
                  <Text style={ss.monthTitle}>{selectedMonth}</Text>
                  <View style={ss.calendarPrecoolBadge}>
                    <SnowflakeIcon color="#0284C7" size={13} />
                    <Text style={ss.calendarPrecoolText}>Pre-Chilled Fleet</Text>
                  </View>
                </View>

                {/* Weekday Row */}
                <View style={ss.weekdayRow}>
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d, i) => (
                    <Text key={i} style={ss.weekdayText}>{d}</Text>
                  ))}
                </View>

                {/* Calendar Grid (Days 1 to 30) */}
                <View style={ss.daysGrid}>
                  {/* Empty slots for offset */}
                  {Array.from({ length: 6 }).map((_, i) => (
                    <View key={`empty-${i}`} style={ss.dayCellEmpty} />
                  ))}
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
                    const isPast = day < 27;
                    const isSelected = selectedDay === day;
                    const isToday = day === 27;

                    return (
                      <TouchableOpacity
                        key={day}
                        style={[
                          ss.dayCell,
                          isSelected && ss.dayCellSelected,
                          isPast && ss.dayCellDisabled,
                        ]}
                        disabled={isPast}
                        onPress={() => {
                          setSelectedDay(day);
                          setFormattedPickupDate(`${day === 27 ? 'Today' : day === 28 ? 'Thu' : 'Fri'}, ${day} Nov 2026`);
                        }}
                        activeOpacity={0.8}
                      >
                        <Text style={[
                          ss.dayText,
                          isSelected && ss.dayTextSelected,
                          isPast && ss.dayTextDisabled,
                          isToday && !isSelected && ss.dayTextToday,
                        ]}>
                          {day}
                        </Text>
                        {isToday && !isSelected && <View style={ss.todayDot} />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* TAB CONTENT: CLOCK TIME PICKER */}
            {pickerActiveTab === 'time' && (
              <View style={ss.timeSlotsContainer}>
                <View style={ss.clockDisplayBox}>
                  <ClockIcon color={C.primary} size={20} />
                  <Text style={ss.clockDisplayText}>
                    {String(pickupHour).padStart(2, '0')}:{pickupMinute} {pickupAmPm}
                  </Text>
                </View>

                <Text style={ss.inputLabel}>Select hour</Text>
                <View style={ss.clockGrid}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((hr) => {
                    const isSel = pickupHour === hr;
                    return (
                      <TouchableOpacity
                        key={hr}
                        style={[ss.clockChip, isSel && ss.clockChipActive]}
                        onPress={() => {
                          setPickupHour(hr);
                          setSelectedTimeSlot(`${String(hr).padStart(2, '0')}:${pickupMinute} ${pickupAmPm}`);
                        }}
                        activeOpacity={0.8}
                      >
                        <Text style={[ss.clockChipText, isSel && ss.clockChipTextActive]}>
                          {String(hr).padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={[ss.inputLabel, { marginTop: 12 }]}>Select minute & AM/PM</Text>
                <View style={ss.clockMinRow}>
                  {['00', '15', '30', '45'].map((min) => {
                    const isSel = pickupMinute === min;
                    return (
                      <TouchableOpacity
                        key={min}
                        style={[ss.clockMinChip, isSel && ss.clockChipActive]}
                        onPress={() => {
                          setPickupMinute(min);
                          setSelectedTimeSlot(`${String(pickupHour).padStart(2, '0')}:${min} ${pickupAmPm}`);
                        }}
                        activeOpacity={0.8}
                      >
                        <Text style={[ss.clockChipText, isSel && ss.clockChipTextActive]}>:{min}</Text>
                      </TouchableOpacity>
                    );
                  })}
                  {(['AM', 'PM'] as const).map((ap) => {
                    const isSel = pickupAmPm === ap;
                    return (
                      <TouchableOpacity
                        key={ap}
                        style={[ss.clockMinChip, isSel && ss.clockChipActive]}
                        onPress={() => {
                          setPickupAmPm(ap);
                          setSelectedTimeSlot(`${String(pickupHour).padStart(2, '0')}:${pickupMinute} ${ap}`);
                        }}
                        activeOpacity={0.8}
                      >
                        <Text style={[ss.clockChipText, isSel && ss.clockChipTextActive]}>{ap}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Modal Confirm Button */}
            <TouchableOpacity
              style={ss.modalApplyBtn}
              onPress={() => setIsDateTimePickerVisible(false)}
              activeOpacity={0.85}
            >
              <Text style={ss.modalApplyBtnText}>Apply Schedule</Text>
              <CheckIcon color={C.primaryDeep} />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );

  return (
    <View style={ss.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />
      <Header />
      {step === 1 && Step1()}
      {step === 2 && (
        <CargoTemperatureStep
          step={step}
          setStep={setStep}
          tempBand={tempBand}
          setTempBand={setTempBand}
          handlingInstruction={handlingInstruction}
          setHandlingInstruction={setHandlingInstruction}
          customInstruction={customInstruction}
          setCustomInstruction={setCustomInstruction}
          setResolvedHandlingText={setResolvedHandlingText}
          cargoCount={cargoCount}
          setCargoCount={setCargoCount}
          cargoLines={cargoLines}
          setCargoLines={setCargoLines}
          StepProgressBar={StepProgressBar}
          SnowflakeIcon={SnowflakeIcon}
          PlusIcon={PlusIcon}
          CheckIcon={CheckIcon}
          ChevronLeft={ChevronLeft}
          ArrowRight={ArrowRight}
          ss={ss}
          C={C}
        />
      )}
      {step === 3 && (
        <StatutoryEwayStep
          step={step}
          setStep={setStep}
          consignorGstin={consignorGstin}
          setConsignorGstin={setConsignorGstin}
          consigneeGstin={consigneeGstin}
          setConsigneeGstin={setConsigneeGstin}
          ewbType={ewbType}
          setEwbType={setEwbType}
          ewbNumber={ewbNumber}
          setEwbNumber={setEwbNumber}
          invoiceNumber={invoiceNumber}
          setInvoiceNumber={setInvoiceNumber}
          invoiceDate={invoiceDate}
          setInvoiceDate={setInvoiceDate}
          invoiceValue={invoiceValue}
          setInvoiceValue={setInvoiceValue}
          hsnCode={hsnCode}
          setHsnCode={setHsnCode}
          fromPincode={originPincode || (pickupAddress.match(/\b\d{6}\b/) || [''])[0]}
          toPincode={destinationPincode || (dropAddress.match(/\b\d{6}\b/) || [''])[0]}
          setEwayBillId={setEwayBillId}
          consigneeMobile={consigneeMobile}
          setConsigneeMobile={setConsigneeMobile}
          StepProgressBar={StepProgressBar}
          ChevronLeft={ChevronLeft}
          ArrowRight={ArrowRight}
          ss={ss}
          C={C}
        />
      )}
      {step === 4 && (
        <QuotePaymentStep
          step={step}
          setStep={setStep}
          payTerms={payTerms}
          setPayTerms={setPayTerms}
          agreedTerms={agreedTerms}
          setAgreedTerms={setAgreedTerms}
          navigation={navigation}
          bookingData={{
            hiringModel,
            originPincode: originPincode || (pickupAddress.match(/\b\d{6}\b/) || [''])[0],
            destinationPincode: destinationPincode || (dropAddress.match(/\b\d{6}\b/) || [''])[0],
            pickupAddress,
            dropAddress,
            originLat: pickupCoords?.latitude,
            originLng: pickupCoords?.longitude,
            destinationLat: dropCoords?.latitude,
            destinationLng: dropCoords?.longitude,
            pickupDate: pickupDateObj.toISOString().slice(0, 10),
            windowStart: `${String(pickupHour).padStart(2, '0')}:${String(pickupMinute).padStart(2, '0')}`,
            windowEnd: `${String(Math.min(23, pickupHour + 3)).padStart(2, '0')}:${String(pickupMinute).padStart(2, '0')}`,
            vehicleClassId: vehicleClassId || selectedVehicle?.id || '',
            tempBandId: tempBand,
            specialInstructions: resolvedHandlingText || (handlingInstruction === 'others' ? customInstruction.trim() : ''),
            cargoLines,
            consigneeGstin,
            ewbType,
            ewbNumber,
            ewayBillId,
            invoiceNumber,
            invoiceDate,
            invoiceValue,
            consigneeMobile,
          }}
          StepProgressBar={StepProgressBar}
          LockIcon={LockIcon}
          CheckIcon={CheckIcon}
          ChevronLeft={ChevronLeft}
          TruckIcon={TruckIcon}
          ss={ss}
          C={C}
        />
      )}

      {/* ENTERPRISE CONTRACT REQUEST MODAL */}
      <Modal
        visible={Boolean(contractModalPlan)}
        transparent
        animationType="slide"
        onRequestClose={() => !submittingContract && setContractModalPlan(null)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: C.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, paddingBottom: Math.max(insets.bottom, 24) }}>
            <Text style={{ fontSize: 18, fontWeight: '900', color: C.ink }}>
              Request {contractModalPlan?.label}
            </Text>
            <Text style={{ fontSize: 12.5, color: C.muted, marginTop: 4, marginBottom: 14 }}>
              Send your requirement to Zoopp Enterprise Sales. Once activated by Admin, this plan unlocks automatically.
            </Text>

            <Text style={{ fontSize: 11.5, fontWeight: '800', color: C.ink, marginBottom: 5 }}>
              Expected Monthly Trips
            </Text>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13.5, color: C.ink, backgroundColor: '#F8FAFC', marginBottom: 12 }}
              value={contractTripsEst}
              onChangeText={setContractTripsEst}
              placeholder="e.g. 15-30 trips/month"
              placeholderTextColor={C.muted}
            />

            <Text style={{ fontSize: 11.5, fontWeight: '800', color: C.ink, marginBottom: 5 }}>
              Preferred Lanes / Notes (Optional)
            </Text>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13.5, color: C.ink, backgroundColor: '#F8FAFC', minHeight: 68, textAlignVertical: 'top' }}
              value={contractNotes}
              onChangeText={setContractNotes}
              placeholder="e.g. Bengaluru to Udupi, 20ft Frozen Reefer"
              placeholderTextColor={C.muted}
              multiline
            />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#F1F5F9', paddingVertical: 13, borderRadius: 12, alignItems: 'center' }}
                onPress={() => setContractModalPlan(null)}
                disabled={submittingContract}
              >
                <Text style={{ fontSize: 13.5, fontWeight: '800', color: C.ink }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: C.primary, paddingVertical: 13, borderRadius: 12, alignItems: 'center', opacity: submittingContract ? 0.7 : 1 }}
                onPress={handleSubmitContractRequest}
                disabled={submittingContract}
              >
                <Text style={{ fontSize: 13.5, fontWeight: '900', color: C.white }}>
                  {submittingContract ? 'Submitting...' : 'Submit Request'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── TOP-LEVEL CLEAN STYLES ───────────────────────────────────────────────────
const ss = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },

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
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center', justifyContent: 'center',
  },
  logoImage: { width: 40, height: 40 },
  headerSub: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.65)', letterSpacing: 0.2 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: C.white, letterSpacing: 0.1 },
  headerRight: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Scroll Container
  scroll: { flex: 1, backgroundColor: C.canvas },
  content: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 60 },

  // Step Progress Bar
  stepBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 16, padding: 12,
    marginBottom: 14,
    borderWidth: 1, borderColor: C.border,
  },
  stepItem: { alignItems: 'center', gap: 4 },
  stepCircle: {
    width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  stepNumText: { fontSize: 10, fontWeight: '800', color: C.white },
  stepLabel: { fontSize: 9.5, fontWeight: '700' },
  stepConnector: { flex: 1, height: 2, marginBottom: 14, marginHorizontal: 4 },

  // Standard Unified Card
  card: {
    backgroundColor: C.cardBg,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.3,
  },
  cardTag: {
    fontSize: 10.5,
    fontWeight: '800',
    color: C.primary,
    letterSpacing: 0.2,
  },

  // Hiring Model Row
  hiringRow: {
    flexDirection: 'column',
    gap: 10,
  },
  hiringTile: {
    width: '100%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.white,
  },
  hiringTileActive: {
    borderWidth: 2,
    borderColor: C.primary,
    backgroundColor: '#FAF5FF',
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  hiringTileContract: {
    borderStyle: 'dashed',
    borderColor: '#C4B5FD',
    backgroundColor: '#FCFAFF',
  },
  hiringRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  hiringIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiringTitleTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 3,
    flexWrap: 'wrap',
  },
  hiringTileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  hiringTag: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.muted,
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  hiringRequestPill: {
    flexShrink: 0,
    marginLeft: 8,
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },
  hiringRequestPillBelow: {
    alignSelf: 'flex-start',
    marginLeft: 0,
    marginTop: 10,
  },
  hiringRequestText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.primary,
  },
  hiringCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiringTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: C.ink,
    width: '100%',
  },
  hiringDesc: {
    fontSize: 12.5,
    color: C.muted,
    lineHeight: 17,
  },

  // Serviceable Pill
  servicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.greenLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  serviceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.green,
  },
  servicePillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: C.green,
  },

  // Route Block Inside Card 2
  routeBlock: {
    gap: 4,
  },
  routePointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  pickupDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    borderWidth: 1.5,
    borderColor: C.green,
  },
  pickupDotText: {
    fontSize: 12,
    fontWeight: '900',
    color: C.green,
  },
  viaDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    borderWidth: 1.5,
    borderColor: C.blue,
  },
  viaDotText: {
    fontSize: 12,
    fontWeight: '900',
    color: C.blue,
  },
  dropDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFBEB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    borderWidth: 1.5,
    borderColor: C.amber,
  },
  dropDotText: {
    fontSize: 12,
    fontWeight: '900',
    color: C.amber,
  },
  stopLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  routePointLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
  },
  originTag: {
    fontSize: 10,
    fontWeight: '800',
    color: C.green,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  destTag: {
    fontSize: 10,
    fontWeight: '800',
    color: C.amber,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  removeStopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  removeStopText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: C.red,
  },
  routeInput: {
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: C.ink,
    backgroundColor: '#FAFBFC',
  },

  // Saved Location Chips
  savedChipRow: {
    marginLeft: 38,
    marginTop: 6,
    marginBottom: 10,
  },
  savedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    marginRight: 8,
  },
  savedChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.primary,
  },

  // DateTimePicker Trigger Bar
  dateTimeTriggerBar: {
    flexDirection: 'column',
    gap: 10,
    marginBottom: 16,
  },
  dateTimeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  dateTimeIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateTimeLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.3,
  },
  dateTimeValue: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.ink,
    marginTop: 1,
  },

  // Corridor Connecting Bridge
  corridorBridge: {
    marginLeft: 12,
    paddingLeft: 26,
    marginVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  corridorLine: {
    position: 'absolute',
    left: 0,
    top: -10,
    bottom: -10,
    width: 2,
    backgroundColor: '#CBD5E1',
  },
  corridorBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  corridorBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: C.muted,
  },

  // Add Via Stop Button
  addStopBtn: {
    marginLeft: 38,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.primary + '55',
    backgroundColor: C.primaryLight,
    alignSelf: 'flex-start',
  },
  addStopPlusCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
  addStopBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: C.primary,
  },

  // Preferred Truck Size Dropdown
  truckDropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: '#F8FAFC',
  },
  truckDropdownTriggerActive: {
    borderColor: C.primary,
    backgroundColor: '#FAF5FF',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  truckTriggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  truckIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  truckTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  truckTriggerName: {
    fontSize: 15.5,
    fontWeight: '900',
    color: C.ink,
  },
  popularTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  popularTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.amber,
  },
  truckTriggerSub: {
    fontSize: 12.5,
    color: C.muted,
    marginTop: 3,
    lineHeight: 17,
  },
  dropdownArrowWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  truckDropdownMenu: {
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: C.primary,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: C.white,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  truckMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  truckMenuItemActive: {
    backgroundColor: 'rgba(111,3,166,0.06)',
  },
  truckMenuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  truckMenuRadio: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  truckMenuRadioActive: {
    borderColor: C.primary,
  },
  truckMenuRadioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.primary,
  },
  truckMenuName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: C.ink,
  },
  truckMenuDesc: {
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  truckCheckPill: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Modal Overlay & Sheet (DateTimePicker)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.ink,
  },
  modalSub: {
    fontSize: 11.5,
    color: C.muted,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTabs: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  modalTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
  },
  modalTabBtnActive: {
    backgroundColor: C.primary,
  },
  modalTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.muted,
  },
  modalTabTextActive: {
    color: C.white,
  },

  // Calendar View inside Modal
  calendarContainer: {
    marginBottom: 16,
  },
  monthNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: C.ink,
  },
  calendarPrecoolBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  calendarPrecoolText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0284C7',
  },
  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  weekdayText: {
    width: 38,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: C.muted,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 4,
  },
  dayCellEmpty: {
    width: 38,
    height: 38,
  },
  dayCell: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellSelected: {
    backgroundColor: C.primary,
  },
  dayCellDisabled: {
    opacity: 0.25,
  },
  dayText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.ink,
  },
  dayTextSelected: {
    color: C.white,
    fontWeight: '800',
  },
  dayTextDisabled: {
    color: '#94A3B8',
  },
  dayTextToday: {
    color: C.primary,
    fontWeight: '800',
  },
  todayDot: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.yellow,
  },

  // Time Slots View inside Modal
  timeSlotsContainer: {
    gap: 8,
    marginBottom: 16,
  },
  timeSlotsPrompt: {
    fontSize: 11.5,
    fontWeight: '700',
    color: C.muted,
    marginBottom: 4,
  },
  timeModalTile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FAFBFC',
  },
  timeModalTileActive: {
    borderColor: C.primary,
    backgroundColor: 'rgba(111,3,166,0.05)',
  },
  timeModalTileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timeModalSlotText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.ink,
  },
  timeModalLabelText: {
    fontSize: 11,
    color: C.muted,
    marginTop: 1,
  },
  timeModalCheckBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalApplyBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: C.yellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  modalApplyBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: C.primaryDeep,
  },

  // Step 3 Styles
  inputLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
    marginTop: 8,
    marginBottom: 4,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: C.ink,
    backgroundColor: C.white,
  },
  monoFont: {
    fontVariant: ['tabular-nums'],
  },
  fieldHint: {
    fontSize: 10,
    color: C.muted,
    marginTop: 4,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  chipRow: {
    marginBottom: 4,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
    marginRight: 6,
  },
  filterChipActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.muted,
    textTransform: 'capitalize',
  },
  filterChipTextActive: {
    color: C.white,
  },
  fssaiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.greenLight,
    borderRadius: 12,
    padding: 11,
    marginBottom: 14,
  },
  fssaiBannerText: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '600',
    color: C.green,
    lineHeight: 16,
  },

  navBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  backStepBtn: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  backStepBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: C.ink,
    flexShrink: 1,
    textAlign: 'center',
  },
  nextStepBtn: {
    flex: 2,
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: C.yellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  nextStepBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: C.primaryDeep,
    flexShrink: 1,
    textAlign: 'center',
  },
  ctaBtn: {
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: C.yellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 6,
    shadowColor: C.yellow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  ctaBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: C.primaryDeep,
    flexShrink: 1,
    textAlign: 'center',
  },
  confirmBtn: {
    flex: 2,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.yellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  confirmBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.primaryDeep,
  },
  hiringTagPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  hiringTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
  },
  hiringRadioEmpty: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  truckMenuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8,
  },
  payloadBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  payloadBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: C.ink,
  },
  locationPickerTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 15,
    minHeight: 56,
    backgroundColor: C.white,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  locationPickerText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: C.ink,
    lineHeight: 19,
  },
  clockDisplayBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FAF5FF',
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 12,
  },
  clockDisplayText: {
    fontSize: 22,
    fontWeight: '900',
    color: C.primary,
    fontVariant: ['tabular-nums'],
  },
  clockGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  clockChip: {
    width: '14.5%',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: '#FAFBFC',
    alignItems: 'center',
  },
  clockChipActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  clockChipText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.ink,
  },
  clockChipTextActive: {
    color: C.white,
  },
  clockMinRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  clockMinChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: '#FAFBFC',
    alignItems: 'center',
  },
  locModalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#FAFBFC',
    marginBottom: 8,
  },
  locModalTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: C.ink,
  },
  locModalSub: {
    fontSize: 11,
    color: C.muted,
    marginTop: 2,
  },
  mapTopBar: {
    position: 'absolute',
    left: 14,
    right: 14,
  },
  mapSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  mapBackBtn: {
    padding: 6,
    marginRight: 4,
  },
  mapSearchInput: {
    flex: 1,
    fontSize: 13.5,
    color: C.ink,
    paddingVertical: 6,
  },
  mapRightControls: {
    position: 'absolute',
    right: 14,
    bottom: 16,
    alignItems: 'center',
    gap: 8,
  },
  zoomBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 4,
  },
  zoomBtnText: {
    fontSize: 20,
    fontWeight: '800',
    color: C.ink,
    lineHeight: 22,
  },
  gpsIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 4,
  },
  mapBottomSheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  mapSelectedAddr: {
    fontSize: 14,
    fontWeight: '700',
    color: C.ink,
    marginTop: 4,
    marginBottom: 14,
    lineHeight: 20,
  },
});
