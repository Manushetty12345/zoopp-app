import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../navigation/types';
import { authApi } from '../api/auth.api';
import { colors } from '../../../theme';
import {
  gstinState,
  hasGstinFormat,
  isValidEmail,
  isValidFssai,
  isValidGstin,
  isValidPan,
  panFromGstin,
} from '../../../shared/utils/validators';

type TextFieldProps = TextInputProps & {
  label: string;
  required?: boolean;
  tag?: string;
  error?: string | null;
  hint?: string | null;
  hintSuccess?: boolean;
  onChangeText?: (text: string) => void;
};

function TextField({
  label,
  required,
  tag,
  error,
  hint,
  hintSuccess,
  multiline,
  onFocus,
  onBlur,
  style,
  ...rest
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={fieldStyles.wrap}>
      <View style={fieldStyles.labelRow}>
        <Text style={fieldStyles.label}>
          {label}
          {required ? <Text style={fieldStyles.star}> *</Text> : null}
        </Text>
        {!!tag && (
          <View style={fieldStyles.tag}>
            <Text style={fieldStyles.tagText}>{tag}</Text>
          </View>
        )}
      </View>

      <TextInput
        {...rest}
        multiline={multiline}
        autoComplete="off"
        importantForAutofill="no"
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.primary}
        cursorColor={colors.primaryDeep}
        accessibilityLabel={label}
        style={[
          fieldStyles.input,
          multiline && fieldStyles.multiline,
          focused && fieldStyles.focused,
          !!error && fieldStyles.errorRing,
          style,
        ]}
      />

      {error ? (
        <Text style={fieldStyles.error}>{error}</Text>
      ) : hint ? (
        <Text style={[fieldStyles.hint, hintSuccess && fieldStyles.hintSuccess]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrap: { marginTop: 20 },
  labelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '700', color: colors.white },
  star: { color: colors.accentYellow },
  tag: {
    marginLeft: 8,
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 8,
    backgroundColor: colors.accentYellow,
  },
  tagText: { fontSize: 10.5, fontWeight: '800', color: colors.primaryDeep },

  input: {
    height: 54,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '600',
    color: colors.primaryDeep,
  },
  multiline: {
    height: undefined,
    minHeight: 100,
    paddingTop: 14,
    paddingBottom: 14,
    textAlignVertical: 'top',
  },
  focused: { borderColor: colors.accentYellow },
  errorRing: { borderColor: colors.danger },

  hint: { fontSize: 12.5, lineHeight: 18, color: colors.lavender, marginTop: 8 },
  hintSuccess: { color: '#7EE2B1', fontWeight: '600' },
  error: { fontSize: 12.5, lineHeight: 18, fontWeight: '600', color: '#FFB3AD', marginTop: 8 },
});

// ─────────────────────────────────────────────────────────────
// SelectField — text box that opens a searchable dropdown
// ─────────────────────────────────────────────────────────────
type SelectOption = { id: string; label: string; sub?: string };

type SelectFieldProps = {
  label: string;
  required?: boolean;
  placeholder?: string;
  options: SelectOption[];
  value: string | null;
  onChange: (id: string) => void;
  error?: string | null;
};

function SelectField({
  label,
  required,
  placeholder,
  options,
  value,
  onChange,
  error,
}: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<TextInput>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  const selected = options.find((o) => o.id === value) ?? null;
  const q = query.trim().toLowerCase();
  const isShowingSelected = !!selected && query === selected.label;
  const filtered =
    q && !isShowingSelected
      ? options.filter(
        (o) => o.label.toLowerCase().includes(q) || o.id.toLowerCase().includes(q),
      )
      : options;

  const openList = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setQuery(selected?.label ?? '');
    setOpen(true);
  };

  const pick = (o: SelectOption) => {
    onChange(o.id);
    setQuery(o.label);
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <View style={fieldStyles.wrap}>
      <View style={fieldStyles.labelRow}>
        <Text style={fieldStyles.label}>
          {label}
          {required ? <Text style={fieldStyles.star}> *</Text> : null}
        </Text>
      </View>

      <View>
        <TextInput
          ref={inputRef}
          value={focused ? query : selected?.label ?? ''}
          onChangeText={(t) => {
            setQuery(t);
            setOpen(true);
          }}
          onFocus={() => {
            setFocused(true);
            openList();
          }}
          onBlur={() => {
            setFocused(false);
            // small delay so a tap on an option still registers
            closeTimer.current = setTimeout(() => setOpen(false), 150);
          }}
          selectTextOnFocus
          autoCorrect={false}
          autoCapitalize="words"
          autoComplete="off"
          importantForAutofill="no"
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          cursorColor={colors.primaryDeep}
          accessibilityLabel={label}
          style={[
            fieldStyles.input,
            selectStyles.input,
            (focused || open) && fieldStyles.focused,
            !!error && fieldStyles.errorRing,
          ]}
        />

        <Pressable
          onPress={() => (open ? inputRef.current?.blur() : inputRef.current?.focus())}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={open ? 'Close list' : 'Open list'}
          style={selectStyles.chevronBtn}
        >
          <Svg
            width={20}
            height={20}
            viewBox="0 0 24 24"
            fill="none"
            style={open ? selectStyles.chevronUp : undefined}
          >
            <Path
              d="M6 9L12 15L18 9"
              stroke={colors.primaryDeep}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
      </View>

      {open && (
        <View style={selectStyles.panel}>
          {filtered.length === 0 ? (
            <Text style={selectStyles.empty}>No match found</Text>
          ) : (
            filtered.map((o, i) => {
              const sel = o.id === value;
              return (
                <Pressable
                  key={o.id}
                  onPress={() => pick(o)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel }}
                  android_ripple={{ color: 'rgba(111,3,166,0.12)' }}
                  style={({ pressed }) => [
                    selectStyles.row,
                    i > 0 && selectStyles.rowDivider,
                    sel && selectStyles.rowSel,
                    pressed && selectStyles.rowPressed,
                  ]}
                >
                  <View style={selectStyles.rowBody}>
                    <Text style={[selectStyles.rowLabel, sel && selectStyles.rowLabelSel]}>
                      {o.label}
                    </Text>
                    {!!o.sub && <Text style={selectStyles.rowSub}>{o.sub}</Text>}
                  </View>
                  {sel && (
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M20 6L9 17L4 12"
                        stroke={colors.primary}
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  )}
                </Pressable>
              );
            })
          )}
        </View>
      )}

      {error ? <Text style={fieldStyles.error}>{error}</Text> : null}
    </View>
  );
}

const selectStyles = StyleSheet.create({
  input: { paddingRight: 48 },
  chevronBtn: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 48,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronUp: { transform: [{ rotate: '180deg' }] },
  panel: {
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: colors.white,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  rowDivider: { borderTopWidth: 1, borderTopColor: 'rgba(42,2,69,0.08)' },
  rowSel: { backgroundColor: 'rgba(111,3,166,0.08)' },
  rowPressed: { backgroundColor: 'rgba(111,3,166,0.14)' },
  rowBody: { flex: 1 },
  rowLabel: { fontSize: 15.5, fontWeight: '700', color: colors.primaryDeep },
  rowLabelSel: { color: colors.primary },
  rowSub: { fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
  empty: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
});

type EntityType = 'business' | 'individual';

// Values must match the backend enum `company_entity_type`
const COMPANY_TYPES: SelectOption[] = [
  { id: 'proprietorship', label: 'Proprietorship', sub: 'Single-owner firm' },
  { id: 'partnership', label: 'Partnership', sub: 'Two or more partners' },
  { id: 'llp', label: 'LLP', sub: 'Limited Liability Partnership' },
  { id: 'pvt_ltd', label: 'Pvt Ltd', sub: 'Private Limited Company' },
  { id: 'public_ltd', label: 'Public Ltd', sub: 'Public Limited Company' },
];

const ENTITIES: { id: EntityType; title: string; sub: string }[] = [
  { id: 'business', title: 'Business', sub: 'Pvt Ltd, LLP or firm' },
  { id: 'individual', title: 'Individual', sub: 'Shipping as a person' },
];

export default function BusinessKycScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => setKeyboardHeight(e.endCoordinates?.height || 260),
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0),
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const [entity, setEntity] = useState<EntityType>('business');
  const [companyType, setCompanyType] = useState<string | null>(null);

  // Core identity
  const [displayName, setDisplayName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');

  // Tax IDs
  const [gstin, setGstin] = useState('');
  const [pan, setPan] = useState('');
  const [fssai, setFssai] = useState('');

  // Address — split to match API: line1, line2, city, state, pincode
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPincode, setAddrPincode] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [gstinVerifiedMsg, setGstinVerifiedMsg] = useState<string | null>(null);

  // Pre-fill existing user details via GET /me if returning
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await authApi.getMe();
        console.log('👤 [GET /me RESPONSE]:', JSON.stringify(me, null, 2));
        if (!active || !me) return;
        if (me.accountType === 'individual' || me.entityType === 'individual') {
          setEntity('individual');
        } else if (me.entityType) {
          setEntity('business');
          setCompanyType(me.entityType);
        }
        if (me.displayName) setDisplayName((prev) => prev || me.displayName);
        if (me.companyName && me.entityType !== 'individual') {
          setCompanyName((prev) => prev || me.companyName);
        }
        if (me.email) setEmail((prev) => prev || me.email);
        if (me.gstin) setGstin((prev) => prev || me.gstin);
        if (me.pan) setPan((prev) => prev || me.pan);
        if (me.fssaiNumber) setFssai((prev) => prev || me.fssaiNumber);
        const addr = me.registeredAddress;
        if (addr) {
          if (addr.line1) setAddrLine1((prev) => prev || addr.line1);
          if (addr.line2) setAddrLine2((prev) => prev || addr.line2);
          if (addr.city) setAddrCity((prev) => prev || addr.city);
          if (addr.state) setAddrState((prev) => prev || addr.state);
          if (addr.pincode) setAddrPincode((prev) => prev || addr.pincode);
        }
      } catch (err) {
        // Non-blocking if profile is brand new
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const isBusiness = entity === 'business';
  const show = (key: string) => attempted || !!touched[key];
  const touch = (key: string) => setTouched((t) => ({ ...t, [key]: true }));

  // ---- Validation ----
  const displayNameOk = displayName.trim().length >= 2;
  const emailOk = isValidEmail(email) || (email.trim().length >= 5 && email.includes('@'));
  const panOk = pan.trim().length === 10;
  const addrLine1Ok = addrLine1.trim().length >= 1;
  const cityOk = addrCity.trim().length >= 2;
  const stateOk = addrState.trim().length >= 2;
  const pincodeOk = addrPincode.trim().length === 6;
  const addressOk = addrLine1Ok && cityOk && stateOk && pincodeOk;

  // Business-specific required fields
  const companyNameOk = !isBusiness || companyName.trim().length >= 2;
  const gstinOk = !isBusiness || gstin.trim().length === 15;
  const fssaiOk = !isBusiness || fssai.length === 0 || fssai.trim().length === 14;

  const missingFields: string[] = [];
  if (!displayNameOk) missingFields.push('Full name');
  if (isBusiness && !companyType) missingFields.push('Company type');
  if (isBusiness && !companyNameOk) missingFields.push('Company name');
  if (!emailOk) missingFields.push('Email');
  if (isBusiness && !gstinOk) missingFields.push('GSTIN (15 chars)');
  if (!panOk) missingFields.push('PAN (10 chars)');
  if (isBusiness && !fssaiOk) missingFields.push('FSSAI (14 digits or leave empty)');
  if (!addrLine1Ok) missingFields.push('Address line 1');
  if (!stateOk) missingFields.push('State');
  if (!cityOk) missingFields.push('City');
  if (!pincodeOk) missingFields.push('PIN code (6 digits)');

  const canSubmit = missingFields.length === 0;

  // ---- Field messages ----
  let gstinError: string | null = null;
  let gstinHint: string | null = '15 characters. We use it to fill in your PAN.';
  let gstinSuccess = false;
  if (gstin.length > 0 && gstin.length < 15) {
    gstinHint = `${gstin.length} of 15 characters`;
    if (attempted) gstinError = `GSTIN must be 15 characters (${gstin.length}/15)`;
  } else if (gstin.length === 15) {
    gstinSuccess = true;
    gstinHint = gstinVerifiedMsg || '15-character GSTIN entered.';
  }
  if (attempted && isBusiness && gstin.length === 0) gstinError = 'Enter your GSTIN';

  let panError: string | null = null;
  let panHint: string | null = null;
  let panSuccess = false;
  if (pan.length > 0 && pan.length < 10) {
    panHint = `${pan.length} of 10 characters`;
    if (attempted) panError = `PAN must be 10 characters (${pan.length}/10)`;
  } else if (pan.length === 10) {
    panHint = '10-character PAN entered.';
    panSuccess = true;
  } else if (attempted && pan.length === 0) {
    panError = 'Enter your PAN';
  }

  const fssaiError =
    fssai.length > 0 && fssai.trim().length !== 14 && (show('fssai') || fssai.length === 14)
      ? `FSSAI license numbers have 14 digits (${fssai.length}/14) — or clear it since it is optional`
      : null;
  const fssaiHint =
    fssai.length > 0 && fssai.length < 14
      ? `${fssai.length} of 14 digits (Optional — leave blank if not applicable)`
      : 'Needed to move dairy, frozen food, meat and seafood.';

  const displayNameError = show('displayName') && !displayNameOk ? 'Enter your full name (min 2 characters)' : null;
  const companyNameError = show('companyName') && !companyNameOk ? 'Enter your legal company name' : null;
  const emailError = show('email') && !emailOk ? 'Enter a valid email address' : null;
  const addrLine1Error = show('addrLine1') && !addrLine1Ok ? 'Enter address line 1' : null;
  const cityError = show('city') && !cityOk ? 'Enter city' : null;
  const stateError = show('state') && !stateOk ? 'Enter state' : null;
  const pincodeError = show('pincode') && !pincodeOk ? 'Enter 6-digit PIN code' : null;

  // ---- Handlers ----
  const onGstinChange = async (t: string) => {
    const v = t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
    setGstin(v);
    setGstinVerifiedMsg(null);
    // Auto-fill PAN & verify via POST /compliance/gstin/verify once 15-char GSTIN has valid format
    if (v.length === 15 && hasGstinFormat(v)) {
      setPan(panFromGstin(v));
      const localState = gstinState(v);
      if (localState) setAddrState((prev) => prev || localState);
      try {
        const verified = await authApi.verifyGstin(v);
        console.log('🧾 [GSTIN VERIFY RESPONSE]:', JSON.stringify(verified, null, 2));
        if (verified?.isValid) {
          if (verified.pan) setPan(verified.pan);
          if (verified.legalName) setCompanyName((prev) => prev || verified.legalName);
          const rAddr = verified.registeredAddress;
          if (rAddr?.state) setAddrState((prev) => prev || rAddr.state);
          if (rAddr?.city) setAddrCity((prev) => prev || rAddr.city);
          if (rAddr?.line1) setAddrLine1((prev) => prev || rAddr.line1);
          if (rAddr?.pincode) setAddrPincode((prev) => prev || rAddr.pincode);
          setGstinVerifiedMsg(
            `GSTIN verified (${rAddr?.state || localState || 'Active'}). PAN auto-filled.`,
          );
        }
      } catch (err) {
        console.warn('⚠️ [GSTIN VERIFY NOTE]:', err);
      }
    }
  };

  const onSubmit = async () => {
    setAttempted(true);
    if (!canSubmit || submitting) {
      if (!canSubmit) {
        console.log('⚠️ [KYC VALIDATION INCOMPLETE]:', JSON.stringify(missingFields));
      }
      return;
    }

    const payload = {
      accountType: isBusiness ? 'business' : 'individual',
      displayName: displayName.trim(),
      email: email.trim(),
      billingEmail: email.trim(),
      preferredLanguage: 'en',
      companyName: isBusiness ? companyName.trim() : displayName.trim(),
      tradeName: isBusiness ? companyName.trim() : displayName.trim(),
      entityType: isBusiness ? companyType : 'individual',
      pan: pan || undefined,
      panNumber: pan || undefined,
      gstin: isBusiness ? gstin : undefined,
      fssai: isBusiness && fssai ? fssai.trim() : undefined,
      fssaiNumber: isBusiness && fssai ? fssai.trim() : undefined,
      registeredAddress: {
        line1: addrLine1.trim() || undefined,
        line2: addrLine2.trim() || undefined,
        city: addrCity.trim() || undefined,
        state: addrState.trim() || undefined,
        pincode: addrPincode.trim() || undefined,
      },
      addressLine1: addrLine1.trim() || undefined,
      addressLine2: addrLine2.trim() || undefined,
      city: addrCity.trim() || undefined,
      state: addrState.trim() || undefined,
      pincode: addrPincode.trim() || undefined,
    };

    setSubmitting(true);
    setServerError(null);
    try {
      console.log('📝 [KYC SUBMIT REQUEST]:', JSON.stringify(payload, null, 2));
      const res = await authApi.submitKyc(payload as any);
      console.log('✅ [KYC SUBMIT RESPONSE]:', JSON.stringify(res, null, 2));
      navigation.navigate('PrivacyConsent');
    } catch (err: any) {
      console.error('❌ [KYC SUBMIT ERROR]:', err);
      // Stay on this screen and show the real error
      setServerError(err?.message || 'Could not save your details. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + 16,
            paddingBottom: keyboardHeight > 0 ? keyboardHeight + 40 : 32,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          style={styles.back}
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Path
              d="M19 12H5M5 12L12 19M5 12L12 5"
              stroke="#FFFFFF"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>

        <Text style={styles.title}>Tell us about{'\n'}your business</Text>
        <Text style={styles.sub}>
          We verify every shipper to keep each cold chain safe. This takes about a minute.
        </Text>

        {/* Entity type */}
        <Text style={styles.sectionLabel}>Account type</Text>
        <View style={styles.entityRow}>
          {ENTITIES.map((e) => {
            const selected = e.id === entity;
            return (
              <Pressable
                key={e.id}
                onPress={() => setEntity(e.id)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${e.title}, ${e.sub}`}
                style={[styles.entity, selected && styles.entitySelected]}
              >
                <View style={styles.entityTop}>
                  <Text style={[styles.entityTitle, selected && styles.entityTitleSel]}>
                    {e.title}
                  </Text>
                  {selected && (
                    <View style={styles.check}>
                      <Text style={styles.checkText}>{'\u2713'}</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.entitySub, selected && styles.entitySubSel]}>{e.sub}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* ── Identity ── */}
        <Text style={styles.sectionLabel}>Identity</Text>

        <TextField
          label="Your full name"
          required
          value={displayName}
          onChangeText={setDisplayName}
          onBlur={() => touch('displayName')}
          placeholder="As on your PAN card"
          autoCapitalize="words"
          error={displayNameError}
        />

        {isBusiness && (
          <TextField
            label="Legal company name"
            required
            value={companyName}
            onChangeText={setCompanyName}
            onBlur={() => touch('companyName')}
            placeholder="As on your GST certificate"
            autoCapitalize="words"
            error={companyNameError}
          />
        )}

        {isBusiness && (
          <SelectField
            label="Company type"
            required
            placeholder="Select or type your company type"
            options={COMPANY_TYPES}
            value={companyType}
            onChange={setCompanyType}
            error={attempted && !companyType ? 'Select your company type' : null}
          />
        )}

        <TextField
          label="Billing email"
          required
          value={email}
          onChangeText={setEmail}
          onBlur={() => touch('email')}
          placeholder="billing@yourcompany.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          error={emailError}
        />

        {/* ── Tax IDs ── */}
        <Text style={styles.sectionLabel}>Tax &amp; Compliance</Text>

        {isBusiness && (
          <TextField
            label="GSTIN"
            required
            value={gstin}
            onChangeText={onGstinChange}
            onBlur={() => touch('gstin')}
            placeholder="15-character GSTIN"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={15}
            error={gstinError}
            hint={gstinHint}
            hintSuccess={gstinSuccess}
            style={styles.mono}
          />
        )}

        <TextField
          label="PAN"
          required
          value={pan}
          onChangeText={(t) => setPan(t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))}
          onBlur={() => touch('pan')}
          placeholder="ABCDE1234F"
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={10}
          error={panError}
          hint={panHint}
          hintSuccess={panSuccess}
          style={styles.mono}
        />

        {isBusiness && (
          <TextField
            label="FSSAI food safety license"
            tag="Optional"
            value={fssai}
            onChangeText={(t) => setFssai(t.replace(/\D/g, '').slice(0, 14))}
            onBlur={() => touch('fssai')}
            placeholder="14-digit license number"
            keyboardType="number-pad"
            maxLength={14}
            error={fssaiError}
            hint={fssaiHint}
            style={styles.mono}
          />
        )}

        {/* ── Registered Address ── */}
        <Text style={styles.sectionLabel}>{isBusiness ? 'Registered address' : 'Pickup address'}</Text>

        <TextField
          label="Address line 1"
          required
          value={addrLine1}
          onChangeText={setAddrLine1}
          onBlur={() => touch('addrLine1')}
          placeholder="Building, plot no., street"
          autoCapitalize="words"
          error={addrLine1Error}
        />

        <TextField
          label="Address line 2"
          tag="Optional"
          value={addrLine2}
          onChangeText={setAddrLine2}
          placeholder="Area, landmark"
          autoCapitalize="words"
        />

        <TextField
          label="State"
          required
          value={addrState}
          onChangeText={setAddrState}
          onBlur={() => touch('state')}
          placeholder="State"
          autoCapitalize="words"
          error={stateError}
        />

        <View style={styles.row}>
          <View style={styles.flex1}>
            <TextField
              label="City"
              required
              value={addrCity}
              onChangeText={setAddrCity}
              onBlur={() => touch('city')}
              placeholder="City"
              autoCapitalize="words"
              error={cityError}
            />
          </View>
          <View style={styles.flex1}>
            <TextField
              label="PIN code"
              required
              value={addrPincode}
              onChangeText={(t) => setAddrPincode(t.replace(/\D/g, '').slice(0, 6))}
              onBlur={() => touch('pincode')}
              placeholder="6-digit PIN"
              keyboardType="number-pad"
              maxLength={6}
              style={styles.mono}
              error={pincodeError}
            />
          </View>
        </View>
      </ScrollView>

      {/* Sticky action */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 16) + (Platform.OS === 'ios' ? 0 : 8) },
        ]}
      >
        {(attempted && !canSubmit) || serverError ? (
          <Text style={styles.footerError}>
            {serverError || `Please complete: ${missingFields.join(', ')}`}
          </Text>
        ) : null}
        <Pressable
          onPress={onSubmit}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel="Save and continue"
          style={({ pressed }) => [
            styles.btn,
            canSubmit && !submitting ? styles.btnOn : styles.btnOff,
            !submitting && pressed && styles.btnPressed,
          ]}
        >
          <Text style={[styles.btnText, (!canSubmit || submitting) && styles.btnTextOff]}>
            {submitting ? 'Saving...' : 'Save and continue'}
          </Text>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Path
              d="M5 12H19M19 12L12 5M19 12L12 19"
              stroke={canSubmit ? colors.primaryDeep : 'rgba(255,255,255,0.6)'}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  scrollView: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 32 },

  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: colors.white,
  },
  sub: { fontSize: 15, lineHeight: 22, color: colors.lavender, marginTop: 10, maxWidth: 340 },

  sectionLabel: { fontSize: 13, fontWeight: '700', color: colors.lavender, marginTop: 28, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.2 },
  entityRow: { flexDirection: 'row', gap: 12 },
  entity: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: 'rgba(255,255,255,0.14)',
    padding: 14,
    minHeight: 78,
    justifyContent: 'space-between',
  },
  entitySelected: { backgroundColor: colors.white, borderColor: colors.accentYellow },
  entityTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  entityTitle: { fontSize: 16, fontWeight: '800', color: colors.white },
  entityTitleSel: { color: colors.primaryDeep },
  entitySub: { fontSize: 12.5, color: colors.lavender, marginTop: 6 },
  entitySubSel: { color: colors.textMuted },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: colors.white, fontSize: 12, fontWeight: '800' },

  row: { flexDirection: 'row', gap: 12 },
  flex1: { flex: 1 },

  mono: { letterSpacing: 0.2, fontVariant: ['tabular-nums'] },

  footer: {
    paddingHorizontal: 24,
    paddingTop: 14,
    backgroundColor: colors.primary,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  footerError: {
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '600',
    color: '#FFB3AD',
    marginBottom: 10,
    textAlign: 'center',
  },
  btn: {
    height: 56,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  btnOn: { backgroundColor: colors.accentYellow },
  btnOff: { backgroundColor: 'rgba(255,255,255,0.16)' },
  btnPressed: { backgroundColor: colors.accent },
  btnText: { color: colors.primaryDeep, fontSize: 17, fontWeight: '800' },
  btnTextOff: { color: 'rgba(255,255,255,0.6)' },
});