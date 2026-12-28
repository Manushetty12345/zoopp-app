import React, { useState, useEffect } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../navigation/types';
import { authApi } from '../api/auth.api';
import { notifications } from '../../../shared/services/notifications';
import { colors } from '../../../theme';

const PHONE_LENGTH = 10;
const isValidMobile = (d: string) => /^[6-9]\d{9}$/.test(d);

export default function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Request notification permissions as soon as LoginScreen appears
    notifications.init();
  }, []);

  const [phone, setPhone] = useState('');
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const valid = isValidMobile(phone);
  const fieldError =
    touched && !valid
      ? phone.length < PHONE_LENGTH
        ? 'Enter your 10-digit mobile number'
        : 'Mobile numbers start with 6, 7, 8 or 9'
      : null;
  const error = fieldError || serverError;

  const onSendOtp = async () => {
    setTouched(true);
    setServerError(null);
    if (!valid) return;

    setLoading(true);
    try {
      const res = await authApi.sendOtp(`+91${phone}`);
      console.log('📲 [AUTH API sendOtp response]:', JSON.stringify(res, null, 2));

      // Push notification with OTP code
      const otpCode = res?.devOtp || res?.otp;
      if (otpCode) {
        notifications.showOtpNotification(otpCode);
      }

      navigation.navigate('Otp', { mobileNumber: phone });
    } catch (err: any) {
      console.error('❌ [AUTH API sendOtp error]:', err);
      setServerError(err?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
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
          { paddingTop: insets.top + 56, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Log in or sign up</Text>
        <Text style={styles.sub}>Enter your mobile number to get an OTP.</Text>

        <Text style={styles.label}>Mobile number</Text>
        <View
          style={[
            styles.inputRow,
            focused && styles.inputFocused,
            !!error && styles.inputError,
          ]}
        >
          <Text style={styles.cc}>+91</Text>
          <View style={styles.divider} />
          <TextInput
            value={phone}
            onChangeText={(t) => {
              setPhone(t.replace(/\D/g, '').slice(0, PHONE_LENGTH));
              setServerError(null);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              if (phone.length > 0) setTouched(true);
            }}
            keyboardType="number-pad"
            maxLength={PHONE_LENGTH}
            autoComplete="off"
            importantForAutofill="no"
            underlineColorAndroid="transparent"
            placeholder="Mobile number"
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.primary}
            cursorColor={colors.primaryDeep}
            style={styles.input}
            accessibilityLabel="Mobile number"
            returnKeyType="done"
            onSubmitEditing={onSendOtp}
            editable={!loading}
          />
        </View>
        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable
          onPress={onSendOtp}
          accessibilityRole="button"
          accessibilityLabel="Send OTP"
          accessibilityState={{ disabled: !valid || loading }}
          style={({ pressed }) => [
            styles.btn,
            (valid && !loading) ? styles.btnOn : styles.btnOff,
            valid && !loading && pressed && styles.btnPressed,
          ]}
        >
          <Text style={[styles.btnText, (!valid || loading) && styles.btnTextOff]}>
            {loading ? 'Sending...' : 'Send OTP'}
          </Text>
        </Pressable>

        <Text style={styles.terms}>
          By continuing, you agree to our{' '}
          <Text style={styles.link}>Terms of Service</Text> and{' '}
          <Text style={styles.link}>Privacy Policy</Text>.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  scroll: { flexGrow: 1, paddingHorizontal: 24 },

  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.6,
    color: colors.white,
  },
  sub: { fontSize: 15, lineHeight: 22, color: colors.lavender, marginTop: 8 },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
    marginTop: 32,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 58,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.white,
    paddingHorizontal: 16,
  },
  inputFocused: { borderColor: colors.accentYellow },
  inputError: { borderColor: colors.danger },
  cc: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.primaryDeep,
    marginRight: 10,
  },
  divider: {
    width: 1.5,
    height: 24,
    backgroundColor: '#D7CEE3',
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 18,
    fontWeight: '700',
    color: colors.primaryDeep,
    backgroundColor: 'transparent',
  },
  error: { fontSize: 13, fontWeight: '600', color: '#FFB3AD', marginTop: 8 },

  btn: {
    height: 56,
    borderRadius: 14,
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOn: { backgroundColor: colors.accentYellow },
  btnOff: { backgroundColor: 'rgba(255,255,255,0.16)' },
  btnPressed: { backgroundColor: colors.accent },
  btnText: { color: colors.primaryDeep, fontSize: 17, fontWeight: '800' },
  btnTextOff: { color: 'rgba(255,255,255,0.55)' },

  terms: {
    marginTop: 'auto',
    paddingTop: 32,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.lavender,
    textAlign: 'center',
  },
  link: { color: colors.accentYellow, fontWeight: '700' },
});
