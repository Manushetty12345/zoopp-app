import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../navigation/types';
import { authApi } from '../api/auth.api';
import { useAuth } from '../store/authStore';
import { notifications } from '../../../shared/services/notifications';
import { storage } from '../../../shared/services/storage';
import { colors } from '../../../theme';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 56;

const formatPhone = (d: string) =>
  d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;

const formatTimer = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function OtpScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { params } = useRoute<RouteProp<AuthStackParamList, 'Otp'>>();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);
  const { login, setOnboardingComplete } = useAuth();

  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [loading, setLoading] = useState(false);

  const complete = code.length === OTP_LENGTH;
  const activeIndex = focused ? Math.min(code.length, OTP_LENGTH - 1) : -1;

  // Resend countdown
  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const onChangeText = (text: string) => {
    setError(null);
    setCode(text.replace(/\D/g, '').slice(0, OTP_LENGTH));
  };

  const onVerify = async () => {
    if (!complete || loading) return;
    setLoading(true);
    setError(null);
    try {
      const [otpSessionId, deviceId] = await Promise.all([
        storage.getOtpSessionId(),
        storage.getOrCreateDeviceId(),
      ]);
      console.log('📲 [AUTH API verifyOtp request]:', {
        mobileNumber: `+91${params?.mobileNumber}`,
        otpSessionId,
        code,
        deviceId,
      });
      const res = await authApi.verifyOtp(`+91${params?.mobileNumber}`, code);
      console.log('📲 [AUTH API verifyOtp response]:', JSON.stringify(res, null, 2));

      const user = res?.user || {};
      const isComplete = user.isProfileComplete || user.kycComplete || false;

      // Save tokens and user via auth store
      await login(
        {
          id: user.id || 'usr_default',
          phone: user.mobileNumber || user.phone || `+91${params?.mobileNumber}`,
          name: user.companyName || user.name,
          kycComplete: isComplete,
        },
        res.accessToken,
        res.refreshToken,
      );

      const nextStep = user.nextStep;
      const nextScreen = user.nextScreen;
      if (
        nextScreen === 'profileSetup' ||
        nextStep === 'COMPANY_INFO' ||
        nextStep === 'PROFILE_COMPLETION' ||
        !isComplete
      ) {
        navigation.navigate('BusinessKyc');
      } else if (nextScreen === 'consentSetup' || nextStep === 'PRIVACY_CONSENT') {
        navigation.navigate('PrivacyConsent');
      } else {
        const mpinHash = await storage.getMpinHash();
        if (mpinHash) {
          await setOnboardingComplete();
          navigation.reset({ index: 0, routes: [{ name: 'Main' as any }] });
        } else {
          navigation.navigate('AppSecurity');
        }
      }
    } catch (err: any) {
      console.error('❌ [AUTH API verifyOtp error]:', err);
      setError(err?.message || 'Incorrect OTP. Please try again.');
      setCode('');
      inputRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  // Auto-verify when 6th digit entered
  useEffect(() => {
    if (complete && !loading) onVerify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const onResend = async () => {
    if (seconds > 0) return;
    try {
      const res = await authApi.resendOtp(`+91${params?.mobileNumber}`);
      console.log('📲 [AUTH API resendOtp response]:', JSON.stringify(res, null, 2));
      const otpCode = res?.devOtp || res?.otp;
      if (otpCode) {
        notifications.showOtpNotification(otpCode);
      }
      setCode('');
      setError(null);
      setSeconds(RESEND_SECONDS);
      inputRef.current?.focus();
    } catch (err: any) {
      console.error('❌ [AUTH API resendOtp error]:', err);
      setError(err?.message || 'Failed to resend OTP.');
    }
  };

  const renderBox = (i: number) => {
    const digit = code[i];
    const isActive = i === activeIndex;
    return (
      <View
        key={i}
        style={[
          styles.box,
          digit ? styles.boxFilled : styles.boxEmpty,
          isActive && styles.boxActive,
          !!error && styles.boxError,
        ]}
      >
        {digit ? (
          <Text style={styles.digit}>{digit}</Text>
        ) : isActive ? (
          <View style={styles.caret} />
        ) : null}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 },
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

        <Text style={styles.title}>Verify your number</Text>
        <Text style={styles.sub}>Enter the 6-digit OTP sent to</Text>
        <View style={styles.phoneRow}>
          <Text style={styles.phone}>+91 {formatPhone(params?.mobileNumber ?? '')}</Text>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Change mobile number"
          >
            <Text style={styles.change}>Change</Text>
          </Pressable>
        </View>

        {/* OTP boxes with full-area overlaid input for direct tap */}
        <View style={styles.boxesContainer}>
          <View style={styles.boxes} pointerEvents="none">
            {[0, 1, 2, 3, 4, 5].map(renderBox)}
          </View>
          <TextInput
            ref={inputRef}
            value={code}
            onChangeText={onChangeText}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            autoFocus
            caretHidden
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            importantForAutofill="yes"
            accessibilityLabel="One time password"
            style={styles.hiddenInput}
            editable={!loading}
          />
        </View>

        {!!error && <Text style={styles.error}>{error}</Text>}

        {/* Resend */}
        <View style={styles.resendRow}>
          <Text style={styles.resendText}>Did not get the OTP?</Text>
          {seconds > 0 ? (
            <View style={styles.timerPill}>
              <Text style={styles.timerText}>Resend in {formatTimer(seconds)}</Text>
            </View>
          ) : (
            <Pressable
              onPress={onResend}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Resend OTP"
            >
              <Text style={styles.resendLink}>Resend OTP</Text>
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={onVerify}
          accessibilityRole="button"
          accessibilityLabel="Verify and continue"
          accessibilityState={{ disabled: !complete || loading }}
          style={({ pressed }) => [
            styles.btn,
            (complete && !loading) ? styles.btnOn : styles.btnOff,
            complete && !loading && pressed && styles.btnPressed,
          ]}
        >
          <Text style={[styles.btnText, (!complete || loading) && styles.btnTextOff]}>
            {loading ? 'Verifying...' : 'Verify and continue'}
          </Text>
        </Pressable>

        <Text style={styles.safety}>
          Never share your OTP with anyone, including Zoopp.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  scroll: { flexGrow: 1, paddingHorizontal: 24 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.6,
    color: colors.white,
    marginTop: 32,
  },
  sub: { fontSize: 15, lineHeight: 22, color: colors.lavender, marginTop: 8 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  phone: { fontSize: 17, fontWeight: '800', color: colors.white },
  change: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accentYellow,
    marginLeft: 12,
    textDecorationLine: 'underline',
  },
  boxesContainer: {
    position: 'relative',
    marginTop: 36,
    justifyContent: 'center',
  },
  boxes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  box: {
    flex: 1,
    height: 64,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxEmpty: { backgroundColor: 'rgba(255,255,255,0.14)' },
  boxFilled: { backgroundColor: colors.white },
  boxActive: { borderColor: colors.accentYellow, backgroundColor: 'rgba(255,255,255,0.22)' },
  boxError: { borderColor: colors.danger },
  digit: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primaryDeep,
    fontVariant: ['tabular-nums'],
  },
  caret: { width: 2, height: 26, borderRadius: 1, backgroundColor: colors.accentYellow },
  hiddenInput: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.01,
    color: 'transparent',
    backgroundColor: 'transparent',
  },
  error: { fontSize: 13, fontWeight: '600', color: '#FFB3AD', marginTop: 12 },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  resendText: { fontSize: 14, color: colors.lavender },
  timerPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  timerText: { fontSize: 13, fontWeight: '700', color: colors.white, fontVariant: ['tabular-nums'] },
  resendLink: { fontSize: 15, fontWeight: '800', color: colors.accentYellow, textDecorationLine: 'underline' },
  btn: {
    height: 56,
    borderRadius: 14,
    marginTop: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOn: { backgroundColor: colors.accentYellow },
  btnOff: { backgroundColor: 'rgba(255,255,255,0.16)' },
  btnPressed: { backgroundColor: colors.accent },
  btnText: { color: colors.primaryDeep, fontSize: 17, fontWeight: '800' },
  btnTextOff: { color: 'rgba(255,255,255,0.55)' },
  safety: {
    marginTop: 'auto',
    paddingTop: 32,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.lavender,
    textAlign: 'center',
  },
});
