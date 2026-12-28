import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import ReactNativeBiometrics from 'react-native-biometrics';
import { RootStackParamList } from '../../../navigation/types';
import { storage } from '../../../shared/services/storage';
import { hashPin } from '../../../shared/utils/hash';
import { colors } from '../../../theme';
import PinKeypad from '../../../shared/components/PinKeypad';

const PIN_LENGTH = 4;
const rnBiometrics = new ReactNativeBiometrics();

function LockIcon() {
  return (
    <View style={styles.lockWrap}>
      <Svg width={46} height={46} viewBox="0 0 24 24" fill="none">
        <Rect
          x={5}
          y={11}
          width={14}
          height={10}
          rx={3}
          fill={colors.accentYellow}
        />
        <Path
          d="M8 11V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V11"
          stroke={colors.accentYellow}
          strokeWidth={2.8}
          strokeLinecap="round"
        />
        <Circle cx={12} cy={16} r={1.5} fill={colors.primaryDeep} />
      </Svg>
    </View>
  );
}

function FingerprintIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C6.48 2 2 6.48 2 12c0 2.85 1.2 5.42 3.12 7.24l1.42-1.42A7.95 7.95 0 0 1 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8c0 2.21-.9 4.21-2.35 5.65l1.42 1.42A9.957 9.957 0 0 0 22 12c0-5.52-4.48-10-10-10zm0 4c-3.31 0-6 2.69-6 6 0 1.66.67 3.16 1.76 4.24l1.42-1.42A3.968 3.968 0 0 1 8 12c0-2.21 1.79-4 4-4s4 1.79 4 4c0 1.1-.45 2.1-1.17 2.83l1.41 1.42C17.33 15.16 18 13.66 18 12c0-3.31-2.69-6-6-6zm0 4c-1.1 0-2 .9-2 2 0 .55.22 1.05.59 1.41l1.41-1.41V12z"
        fill={colors.accentYellow}
      />
    </Svg>
  );
}

export default function LockScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const keySize = height < 700 ? 62 : 74;

  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [hasBiometrics, setHasBiometrics] = useState(false);

  useEffect(() => {
    (async () => {
      const enabled = await storage.isBiometricsEnabled();
      console.log('🔓 [LOCK SCREEN]: biometricsEnabled =', enabled);
      if (enabled) {
        const { available } = await rnBiometrics.isSensorAvailable();
        console.log('🔓 [LOCK SCREEN]: biometric sensor available =', available);
        setHasBiometrics(available);
        // Open the biometric prompt automatically; PIN keypad stays as the fallback
        if (available) triggerBiometrics();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerBiometrics = async () => {
    try {
      const { success } = await rnBiometrics.simplePrompt({
        promptMessage: 'Unlock Zoopp',
        cancelButtonText: 'Use PIN',
      });
      console.log('🔓 [LOCK SCREEN]: biometric result =', success ? 'SUCCESS' : 'CANCELLED/FAILED');
      if (success) {
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
      }
    } catch (e) {
      console.log('🔓 [LOCK SCREEN]: biometric error, falling back to PIN', e);
    }
  };

  const onComplete = async (enteredPin: string) => {
    setBusy(true);
    try {
      const storedHash = await storage.getMpinHash();
      const enteredHash = await hashPin(enteredPin);

      if (!storedHash || storedHash === enteredHash) {
        console.log('🔓 [LOCK SCREEN]: PIN correct, opening Home');
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
      } else {
        console.log('🔓 [LOCK SCREEN]: PIN incorrect');
        setError('Incorrect PIN. Please try again.');
        setTimeout(() => {
          setPin('');
          setBusy(false);
        }, 800);
      }
    } catch {
      setError('Authentication error. Try again.');
      setPin('');
      setBusy(false);
    }
  };

  const onDigit = (d: string) => {
    if (busy || pin.length >= PIN_LENGTH) return;
    const next = pin + d;
    setPin(next);
    setError(null);
    if (next.length === PIN_LENGTH) {
      onComplete(next);
    }
  };

  const onDelete = () => {
    if (busy) return;
    setPin((p) => p.slice(0, -1));
    setError(null);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <View style={[styles.center, { paddingTop: insets.top + 40 }]}>
        <LockIcon />
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.sub}>Enter your 4-digit PIN to continue</Text>

        <View style={styles.dots} accessibilityLabel={`${pin.length} digits entered`}>
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i < pin.length && styles.dotFilled,
                !!error && styles.dotError,
              ]}
            />
          ))}
        </View>

        <Text style={styles.error}>{error ?? ' '}</Text>

        {hasBiometrics && (
          <Pressable
            onPress={triggerBiometrics}
            accessibilityRole="button"
            accessibilityLabel="Unlock with Biometrics"
            style={({ pressed }) => [styles.bioBtn, pressed && styles.bioBtnPressed]}
          >
            <FingerprintIcon />
            <Text style={styles.bioBtnText}>Use Face ID / Fingerprint</Text>
          </Pressable>
        )}
      </View>

      <View style={[styles.padWrap, { paddingBottom: insets.bottom + 48 }]}>
        <PinKeypad
          onDigit={onDigit}
          onDelete={onDelete}
          keySize={keySize}
          disabled={busy}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  lockWrap: { alignItems: 'center', marginBottom: 20 },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  sub: { fontSize: 15, color: colors.lavender, marginTop: 8, textAlign: 'center' },
  dots: { flexDirection: 'row', gap: 18, marginTop: 28 },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  dotFilled: {
    backgroundColor: colors.accentYellow,
    borderColor: colors.accentYellow,
  },
  dotError: {
    borderColor: colors.danger,
    backgroundColor: colors.danger,
  },
  error: {
    height: 24,
    marginTop: 14,
    fontSize: 14,
    fontWeight: '600',
    color: '#FFB3AD',
    textAlign: 'center',
  },
  bioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 24,
    marginTop: 12,
  },
  bioBtnPressed: { backgroundColor: 'rgba(255,255,255,0.22)' },
  bioBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  padWrap: { paddingHorizontal: 24 },
});
