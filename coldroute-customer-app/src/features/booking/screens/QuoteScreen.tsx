import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Linking,
  AppState,
} from 'react-native';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { bookingApi } from '../api/booking.api';

const notifyPaymentSuccess = async (title: string, body: string) => {
  try {
    await notifee.requestPermission();
    const channelId = await notifee.createChannel({
      id: 'payment_alerts',
      name: 'Payment Alerts',
      importance: AndroidImportance.HIGH,
    });
    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId,
        pressAction: { id: 'default' },
      },
    });
  } catch {}
};

const PAYMENT_TERMS = [
  { id: 'phonepe', label: 'PhonePe Gateway', sub: 'Pay securely via UPI, Cards, or NetBanking' },
];

const formatInr = (minor?: number | null) =>
  minor == null
    ? '₹—'
    : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(
        Number(minor) / 100,
      );

export function QuotePaymentStep({
  step,
  setStep,
  payTerms,
  setPayTerms,
  agreedTerms,
  setAgreedTerms,
  navigation,
  bookingData,
  StepProgressBar,
  LockIcon,
  CheckIcon,
  ChevronLeft,
  TruckIcon,
  ss,
  C,
}: any) {
  const ls = useMemo(() => createLocalStyles(C), [C]);
  const [quote, setQuote] = useState<any>(null);
  const [loadingQuote, setLoadingQuote] = useState(true);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<{
    bookingId: string;
    bookingNumber: string;
    merchantTransactionId: string;
    paymentUrl: string | null;
  } | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(900);

  const loadQuote = async () => {
    setLoadingQuote(true);
    setQuoteError(null);
    try {
      const totalWeightKg = (bookingData?.cargoLines || []).reduce(
        (sum: number, l: any) => sum + (Number(l.weight) || 0),
        0,
      );
      const res: any = await bookingApi.generateQuote({
        originPincode: bookingData?.originPincode || '',
        destinationPincode: bookingData?.destinationPincode || '',
        vehicleClassId: bookingData?.vehicleClassId || '',
        tempBandId: bookingData?.tempBandId || 'deep_frozen',
        totalWeightKg: totalWeightKg || 1000,
        intermediateStopsCount: 0,
        hiringModel: bookingData?.hiringModel || 'on_call',
        ...(bookingData?.originLat != null ? { originLat: bookingData.originLat } : {}),
        ...(bookingData?.originLng != null ? { originLng: bookingData.originLng } : {}),
        ...(bookingData?.destinationLat != null ? { destinationLat: bookingData.destinationLat } : {}),
        ...(bookingData?.destinationLng != null ? { destinationLng: bookingData.destinationLng } : {}),
      } as any);
      console.log('📡 [API] POST /quotes/generate:', res);
      setQuote(res);
      if (res?.expiresInSeconds) {
        setSecondsLeft(Number(res.expiresInSeconds) || 900);
      } else if (res?.expiresAt) {
        const diff = Math.max(0, Math.floor((new Date(res.expiresAt).getTime() - Date.now()) / 1000));
        setSecondsLeft(diff);
      }
    } catch (e: any) {
      console.log('❌ [API] POST /quotes/generate error:', e);
      setQuoteError(e?.message || 'Could not generate quote. Please check route & weight.');
    } finally {
      setLoadingQuote(false);
    }
  };

  useEffect(() => {
    loadQuote();
  }, [
    bookingData?.originPincode,
    bookingData?.destinationPincode,
    bookingData?.vehicleClassId,
    bookingData?.hiringModel,
  ]);

  useEffect(() => {
    if (!quote) return;
    const t = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [quote]);

  useEffect(() => {
    if (!pendingPayment?.merchantTransactionId) return;
    const checkAndNavigate = async () => {
      try {
        const res: any = await bookingApi.getPhonePePaymentStatus(pendingPayment.merchantTransactionId);
        if (res?.paymentStatus === 'paid') {
          const msg = `Amount ${totalPayableDisplay} paid for ${res.bookingRef || pendingPayment.bookingNumber}. Searching for reefer...`;
          notifyPaymentSuccess('Payment Successful', msg);
          Alert.alert('Payment Successful', msg);
          setPendingPayment(null);
          navigation.replace('FindingVehicle', { bookingId: pendingPayment.bookingId });
        }
      } catch {}
    };
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkAndNavigate();
    });
    const poll = setInterval(checkAndNavigate, 3500);
    return () => {
      sub.remove();
      clearInterval(poll);
    };
  }, [pendingPayment?.merchantTransactionId]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const quoteLines = Array.isArray(quote?.lineItems)
    ? quote.lineItems.map((item: any) => ({
        label: item.label || item.title || 'Tariff Item',
        amount: item.amountFormatted || formatInr(item.amountMinor),
        muted: Boolean(item.isTax || String(item.label || '').toLowerCase().includes('gst')),
      }))
    : [];
  const totalPayableDisplay = quote?.totalAmountFormatted || formatInr(quote?.totalAmountMinor);

  const handleConfirmAndPay = async () => {
    if (!quote?.quoteId || !quote?.quoteToken) {
      Alert.alert('Quote Required', 'Please generate a valid quote first.');
      return;
    }
    setSubmitting(true);
    try {
      const mappedCargo = (bookingData?.cargoLines || []).map((l: any) => ({
        category: l.category || 'frozen_dairy_desserts',
        description: l.description || 'Cold chain cargo',
        packagingType: l.packaging || 'insulated_cartons',
        quantityCartons: Number(l.qty) || 1,
        weightKg: Number(l.weight) || 100,
        declaredValueMinor: Math.round((Number(l.value) || 10000) * 100),
        dietaryFlag: l.dietary || 'vegetarian',
        allergens: l.allergens
          ? String(l.allergens)
              .split(',')
              .map((s: string) => s.trim())
              .filter(Boolean)
          : [],
      }));
      const invValueMinor =
        Math.round((Number(bookingData?.invoiceValue) || 0) * 100) ||
        mappedCargo.reduce((s: number, c: any) => s + c.declaredValueMinor, 0);

      const formatPhone = (raw?: string) => {
        const digits = String(raw || '').replace(/\D/g, '');
        if (digits.length === 10) return `+91${digits}`;
        if (digits.length > 10 && !String(raw || '').startsWith('+')) return `+${digits}`;
        return raw || '+919876500001';
      };
      const cleanPhone = formatPhone(bookingData?.consigneeMobile);

      const payload = {
        quoteId: quote.quoteId,
        quoteToken: quote.quoteToken,
        hiringModel: bookingData?.hiringModel || 'on_call',
        pickup: {
          address: bookingData?.pickupAddress || 'Pickup Location',
          pincode: bookingData?.originPincode,
          contactPerson: 'Shipper Contact',
          contactPhone: cleanPhone,
          latitude: bookingData?.originLat ?? 19.2813,
          longitude: bookingData?.originLng ?? 73.0483,
          pickupDate: bookingData?.pickupDate,
          windowStart: bookingData?.windowStart || '10:00',
          windowEnd: bookingData?.windowEnd || '13:00',
          ...(bookingData?.specialInstructions
            ? { accessInstructions: bookingData.specialInstructions }
            : {}),
        },
        drop: {
          address: bookingData?.dropAddress || 'Drop Location',
          pincode: bookingData?.destinationPincode,
          latitude: bookingData?.destinationLat ?? 12.8456,
          longitude: bookingData?.destinationLng ?? 77.6603,
          consigneeName: 'Receiver Contact',
          consigneePhone: cleanPhone,
          ...(bookingData?.consigneeGstin ? { consigneeGstin: bookingData.consigneeGstin } : {}),
        },
        cargoLines: mappedCargo,
        acceptedCargoConditions: true,
        statutory: {
          invoiceNumber: bookingData?.invoiceNumber || `INV-${Date.now().toString().slice(-6)}`,
          invoiceDate: bookingData?.invoiceDate || new Date().toISOString().slice(0, 10),
          invoiceValueMinor: invValueMinor,
          ewayBillOption: bookingData?.ewbType === 'generate' ? 'generate' : 'existing',
          ...(bookingData?.ewayBillId ? { ewayBillSlipNumber: bookingData.ewayBillId } : {}),
          ...(bookingData?.ewbNumber ? { ewayBillNumber: String(bookingData.ewbNumber).replace(/\D/g, '') } : {}),
        },
        payment: { terms: payTerms || 'phonepe' },
        termsAccepted: true,
        idempotencyKey: `book-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      };

      const res: any = await bookingApi.createBooking(payload);
      console.log('📡 [API] POST /bookings/create:', res);

      if (res?.payment?.paymentUrl) {
        console.log('🔗 Opening PhonePe URL:', res.payment.paymentUrl);
        setPendingPayment({
          bookingId: res.bookingId,
          bookingNumber: res.bookingNumber,
          merchantTransactionId: res.payment.merchantTransactionId,
          paymentUrl: res.payment.paymentUrl,
        });
        try {
          await Linking.openURL(res.payment.paymentUrl);
        } catch (linkErr) {
          console.log('❌ Linking.openURL error:', linkErr);
          Alert.alert('PhonePe Ready', 'Tap "Open PhonePe Payment Page" below to complete payment.');
        }
      } else if (res?.nextScreen === 'payment_retry') {
        setPendingPayment({
          bookingId: res.bookingId,
          bookingNumber: res.bookingNumber,
          merchantTransactionId: '',
          paymentUrl: null,
        });
        Alert.alert('Payment Retry Needed', res?.message || 'Booking saved. Please retry PhonePe payment.');
      } else {
        navigation.replace('FindingVehicle', { bookingId: res?.bookingId });
      }
    } catch (e: any) {
      console.log('❌ [API] POST /bookings/create error:', e);
      if (e?.code === 'QUOTE_MISMATCH' || e?.code === 'QUOTE_EXPIRED' || e?.code === 'QUOTE_USED') {
        loadQuote();
      }
      Alert.alert('Booking Failed', e?.message || 'Could not create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckPaymentStatus = async () => {
    if (!pendingPayment?.merchantTransactionId) return;
    setCheckingStatus(true);
    try {
      const res: any = await bookingApi.getPhonePePaymentStatus(pendingPayment.merchantTransactionId);
      console.log('📡 [API] GET /bookings/payment/status:', res);
      if (res?.paymentStatus === 'paid') {
        const msg = `Amount ${totalPayableDisplay} paid for ${res.bookingRef || pendingPayment.bookingNumber}. Searching for reefer...`;
        notifyPaymentSuccess('Payment Successful', msg);
        Alert.alert('Payment Successful', msg);
        setPendingPayment(null);
        navigation.replace('FindingVehicle', { bookingId: pendingPayment.bookingId });
      } else if (res?.paymentStatus === 'failed') {
        Alert.alert('Payment Failed', 'Your PhonePe payment failed. Tap Retry PhonePe to try again.');
      } else {
        Alert.alert('Payment Pending', 'Payment is still pending on PhonePe. Please complete payment or retry.');
      }
    } catch (e: any) {
      Alert.alert('Status Check Failed', e?.message || 'Could not check payment status.');
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleRetryPayment = async () => {
    if (!pendingPayment?.bookingId) return;
    setCheckingStatus(true);
    try {
      const res: any = await bookingApi.retryPhonePePayment(pendingPayment.bookingId);
      console.log('📡 [API] POST /bookings/payment/retry:', res);
      if (res?.payment?.paymentUrl) {
        setPendingPayment({
          bookingId: res.bookingId,
          bookingNumber: res.bookingNumber,
          merchantTransactionId: res.payment.merchantTransactionId,
          paymentUrl: res.payment.paymentUrl,
        });
        await Linking.openURL(res.payment.paymentUrl);
      }
    } catch (e: any) {
      Alert.alert('Retry Failed', e?.message || 'Could not retry PhonePe payment.');
    } finally {
      setCheckingStatus(false);
    }
  };

  return (
    <ScrollView
      style={ss.scroll}
      contentContainerStyle={[ss.content, { paddingBottom: 42 }]}
      showsVerticalScrollIndicator={false}
    >
      <StepProgressBar currentStep={step} />

      {/* 15-Min Price Lock Banner */}
      <View style={ls.priceLockCard}>
        <View style={ls.priceLockLeft}>
          <View style={ls.priceLockBadge}>
            <LockIcon color={C.yellow} size={13} />
            <Text style={ls.priceLockBadgeText}>15-min price lock</Text>
          </View>
          <Text style={ls.priceLockTitle}>Rate Guaranteed</Text>
          <Text style={ls.priceLockSub}>Protected against live spot market surge</Text>
        </View>
        <View style={ls.priceLockCountdownBox}>
          <Text style={ls.priceLockTime}>
            {mins}:{secs}
          </Text>
          <Text style={ls.priceLockUnit}>Mins left</Text>
        </View>
      </View>

      {/* Itemized Tariff Breakdown Card */}
      <View style={ls.sectionCard}>
        <View style={ls.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Text style={ls.sectionTitle}>Itemized Tariff Breakdown</Text>
            <Text style={ls.sectionSub}>
              {quote?.distanceKm
                ? `Estimated ${Math.round(Number(quote.distanceKm))} km cold-chain route`
                : 'Transparent all-inclusive freight tariff'}
            </Text>
          </View>
          <View style={ls.guaranteedPill}>
            <Text style={ls.guaranteedPillText}>Guaranteed</Text>
          </View>
        </View>

        {loadingQuote ? (
          <View style={ls.loadingWrap}>
            <ActivityIndicator size="small" color={C.primary} />
            <Text style={ls.loadingText}>Calculating live freight tariff...</Text>
          </View>
        ) : quoteError ? (
          <View style={ls.errorWrap}>
            <Text style={ls.errorText}>{quoteError}</Text>
            <TouchableOpacity onPress={loadQuote} style={ls.retryQuoteBtn} activeOpacity={0.85}>
              <Text style={ls.retryQuoteBtnText}>Retry Quote</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={ls.breakdownList}>
            {quoteLines.map((item: any, i: number) => (
              <View key={i} style={[ls.breakdownRow, i < quoteLines.length - 1 && ls.breakdownBorder]}>
                <Text style={[ls.breakdownLabel, item.muted && { color: C.muted }]}>{item.label}</Text>
                <Text style={[ls.breakdownAmount, item.muted && { color: C.muted }]}>{item.amount}</Text>
              </View>
            ))}
            <View style={ls.totalPayableRow}>
              <View>
                <Text style={ls.totalPayableLabel}>Total Payable</Text>
                <Text style={ls.totalPayableHint}>Inclusive of taxes & tolls</Text>
              </View>
              <Text style={ls.totalPayableAmount}>{totalPayableDisplay}</Text>
            </View>
          </View>
        )}
      </View>

      {/* Payment Terms Card */}
      <View style={ls.sectionCard}>
        <View style={ls.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Text style={ls.sectionTitle}>Payment Method</Text>
            <Text style={ls.sectionSub}>Instant checkout with 256-bit encryption</Text>
          </View>
          <View style={ls.settlementPill}>
            <Text style={ls.settlementPillText}>Settlement</Text>
          </View>
        </View>

        {PAYMENT_TERMS.map((p: any) => {
          const isSel = payTerms === p.id;
          return (
            <TouchableOpacity
              key={p.id}
              style={[ls.paymentTile, isSel && ls.paymentTileActive]}
              onPress={() => setPayTerms(p.id)}
              activeOpacity={1}
            >
              <View style={[ls.radioCircle, isSel && { borderColor: C.primary }]}>
                {isSel && <View style={ls.radioInner} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={ls.paymentTileTitle}>{p.label}</Text>
                <Text style={ls.paymentTileSub}>{p.sub}</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={[ls.termsRow, agreedTerms && ls.termsRowActive]}
          onPress={() => setAgreedTerms(!agreedTerms)}
          activeOpacity={1}
        >
          <View style={[ls.checkbox, agreedTerms && ls.checkboxActive]}>
            {agreedTerms && <CheckIcon color={C.white} />}
          </View>
          <Text style={ls.termsText}>
            I accept Zoopp Carriage SLA, 24-hr temperature excursion coverage, and detention policy.
          </Text>
        </TouchableOpacity>
      </View>

      {pendingPayment ? (
        <View style={[ls.sectionCard, { borderColor: C.primary, borderWidth: 1.5 }]}>
          <Text style={ls.sectionTitle}>Complete PhonePe Payment ({pendingPayment.bookingNumber})</Text>
          <Text style={[ls.sectionSub, { marginTop: 4, marginBottom: 14 }]}>
            Finish paying on PhonePe, then tap Verify Payment Status below.
          </Text>
          {pendingPayment.paymentUrl ? (
            <TouchableOpacity
              style={[ss.confirmBtn, { marginBottom: 10, backgroundColor: '#5F259F' }]}
              onPress={() => Linking.openURL(pendingPayment.paymentUrl!)}
              activeOpacity={0.85}
            >
              <Text style={[ss.confirmBtnText, { color: '#FFFFFF' }]}>Open PhonePe Payment Page</Text>
            </TouchableOpacity>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              style={[ss.confirmBtn, { flex: 1 }]}
              disabled={checkingStatus}
              onPress={handleCheckPaymentStatus}
              activeOpacity={0.85}
            >
              {checkingStatus ? (
                <ActivityIndicator size="small" color={C.primaryDeep} />
              ) : (
                <Text style={ss.confirmBtnText}>Verify Payment Status</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[ss.backStepBtn, { flex: 1, justifyContent: 'center' }]}
              disabled={checkingStatus}
              onPress={handleRetryPayment}
              activeOpacity={0.85}
            >
              <Text style={ss.backStepBtnText}>Retry PhonePe</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={ss.navBtnRow}>
          <TouchableOpacity style={ss.backStepBtn} onPress={() => setStep(3)} activeOpacity={0.8}>
            <ChevronLeft color={C.ink} />
            <Text style={ss.backStepBtnText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[ss.confirmBtn, (!agreedTerms || submitting || !quote) && { opacity: 0.5 }]}
            disabled={!agreedTerms || submitting || !quote}
            onPress={handleConfirmAndPay}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator size="small" color={C.primaryDeep} />
            ) : (
              <>
                <TruckIcon color={C.primaryDeep} size={18} />
                <Text style={ss.confirmBtnText}>Pay via PhonePe & Dispatch</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

export default function QuoteScreen() {
  const HiringModelRouteScreen = require('./HiringModelRouteScreen').default;
  return <HiringModelRouteScreen initialStep={4} />;
}

const createLocalStyles = (C: any) =>
  StyleSheet.create({
    priceLockCard: {
      backgroundColor: '#FAF5FF',
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: '#C084FC',
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
      shadowColor: C.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    priceLockLeft: { flex: 1, marginRight: 12 },
    priceLockBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 5,
      backgroundColor: C.primary,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      marginBottom: 6,
    },
    priceLockBadgeText: {
      fontSize: 10,
      fontWeight: '900',
      color: C.yellow,
      letterSpacing: 0.2,
    },
    priceLockTitle: {
      fontSize: 15.5,
      fontWeight: '900',
      color: C.ink,
    },
    priceLockSub: {
      fontSize: 12,
      fontWeight: '600',
      color: '#475569',
      marginTop: 2,
    },
    priceLockCountdownBox: {
      backgroundColor: C.white,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: '#E9D5FF',
      paddingHorizontal: 14,
      paddingVertical: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    priceLockTime: {
      fontSize: 22,
      fontWeight: '900',
      color: C.primary,
      fontVariant: ['tabular-nums'],
    },
    priceLockUnit: {
      fontSize: 9,
      fontWeight: '800',
      color: '#9333EA',
      letterSpacing: 0.2,
      marginTop: 1,
    },

    sectionCard: {
      backgroundColor: C.cardBg,
      borderRadius: 20,
      padding: 16,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: C.border,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 10,
      marginBottom: 14,
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: '900',
      color: C.ink,
      letterSpacing: -0.3,
    },
    sectionSub: {
      fontSize: 12.5,
      fontWeight: '500',
      color: C.muted,
      marginTop: 2,
    },
    guaranteedPill: {
      backgroundColor: '#ECFDF5',
      borderWidth: 1,
      borderColor: '#A7F3D0',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
    },
    guaranteedPillText: {
      fontSize: 10,
      fontWeight: '900',
      color: C.green,
      letterSpacing: 0.2,
    },
    settlementPill: {
      backgroundColor: '#FAF5FF',
      borderWidth: 1,
      borderColor: '#E9D5FF',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
    },
    settlementPillText: {
      fontSize: 10,
      fontWeight: '900',
      color: C.primary,
      letterSpacing: 0.2,
    },

    loadingWrap: {
      paddingVertical: 28,
      alignItems: 'center',
    },
    loadingText: {
      marginTop: 10,
      color: C.muted,
      fontSize: 13,
      fontWeight: '600',
    },
    errorWrap: {
      paddingVertical: 14,
    },
    errorText: {
      color: C.red,
      fontSize: 13.5,
      fontWeight: '600',
      marginBottom: 10,
    },
    retryQuoteBtn: {
      alignSelf: 'flex-start',
      paddingHorizontal: 14,
      paddingVertical: 9,
      backgroundColor: '#FAF5FF',
      borderWidth: 1,
      borderColor: C.primary,
      borderRadius: 10,
    },
    retryQuoteBtnText: {
      color: C.primary,
      fontWeight: '800',
      fontSize: 13,
    },

    breakdownList: {
      borderRadius: 14,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: '#E2E8F0',
      backgroundColor: '#FFFFFF',
    },
    breakdownRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    breakdownBorder: {
      borderBottomWidth: 1,
      borderBottomColor: '#F1F5F9',
    },
    breakdownLabel: {
      fontSize: 13.5,
      fontWeight: '600',
      color: C.ink,
      flex: 1,
      marginRight: 10,
    },
    breakdownAmount: {
      fontSize: 14,
      fontWeight: '700',
      color: C.ink,
      fontVariant: ['tabular-nums'],
    },
    totalPayableRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 14,
      backgroundColor: '#FAF5FF',
      borderTopWidth: 1.5,
      borderTopColor: '#E9D5FF',
    },
    totalPayableLabel: {
      fontSize: 15.5,
      fontWeight: '900',
      color: C.ink,
    },
    totalPayableHint: {
      fontSize: 11,
      fontWeight: '600',
      color: C.muted,
      marginTop: 1,
    },
    totalPayableAmount: {
      fontSize: 20,
      fontWeight: '900',
      color: C.primary,
      fontVariant: ['tabular-nums'],
    },

    paymentTile: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      borderRadius: 14,
      padding: 14,
      borderWidth: 1.5,
      borderColor: C.border,
      backgroundColor: '#FAFBFC',
      marginBottom: 12,
    },
    paymentTileActive: {
      borderColor: C.primary,
      backgroundColor: 'rgba(111,3,166,0.05)',
    },
    radioCircle: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: '#CBD5E1',
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: C.primary,
    },
    paymentTileTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: C.ink,
    },
    paymentTileSub: {
      fontSize: 12.5,
      color: C.muted,
      marginTop: 2,
    },
    termsRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#E2E8F0',
      backgroundColor: '#F8FAFC',
    },
    termsRowActive: {
      borderColor: '#DDD6FE',
      backgroundColor: '#FAF5FF',
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: '#CBD5E1',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
      backgroundColor: '#FFFFFF',
    },
    checkboxActive: {
      backgroundColor: C.primary,
      borderColor: C.primary,
    },
    termsText: {
      flex: 1,
      fontSize: 12.5,
      fontWeight: '600',
      color: '#334155',
      lineHeight: 18,
    },
  });
