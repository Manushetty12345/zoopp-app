import React, { useState, useEffect, useMemo } from 'react';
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

function formatInr(val: number): string {
  if (!val || isNaN(val)) return '₹0';
  return '₹' + Math.round(val).toLocaleString('en-IN');
}

function CargoLineForm({
  index,
  lineData,
  onUpdateLine,
  onRemove,
  categories,
  loadingCats,
  packagingTypes,
  dietaryFlags,
  ss,
  ls,
  C,
}: {
  index: number;
  lineData: any;
  onUpdateLine: (patch: any) => void;
  onRemove?: () => void;
  categories: any[];
  loadingCats: boolean;
  packagingTypes: any[];
  dietaryFlags: any[];
  ss: any;
  ls: any;
  C: any;
}) {
  const category = lineData.category || categories[0]?.id || 'frozen_dairy_desserts';
  const [isCatOpen, setIsCatOpen] = useState(false);
  const description = lineData.description || '';
  const packaging = lineData.packaging || 'insulated_cartons';
  const [isPkgOpen, setIsPkgOpen] = useState(false);
  const qty = lineData.qty || '';
  const weight = lineData.weight || '';
  const value = lineData.value || '';
  const dietary = lineData.dietary || 'vegetarian';
  const [isDietOpen, setIsDietOpen] = useState(false);
  const allergens = lineData.allergens || '';

  const setCategory = (v: string) => onUpdateLine({ category: v });
  const setDescription = (v: string) => onUpdateLine({ description: v });
  const setPackaging = (v: string) => onUpdateLine({ packaging: v });
  const setQty = (v: string) => onUpdateLine({ qty: v });
  const setWeight = (v: string) => onUpdateLine({ weight: v });
  const setValue = (v: string) => onUpdateLine({ value: v });
  const setDietary = (v: string) => onUpdateLine({ dietary: v });
  const setAllergens = (v: string) => onUpdateLine({ allergens: v });

  const selectedCat = categories.find((c: any) => (c.id || c.code) === category) || categories[0];
  const selectedPkg = packagingTypes.find((p: any) => (typeof p === 'string' ? p : p.id) === packaging);
  const selectedDiet = dietaryFlags.find((d: any) => (typeof d === 'string' ? d : d.id) === dietary);

  return (
    <View style={ls.cargoLineCard}>
      <View style={ls.cargoLineHeader}>
        <View style={ls.cargoLineBadge}>
          <Text style={ls.cargoLineBadgeText}>LINE {String(index + 1).padStart(2, '0')}</Text>
        </View>
        {onRemove && (
          <TouchableOpacity onPress={onRemove} style={ls.cargoLineRemoveBtn} activeOpacity={0.75}>
            <Text style={ls.cargoLineRemoveText}>Remove</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={ls.fieldLabel}>Cargo category *</Text>
      <TouchableOpacity
        style={[ls.dropdownTrigger, isCatOpen && ls.dropdownTriggerOpen]}
        onPress={() => {
          setIsCatOpen(!isCatOpen);
          setIsPkgOpen(false);
          setIsDietOpen(false);
        }}
        activeOpacity={0.8}
      >
        <Text style={ls.dropdownText} numberOfLines={2}>
          {loadingCats
            ? 'Loading categories...'
            : selectedCat?.label || selectedCat?.name || category.replace(/_/g, ' ')}
        </Text>
        <View style={[ls.chevronPill, isCatOpen && { backgroundColor: C.primary }]}>
          <Text style={[ls.chevronText, isCatOpen && { color: C.white }]}>
            {isCatOpen ? '▲' : '▼'}
          </Text>
        </View>
      </TouchableOpacity>

      {isCatOpen && (
        <View style={ls.dropdownMenu}>
          {categories.map((cat: any) => {
            const id = cat.id || cat.code;
            const isSel = category === id;
            return (
              <TouchableOpacity
                key={id}
                style={[ls.menuItem, isSel && ls.menuItemActive]}
                onPress={() => {
                  setCategory(id);
                  setIsCatOpen(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={[ls.menuText, isSel && ls.menuTextActive]}>
                  {cat.label || cat.name || id.replace(/_/g, ' ')}
                </Text>
                {isSel && (
                  <View style={ls.menuCheckBadge}>
                    <Text style={ls.menuCheckText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <Text style={ls.fieldLabel}>Product description *</Text>
      <TextInput
        style={ls.inputBox}
        value={description}
        onChangeText={setDescription}
        placeholder="e.g. Belgian Chocolate Tubs 500ml"
        placeholderTextColor="#94A3B8"
      />

      <Text style={ls.fieldLabel}>Packaging type *</Text>
      <TouchableOpacity
        style={[ls.dropdownTrigger, isPkgOpen && ls.dropdownTriggerOpen]}
        onPress={() => {
          setIsPkgOpen(!isPkgOpen);
          setIsCatOpen(false);
          setIsDietOpen(false);
        }}
        activeOpacity={0.8}
      >
        <Text style={ls.dropdownText} numberOfLines={2}>
          {selectedPkg
            ? typeof selectedPkg === 'string'
              ? selectedPkg.replace(/_/g, ' ')
              : selectedPkg.label
            : packaging.replace(/_/g, ' ')}
        </Text>
        <View style={[ls.chevronPill, isPkgOpen && { backgroundColor: C.primary }]}>
          <Text style={[ls.chevronText, isPkgOpen && { color: C.white }]}>
            {isPkgOpen ? '▲' : '▼'}
          </Text>
        </View>
      </TouchableOpacity>
      {isPkgOpen && (
        <View style={ls.dropdownMenu}>
          {packagingTypes.map((p: any) => {
            const id = typeof p === 'string' ? p : p.id;
            const label = typeof p === 'string' ? p.replace(/_/g, ' ') : p.label;
            const isSel = packaging === id;
            return (
              <TouchableOpacity
                key={id}
                style={[ls.menuItem, isSel && ls.menuItemActive]}
                onPress={() => {
                  setPackaging(id);
                  setIsPkgOpen(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={[ls.menuText, isSel && ls.menuTextActive]}>{label}</Text>
                {isSel && (
                  <View style={ls.menuCheckBadge}>
                    <Text style={ls.menuCheckText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <View style={ss.twoCol}>
        <View style={{ flex: 1 }}>
          <Text style={ls.fieldLabel}>Quantity (units) *</Text>
          <TextInput
            style={[ls.inputBox, ss.monoFont]}
            value={qty}
            onChangeText={setQty}
            placeholder="240"
            placeholderTextColor="#94A3B8"
            keyboardType="numeric"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={ls.fieldLabel}>Gross weight (kg) *</Text>
          <TextInput
            style={[ls.inputBox, ss.monoFont]}
            value={weight}
            onChangeText={setWeight}
            placeholder="2800"
            placeholderTextColor="#94A3B8"
            keyboardType="numeric"
          />
        </View>
      </View>

      <Text style={ls.fieldLabel}>DECLARED VALUE (₹) *</Text>
      <View style={ls.prefixedInputWrap}>
        <View style={ls.prefixBox}>
          <Text style={ls.prefixText}>₹</Text>
        </View>
        <TextInput
          style={[ls.prefixedInput, ss.monoFont]}
          value={value}
          onChangeText={setValue}
          placeholder="480000"
          placeholderTextColor="#94A3B8"
          keyboardType="numeric"
        />
      </View>

      <Text style={ls.fieldLabel}>Dietary compliance *</Text>
      <TouchableOpacity
        style={[ls.dropdownTrigger, isDietOpen && ls.dropdownTriggerOpen]}
        onPress={() => {
          setIsDietOpen(!isDietOpen);
          setIsCatOpen(false);
          setIsPkgOpen(false);
        }}
        activeOpacity={0.8}
      >
        <Text style={ls.dropdownText} numberOfLines={2}>
          {selectedDiet
            ? typeof selectedDiet === 'string'
              ? selectedDiet.replace(/_/g, ' ')
              : selectedDiet.label
            : dietary.replace(/_/g, ' ')}
        </Text>
        <View style={[ls.chevronPill, isDietOpen && { backgroundColor: C.primary }]}>
          <Text style={[ls.chevronText, isDietOpen && { color: C.white }]}>
            {isDietOpen ? '▲' : '▼'}
          </Text>
        </View>
      </TouchableOpacity>
      {isDietOpen && (
        <View style={ls.dropdownMenu}>
          {dietaryFlags.map((d: any) => {
            const id = typeof d === 'string' ? d : d.id;
            const label = typeof d === 'string' ? d.replace(/_/g, ' ') : d.label;
            const isSel = dietary === id;
            return (
              <TouchableOpacity
                key={id}
                style={[ls.menuItem, isSel && ls.menuItemActive]}
                onPress={() => {
                  setDietary(id);
                  setIsDietOpen(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={[ls.menuText, isSel && ls.menuTextActive]}>{label}</Text>
                {isSel && (
                  <View style={ls.menuCheckBadge}>
                    <Text style={ls.menuCheckText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <Text style={ls.fieldLabel}>Allergens (optional)</Text>
      <TextInput
        style={[ls.inputBox, { marginBottom: 0 }]}
        value={allergens}
        onChangeText={setAllergens}
        placeholder="e.g. milk, nuts, shellfish"
        placeholderTextColor="#94A3B8"
      />
    </View>
  );
}

export function CargoTemperatureStep({
  step,
  setStep,
  tempBand,
  setTempBand,
  cargoCount,
  setCargoCount,
  cargoLines,
  setCargoLines,
  handlingInstruction = 'none',
  setHandlingInstruction,
  customInstruction = '',
  setCustomInstruction,
  setResolvedHandlingText,
  StepProgressBar,
  SnowflakeIcon,
  PlusIcon,
  ChevronLeft,
  ArrowRight,
  ss,
  C,
}: any) {
  const ls = useMemo(() => createLocalStyles(C), [C]);
  const [tempBands, setTempBands] = useState<any[]>([]);
  const [loadingBands, setLoadingBands] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [packagingTypes, setPackagingTypes] = useState<any[]>([]);
  const [dietaryFlags, setDietaryFlags] = useState<any[]>([]);
  const [handlingOptions, setHandlingOptions] = useState<any[]>([]);
  const [isHandlingOpen, setIsHandlingOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingBands(true);
        const res = await bookingApi.getTempBands();
        console.log('📡 [API] GET /master/temp-bands:', res);
        const raw = res?.data ?? res;
        const list = Array.isArray(raw) ? raw : raw?.tempBands ?? raw?.bands ?? [];
        if (mounted) {
          setTempBands(list);
          if (list.length > 0 && !list.some((b: any) => b.id === tempBand)) {
            setTempBand(list[0].id);
          }
        }
      } catch (e) {
        console.log('📡 [API ERROR] GET /master/temp-bands:', e);
      } finally {
        if (mounted) setLoadingBands(false);
      }
    })();

    (async () => {
      try {
        setLoadingCats(true);
        const res = await bookingApi.getCargoCategories();
        console.log('📡 [API] GET /master/cargo-categories:', res);
        const raw = res?.data ?? res;
        const list = Array.isArray(raw) ? raw : raw?.categories ?? [];
        if (mounted) setCategories(list);
      } catch (e) {
        console.log('📡 [API ERROR] GET /master/cargo-categories:', e);
      } finally {
        if (mounted) setLoadingCats(false);
      }
    })();

    (async () => {
      try {
        const res = await bookingApi.getPackagingTypes();
        console.log('📡 [API] GET /master/packaging-types:', res);
        const raw = res?.data ?? res;
        const list = Array.isArray(raw) ? raw : raw?.packagingTypes ?? [];
        if (mounted) setPackagingTypes(list);
      } catch (e) {
        console.log('📡 [API ERROR] GET /master/packaging-types:', e);
      }
    })();

    (async () => {
      try {
        const res = await bookingApi.getHandlingInstructions();
        const raw = res?.data ?? res;
        const list = Array.isArray(raw) ? raw : raw?.handlingInstructions ?? [];
        if (mounted) setHandlingOptions(list);
      } catch {}
    })();

    (async () => {
      try {
        const res = await bookingApi.getDietaryFlags();
        console.log('📡 [API] GET /master/dietary-flags:', res);
        const raw = res?.data ?? res;
        const list = Array.isArray(raw) ? raw : raw?.dietaryFlags ?? [];
        if (mounted) setDietaryFlags(list);
      } catch (e) {
        console.log('📡 [API ERROR] GET /master/dietary-flags:', e);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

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

        {/* Temperature SLA Card */}
        <View style={ls.sectionCard}>
          <View style={ls.sectionHeader}>
            <View style={{ flex: 1 }}>
              <Text style={ls.sectionTitle}>Temperature SLA</Text>
              <Text style={ls.sectionSub}>Select required chamber thermal band</Text>
            </View>
            <View style={ls.mandatoryPill}>
              <Text style={ls.mandatoryPillText}>Mandatory</Text>
            </View>
          </View>

          <View style={ls.tempBandGrid}>
            {loadingBands ? (
              <View style={{ width: '100%', paddingVertical: 24, alignItems: 'center' }}>
                <ActivityIndicator color={C.primary} />
              </View>
            ) : (
              tempBands.map((b: any, idx: number) => {
                const bandColor = b.color || [C.blue, C.teal, C.amber, C.muted][idx % 4];
                const isSel = tempBand === b.id;
                const isEnabled = b.enabled !== false;
                const rangeText =
                  b.range ||
                  (b.rangeMin != null && b.rangeMax != null ? `${b.rangeMin}°C to ${b.rangeMax}°C` : '') ||
                  b.tempRange ||
                  b.temperatureRange ||
                  (b.minTempC != null && b.maxTempC != null ? `${b.minTempC}°C to ${b.maxTempC}°C` : '') ||
                  (b.min_temp_c != null && b.max_temp_c != null ? `${b.min_temp_c}°C to ${b.max_temp_c}°C` : '');
                return (
                  <TouchableOpacity
                    key={b.id}
                    style={[
                      ls.tempTile,
                      isSel && {
                        borderColor: bandColor,
                        backgroundColor: bandColor + '0D',
                      },
                      !isEnabled && { opacity: 0.4 },
                    ]}
                    onPress={isEnabled ? () => setTempBand(isSel ? '' : b.id) : undefined}
                    activeOpacity={1}
                  >
                    <View style={[ls.tempIconCircle, { backgroundColor: bandColor + '18' }]}>
                      <SnowflakeIcon color={bandColor} size={17} />
                    </View>
                    <Text style={ls.tempTileName}>{b.label || b.name}</Text>
                    <View style={[ls.tempRangeBadge, { backgroundColor: bandColor + '14' }]}>
                      <Text style={[ls.tempTileRange, { color: bandColor }]}>{rangeText}</Text>
                    </View>
                    <Text style={ls.tempTileEx} numberOfLines={2}>
                      {b.examples || b.description || ''}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        </View>

        {/* Cargo Lines Section */}
        <View style={ls.sectionCard}>
          <View style={ls.sectionHeader}>
            <View style={{ flex: 1 }}>
              <Text style={ls.sectionTitle}>Cargo Manifest ({cargoCount} of 8)</Text>
              <Text style={ls.sectionSub}>Itemized cold-chain & FSSAI cargo details</Text>
            </View>
            <View style={ls.fssaiPill}>
              <Text style={ls.fssaiPillText}>FSSAI checked</Text>
            </View>
          </View>

          {Array.from({ length: cargoCount }, (_, i) => (
            <CargoLineForm
              key={i}
              index={i}
              lineData={cargoLines?.[i] || {}}
              onUpdateLine={(patch: any) => {
                setCargoLines((prev: any[]) => {
                  const next = [...(prev || [])];
                  next[i] = { ...(next[i] || {}), ...patch };
                  return next;
                });
              }}
              categories={categories}
              loadingCats={loadingCats}
              packagingTypes={packagingTypes}
              dietaryFlags={dietaryFlags}
              ss={ss}
              ls={ls}
              C={C}
              onRemove={
                cargoCount > 1
                  ? () => {
                      setCargoCount((c: number) => c - 1);
                      setCargoLines((prev: any[]) => (prev || []).filter((_: any, idx: number) => idx !== i));
                    }
                  : undefined
              }
            />
          ))}

          {cargoCount < 8 && (
            <TouchableOpacity
              style={ls.addCargoBtn}
              onPress={() => setCargoCount((c: number) => c + 1)}
              activeOpacity={0.8}
            >
              <View style={ls.addCargoIconCircle}>
                <PlusIcon color={C.primary} />
              </View>
              <Text style={ls.addCargoBtnText}>Add Another Cargo Line ({cargoCount}/8)</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Special Handling / Driver Instruction (Dynamic from DB) */}
        <View style={ss.formCard}>
          <Text style={ls.fieldLabel}>Special handling / driver instruction</Text>
          <TouchableOpacity
            style={[ls.dropdownTrigger, isHandlingOpen && ls.dropdownTriggerOpen]}
            onPress={() => setIsHandlingOpen(!isHandlingOpen)}
            activeOpacity={0.8}
          >
            <Text style={ls.dropdownText} numberOfLines={2}>
              {handlingOptions.find((h: any) => h.id === handlingInstruction)?.label ||
                'Select special instruction (optional)'}
            </Text>
            <View style={[ls.chevronPill, isHandlingOpen && { backgroundColor: C.primary }]}>
              <Text style={[ls.chevronText, isHandlingOpen && { color: C.white }]}>
                {isHandlingOpen ? '▲' : '▼'}
              </Text>
            </View>
          </TouchableOpacity>

          {isHandlingOpen && (
            <View style={ls.dropdownMenu}>
              {handlingOptions.map((opt: any) => {
                const isSel = handlingInstruction === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[ls.menuItem, isSel && ls.menuItemActive]}
                    onPress={() => {
                      if (isSel) {
                        setHandlingInstruction?.('');
                        setResolvedHandlingText?.('');
                        setIsHandlingOpen(false);
                        return;
                      }
                      setHandlingInstruction?.(opt.id);
                      setIsHandlingOpen(false);
                      if (opt.id !== 'others') {
                        setResolvedHandlingText?.(opt.label);
                      } else {
                        setResolvedHandlingText?.(String(customInstruction || '').trim());
                      }
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[ls.menuText, isSel && ls.menuTextActive]}>{opt.label}</Text>
                    {isSel && (
                      <View style={ls.menuCheckBadge}>
                        <Text style={ls.menuCheckText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {handlingInstruction === 'others' && (
            <View style={{ marginTop: 10 }}>
              <Text style={ls.fieldLabel}>Custom driver instruction *</Text>
              <TextInput
                style={[ls.inputBox, { minHeight: 72, textAlignVertical: 'top', paddingTop: 10 }]}
                multiline
                value={customInstruction}
                onChangeText={(txt) => {
                  setCustomInstruction?.(txt);
                  setResolvedHandlingText?.(txt.trim());
                }}
                placeholder="e.g. Carrying eggs — maintain max speed limit 50 km/h"
                placeholderTextColor="#94A3B8"
              />
            </View>
          )}
        </View>

        <View style={ss.navBtnRow}>
          <TouchableOpacity style={ss.backStepBtn} onPress={() => setStep(1)} activeOpacity={0.8}>
            <ChevronLeft color={C.ink} />
            <Text style={ss.backStepBtnText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={ss.nextStepBtn}
            onPress={() => {
              if (!tempBand) {
                Alert.alert('Missing Details', 'Please select a Temperature SLA.');
                return;
              }
              const lines = Array.isArray(cargoLines) && cargoLines.length > 0 ? cargoLines : [{}];
              for (let i = 0; i < lines.length; i++) {
                const ln = lines[i] || {};
                const prefix = lines.length > 1 ? `Cargo #${i + 1}: ` : '';
                if (!String(ln.description || '').trim()) {
                  Alert.alert('Missing Details', `${prefix}Please enter the cargo description.`);
                  return;
                }
                if (!ln.qty || Number(ln.qty) <= 0) {
                  Alert.alert('Missing Details', `${prefix}Please enter a valid quantity (units).`);
                  return;
                }
                if (!ln.weight || Number(ln.weight) <= 0) {
                  Alert.alert('Missing Details', `${prefix}Please enter a valid gross weight (kg).`);
                  return;
                }
                if (!ln.value || Number(ln.value) <= 0) {
                  Alert.alert('Missing Details', `${prefix}Please enter a valid declared value (₹).`);
                  return;
                }
              }
              if (handlingInstruction === 'others' && !String(customInstruction || '').trim()) {
                Alert.alert('Missing Details', 'Please enter your custom driver instruction.');
                return;
              }
              setStep(3);
            }}
            activeOpacity={0.85}
          >
            <Text style={ss.nextStepBtnText}>Proceed to Statutory</Text>
            <ArrowRight color={C.primaryDeep} size={18} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function CargoTemperatureScreen() {
  const HiringModelRouteScreen = require('./HiringModelRouteScreen').default;
  return <HiringModelRouteScreen initialStep={2} />;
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
    mandatoryPill: {
      backgroundColor: '#FEF2F2',
      borderWidth: 1,
      borderColor: '#FECACA',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
    },
    mandatoryPillText: {
      fontSize: 10,
      fontWeight: '900',
      color: C.red,
      letterSpacing: 0.2,
    },
    fssaiPill: {
      backgroundColor: '#ECFDF5',
      borderWidth: 1,
      borderColor: '#A7F3D0',
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
    },
    fssaiPillText: {
      fontSize: 10,
      fontWeight: '900',
      color: C.green,
      letterSpacing: 0.2,
    },

    tempBandGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      rowGap: 10,
    },
    tempTile: {
      width: '48.5%',
      borderRadius: 16,
      padding: 14,
      borderWidth: 1.5,
      borderColor: C.border,
      backgroundColor: '#FAFBFC',
    },
    tempTileTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    tempIconCircle: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tempCheckCircle: {
      width: 22,
      height: 22,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tempCheckText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '900',
    },
    tempTileName: {
      fontSize: 15.5,
      fontWeight: '900',
      color: C.ink,
      marginBottom: 6,
    },
    tempRangeBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      marginBottom: 6,
    },
    tempTileRange: {
      fontSize: 12.5,
      fontWeight: '800',
    },
    tempTileEx: {
      fontSize: 11.5,
      color: C.muted,
      lineHeight: 16,
    },

    cargoLineCard: {
      backgroundColor: '#F8FAFC',
      borderRadius: 18,
      padding: 14,
      marginBottom: 12,
      borderWidth: 1.2,
      borderColor: '#E2E8F0',
    },
    cargoLineHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: 10,
      marginBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: '#E2E8F0',
    },
    cargoLineTitleGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
    },
    cargoLineBadge: {
      backgroundColor: C.primary,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    cargoLineBadgeText: {
      fontSize: 11,
      fontWeight: '900',
      color: '#FFFFFF',
      letterSpacing: 0.2,
    },
    cargoLineMiniMeta: {
      fontSize: 12,
      fontWeight: '700',
      color: C.muted,
    },
    cargoLineRemoveBtn: {
      backgroundColor: '#FEF2F2',
      borderWidth: 1,
      borderColor: '#FECACA',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    cargoLineRemoveText: {
      fontSize: 11.5,
      fontWeight: '800',
      color: C.red,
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
      paddingHorizontal: 14,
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
      paddingHorizontal: 14,
      paddingVertical: 13,
      fontSize: 15,
      fontWeight: '600',
      color: C.ink,
    },

    dropdownTrigger: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1.5,
      borderColor: '#E2E8F0',
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      minHeight: 50,
      backgroundColor: '#FFFFFF',
      marginBottom: 10,
    },
    dropdownTriggerOpen: {
      borderColor: C.primary,
      backgroundColor: '#FDFBFF',
    },
    dropdownText: {
      flex: 1,
      fontSize: 15,
      fontWeight: '700',
      color: C.ink,
      textTransform: 'capitalize',
      marginRight: 8,
    },
    chevronPill: {
      width: 26,
      height: 26,
      borderRadius: 8,
      backgroundColor: C.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chevronText: {
      fontSize: 11,
      fontWeight: '900',
      color: C.primary,
    },
    dropdownMenu: {
      borderWidth: 1.5,
      borderColor: '#DDD6FE',
      borderRadius: 14,
      backgroundColor: '#FFFFFF',
      marginTop: -4,
      marginBottom: 12,
      overflow: 'hidden',
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 4,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 13,
      borderBottomWidth: 1,
      borderBottomColor: '#F1F5F9',
    },
    menuItemActive: {
      backgroundColor: '#FAF5FF',
    },
    menuText: {
      fontSize: 14.5,
      fontWeight: '600',
      color: C.ink,
      textTransform: 'capitalize',
      flex: 1,
    },
    menuTextActive: {
      color: C.primary,
      fontWeight: '800',
    },
    menuCheckBadge: {
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: C.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menuCheckText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '900',
    },

    addCargoBtn: {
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
      marginTop: 2,
    },
    addCargoIconCircle: {
      width: 26,
      height: 26,
      borderRadius: 8,
      backgroundColor: C.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addCargoBtnText: {
      fontSize: 13.5,
      fontWeight: '800',
      color: C.primary,
    },
  });
