import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { bookingApi } from '../api/booking.api';

const EWB_OPTIONS = [
  { id: 'existing', label: 'Existing E-Way Bill', sub: 'Enter 12-digit government EWB number' },
  { id: 'generate', label: 'Generate via App', sub: 'Auto Part-A & Part-B via GSP' },
];

export function StatutoryEwayStep({
  step,
  setStep,
  consignorGstin,
  setConsignorGstin,
  consigneeGstin,
  setConsigneeGstin,
  ewbType,
  setEwbType,
  ewbNumber,
  setEwbNumber,
  invoiceNumber,
  setInvoiceNumber,
  invoiceDate,
  setInvoiceDate,
  invoiceValue,
  setInvoiceValue,
  hsnCode,
  setHsnCode,
  fromPincode,
  toPincode,
  setEwayBillId,
  consigneeMobile,
  setConsigneeMobile,
  StepProgressBar,
  ChevronLeft,
  ArrowRight,
  ss,
  C,
}: any) {
  const ls = useMemo(() => createLocalStyles(C), [C]);
  const [gstinStatus, setGstinStatus] = useState<{ ok: boolean; label: string } | null>(null);
  const [gstinLoading, setGstinLoading] = useState(false);
  const [ewbStatus, setEwbStatus] = useState<{ ok: boolean; label: string } | null>(null);
  const [ewbLoading, setEwbLoading] = useState(false);

  const handleVerifyGstin = async () => {
    const clean = (consigneeGstin || '').trim().toUpperCase();
    if (clean.length !== 15) {
      setGstinStatus({ ok: false, label: 'Enter a valid 15-character GSTIN' });
      return;
    }
    setGstinLoading(true);
    try {
      const res: any = await bookingApi.verifyConsigneeGstin(clean);
      console.log('📡 [API] POST /compliance/gstin/verify:', res);
      const name = res?.legalName || res?.tradeName || clean;
      setGstinStatus({ ok: true, label: `✓ ${name} · Active` });
    } catch (e: any) {
      console.log('❌ [API] POST /compliance/gstin/verify error:', e);
      setGstinStatus({ ok: false, label: e?.message || 'GSTIN verification failed' });
    } finally {
      setGstinLoading(false);
    }
  };

  const handleVerifyOrGenerateEwb = async () => {
    setEwbLoading(true);
    try {
      if (ewbType === 'existing') {
        const clean = (ewbNumber || '').replace(/\s+/g, '');
        const res: any = await bookingApi.verifyExistingEwayBill(clean);
        console.log('📡 [API] POST /compliance/ewaybill/verify:', res);
        setEwbStatus({ ok: true, label: `✓ E-Way Bill ${res?.ewayBillNumber || clean} verified` });
      } else {
        const valueMinor = Math.round((Number(invoiceValue) || 0) * 100);
        const res: any = await bookingApi.generateEwayBillPartA({
          consignorGstin,
          ...(consigneeGstin?.trim()
            ? { consigneeGstin: consigneeGstin.trim().toUpperCase() }
            : { consigneeName: 'Unregistered Consignee' }),
          invoiceNumber,
          invoiceDate,
          invoiceValueMinor: valueMinor,
          fromPincode: fromPincode || '',
          toPincode: toPincode || '',
          idempotencyKey: `ewb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          ...(hsnCode
            ? {
                items: [
                  {
                    description: 'Cold chain cargo',
                    hsnCode,
                    quantity: 1,
                    unit: 'BOX',
                    taxableValueMinor: valueMinor,
                    cgstRate: 0,
                    sgstRate: 0,
                    igstRate: 18,
                  },
                ],
              }
            : {}),
        } as any);
        console.log('📡 [API] POST /compliance/ewaybill/generate:', res);
        const slip = res?.slipNumber || res?.ewayBillNumber || res?.ewayBillId || '';
        if (res?.ewayBillNumber) setEwbNumber(res.ewayBillNumber);
        if (slip && setEwayBillId) setEwayBillId(slip);
        setEwbStatus({ ok: true, label: `✓ Generated Slip ${slip}` });
      }
    } catch (e: any) {
      console.log('❌ [API] E-Way Bill error:', e);
      setEwbStatus({ ok: false, label: e?.message || 'E-Way Bill request failed' });
    } finally {
      setEwbLoading(false);
    }
  };

  const handleContinue = async () => {
    if ((consignorGstin || '').trim().length !== 15) {
      Alert.alert('Missing Consignor GSTIN', 'Please enter a valid 15-character Consignor GSTIN.');
      return;
    }
    if (ewbType === 'existing') {
      const cleanEwb = (ewbNumber || '').replace(/\D/g, '');
      if (cleanEwb.length !== 12) {
        Alert.alert('Invalid E-Way Bill', 'Please enter a valid 12-digit E-Way Bill number.');
        return;
      }
    } else {
      if (
        !invoiceNumber?.trim() ||
        !invoiceDate?.trim() ||
        !(Number(invoiceValue) > 0) ||
        (hsnCode || '').replace(/\D/g, '').length < 4
      ) {
        Alert.alert('Missing Invoice Details', 'Please enter Invoice Number, Date, Value, and HSN Code.');
        return;
      }
    }
    if ((consigneeMobile || '').replace(/\D/g, '').length < 10) {
      Alert.alert(
        'Missing Consignee Mobile',
        'Please enter a valid 10-digit Consignee mobile number for handover OTP.',
      );
      return;
    }

    if ((consigneeGstin || '').trim().length === 15) {
      try {
        const gRes = await bookingApi.verifyConsigneeGstin(consigneeGstin.trim().toUpperCase());
        console.log('📡 [API] POST /compliance/gstin/verify:', gRes);
      } catch (e) {
        console.log('❌ [API] POST /compliance/gstin/verify error:', e);
      }
    }
    if (ewbType === 'existing') {
      try {
        const eRes = await bookingApi.verifyExistingEwayBill(ewbNumber.replace(/\D/g, ''));
        console.log('📡 [API] POST /compliance/ewaybill/verify:', eRes);
      } catch (e) {
        console.log('❌ [API] POST /compliance/ewaybill/verify error:', e);
      }
    }

    setStep(4);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView
        style={ss.scroll}
        contentContainerStyle={[ss.content, { paddingBottom: 42 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <StepProgressBar currentStep={step} />

        {/* Card 1: GSTIN & Tax Parties */}
        <View style={ls.sectionCard}>
          <View style={ls.sectionHeader}>
            <View style={{ flex: 1 }}>
              <Text style={ls.sectionTitle}>GSTIN & Tax Parties</Text>
              <Text style={ls.sectionSub}>Shipper & receiver GST details for e-LR</Text>
            </View>
            <View style={ls.readyPill}>
              <Text style={ls.readyPillText}>Auto-LR ready</Text>
            </View>
          </View>

          <Text style={ls.fieldLabel}>Consignor GSTIN (shipper) *</Text>
          <TextInput
            style={[ls.inputBox, ss.monoFont]}
            value={consignorGstin}
            onChangeText={(v: string) => setConsignorGstin(v.toUpperCase())}
            placeholder="27AABCU9603R1ZX"
            placeholderTextColor="#94A3B8"
            autoCapitalize="characters"
            maxLength={15}
          />

          <Text style={ls.fieldLabel}>Consignee GSTIN (receiver) *</Text>
          <View style={ls.gstinRow}>
            <TextInput
              style={[ls.inputBox, ss.monoFont, { flex: 1, marginBottom: 0 }]}
              value={consigneeGstin}
              onChangeText={(v: string) => {
                setConsigneeGstin(v.toUpperCase());
                setGstinStatus(null);
              }}
              placeholder="29AABCM8821K1Z3"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
              maxLength={15}
            />
            <TouchableOpacity
              onPress={handleVerifyGstin}
              disabled={gstinLoading}
              style={ls.verifyBtn}
              activeOpacity={0.85}
            >
              {gstinLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={ls.verifyBtnText}>Verify</Text>
              )}
            </TouchableOpacity>
          </View>

          {gstinStatus ? (
            <View style={[ls.statusBanner, !gstinStatus.ok && ls.statusBannerErr]}>
              <Text style={[ls.statusBannerText, !gstinStatus.ok && ls.statusBannerTextErr]}>
                {gstinStatus.label}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Card 2: E-Way Bill & Handover */}
        <View style={ls.sectionCard}>
          <View style={ls.sectionHeader}>
            <View style={{ flex: 1 }}>
              <Text style={ls.sectionTitle}>E-Way Bill & Handover</Text>
              <Text style={ls.sectionSub}>Link an existing EWB or generate Part-A via GSP</Text>
            </View>
          </View>

          <Text style={ls.fieldLabel}>E-way bill mode *</Text>
          <View style={ls.ewbList}>
            {EWB_OPTIONS.map((opt) => {
              const isSel = ewbType === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[ls.ewbCard, isSel && ls.ewbCardActive]}
                  onPress={() => {
                    setEwbType(opt.id);
                    setEwbStatus(null);
                  }}
                  activeOpacity={1}
                >
                  <View style={[ls.radioOuter, isSel && ls.radioOuterActive]}>
                    {isSel ? <View style={ls.radioInner} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[ls.ewbCardTitle, isSel && { color: C.primary }]}>{opt.label}</Text>
                    <Text style={ls.ewbCardSub}>{opt.sub}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {ewbType === 'existing' ? (
            <>
              <Text style={ls.fieldLabel}>12-digit e-way bill number *</Text>
              <TextInput
                style={[ls.inputBox, ss.monoFont, { marginBottom: 6 }]}
                value={ewbNumber}
                onChangeText={setEwbNumber}
                placeholder="5314 9820 4410"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                maxLength={16}
              />
              <Text style={ls.helperHint}>
                Part-B vehicle number will be updated automatically upon driver dispatch.
              </Text>
            </>
          ) : (
            <>
              <View style={ss.twoCol}>
                <View style={{ flex: 1 }}>
                  <Text style={ls.fieldLabel}>Invoice number *</Text>
                  <TextInput
                    style={ls.inputBox}
                    value={invoiceNumber}
                    onChangeText={setInvoiceNumber}
                    placeholder="INV-2026-4091"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={ls.fieldLabel}>Invoice date *</Text>
                  <TextInput
                    style={ls.inputBox}
                    value={invoiceDate}
                    onChangeText={setInvoiceDate}
                    placeholder="2026-12-09"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              <View style={ss.twoCol}>
                <View style={{ flex: 1 }}>
                  <Text style={ls.fieldLabel}>INVOICE VALUE (₹) *</Text>
                  <View style={ls.prefixedInputWrap}>
                    <View style={ls.prefixBox}>
                      <Text style={ls.prefixText}>₹</Text>
                    </View>
                    <TextInput
                      style={[ls.prefixedInput, ss.monoFont]}
                      value={invoiceValue}
                      onChangeText={setInvoiceValue}
                      placeholder="120000"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                    />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={ls.fieldLabel}>HSN code *</Text>
                  <TextInput
                    style={[ls.inputBox, ss.monoFont]}
                    value={hsnCode}
                    onChangeText={setHsnCode}
                    placeholder="21050000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    maxLength={8}
                  />
                </View>
              </View>
            </>
          )}

          <TouchableOpacity
            onPress={handleVerifyOrGenerateEwb}
            disabled={ewbLoading}
            style={ls.ewbActionBtn}
            activeOpacity={0.85}
          >
            {ewbLoading ? (
              <ActivityIndicator size="small" color={C.primary} />
            ) : (
              <Text style={ls.ewbActionBtnText}>
                {ewbType === 'existing' ? 'Verify E-Way Bill' : 'Generate E-Way Bill Part-A'}
              </Text>
            )}
          </TouchableOpacity>

          {ewbStatus ? (
            <View style={[ls.statusBanner, !ewbStatus.ok && ls.statusBannerErr]}>
              <Text style={[ls.statusBannerText, !ewbStatus.ok && ls.statusBannerTextErr]}>
                {ewbStatus.label}
              </Text>
            </View>
          ) : null}

          <View style={ls.sectionDivider} />

          <Text style={ls.fieldLabel}>Consignee mobile for handover OTP *</Text>
          <TextInput
            style={[ls.inputBox, ss.monoFont, { marginBottom: 6 }]}
            value={consigneeMobile}
            onChangeText={setConsigneeMobile}
            placeholder="+91 98450 11234"
            placeholderTextColor="#94A3B8"
            keyboardType="phone-pad"
          />
          <Text style={ls.helperHint}>
            4-digit delivery handover OTP will be sent to this receiver number.
          </Text>
        </View>

        <View style={ss.navBtnRow}>
          <TouchableOpacity style={ss.backStepBtn} onPress={() => setStep(2)} activeOpacity={0.8}>
            <ChevronLeft color={C.ink} />
            <Text style={ss.backStepBtnText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={ss.nextStepBtn} onPress={handleContinue} activeOpacity={0.85}>
            <Text style={ss.nextStepBtnText}>View Instant Quote</Text>
            <ArrowRight color={C.primaryDeep} size={18} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function StatutoryEwayScreen() {
  const HiringModelRouteScreen = require('./HiringModelRouteScreen').default;
  return <HiringModelRouteScreen initialStep={3} />;
}

const createLocalStyles = (C: any) =>
  StyleSheet.create({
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
    readyPill: {
      backgroundColor: '#ECFDF5',
      borderWidth: 1,
      borderColor: '#A7F3D0',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
    },
    readyPillText: {
      fontSize: 10,
      fontWeight: '900',
      color: C.green,
      letterSpacing: 0.2,
    },

    fieldLabel: {
      fontSize: 11,
      fontWeight: '800',
      color: '#475569',
      letterSpacing: 0.2,
      marginBottom: 6,
      marginTop: 4,
    },
    inputBox: {
      backgroundColor: '#FFFFFF',
      borderWidth: 1.5,
      borderColor: '#E2E8F0',
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 13,
      minHeight: 50,
      fontSize: 15,
      fontWeight: '600',
      color: C.ink,
      marginBottom: 10,
    },
    prefixedInputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#FFFFFF',
      borderWidth: 1.5,
      borderColor: '#E2E8F0',
      borderRadius: 12,
      minHeight: 50,
      marginBottom: 10,
      overflow: 'hidden',
    },
    prefixBox: {
      backgroundColor: '#F1F5F9',
      paddingHorizontal: 12,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      borderRightWidth: 1,
      borderRightColor: '#E2E8F0',
    },
    prefixText: {
      fontSize: 15,
      fontWeight: '900',
      color: C.ink,
    },
    prefixedInput: {
      flex: 1,
      paddingHorizontal: 12,
      paddingVertical: 13,
      fontSize: 15,
      fontWeight: '600',
      color: C.ink,
    },

    gstinRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    verifyBtn: {
      backgroundColor: C.primary,
      paddingHorizontal: 18,
      height: 50,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    verifyBtnText: {
      color: '#FFFFFF',
      fontSize: 13.5,
      fontWeight: '800',
    },

    statusBanner: {
      backgroundColor: '#ECFDF5',
      borderWidth: 1,
      borderColor: '#A7F3D0',
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginTop: 8,
    },
    statusBannerErr: {
      backgroundColor: '#FEF2F2',
      borderColor: '#FECACA',
    },
    statusBannerText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: C.green,
    },
    statusBannerTextErr: {
      color: C.red,
    },

    ewbList: {
      gap: 10,
      marginBottom: 12,
    },
    ewbCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      borderRadius: 14,
      padding: 14,
      borderWidth: 1.5,
      borderColor: C.border,
      backgroundColor: '#FAFBFC',
    },
    ewbCardActive: {
      borderColor: C.primary,
      backgroundColor: 'rgba(111,3,166,0.05)',
    },
    radioOuter: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: '#CBD5E1',
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioOuterActive: {
      borderColor: C.primary,
    },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: C.primary,
    },
    ewbCardTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: C.ink,
    },
    ewbCardSub: {
      fontSize: 12.5,
      color: C.muted,
      marginTop: 2,
    },

    ewbActionBtn: {
      marginTop: 6,
      backgroundColor: '#FAF5FF',
      borderColor: C.primary,
      borderWidth: 1.5,
      paddingVertical: 13,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    ewbActionBtnText: {
      color: C.primary,
      fontWeight: '800',
      fontSize: 13.5,
    },

    helperHint: {
      fontSize: 12,
      color: C.muted,
      lineHeight: 17,
      marginBottom: 6,
    },
    sectionDivider: {
      height: 1,
      backgroundColor: '#E2E8F0',
      marginVertical: 14,
    },
  });
