import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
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
import { AuthStackParamList } from '../../../navigation/types';
import { useAuth } from '../store/authStore';
import { hashPin } from '../../../shared/utils/hash';
import { colors } from '../../../theme';
import PinKeypad from '../../../shared/components/PinKeypad';
import Toggle from '../../../shared/components/Toggle';

const PIN_LENGTH = 4;

type Stage = 'create' | 'confirm' | 'done';

/** Clean SVG padlock icon in brand accent yellow. */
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

export default function AppSecurityScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { setMpin, setBiometrics, setOnboardingComplete } = useAuth();
  const keySize = height < 700 ? 62 : 74;

  const [stage, setStage] = useState<Stage>('create');
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [biometric, setBiometric] = useState(false);
  const [busy, setBusy] = useState(false);

  // Clear pending timers if the screen closes
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const onComplete = (value: string) => {
    setBusy(true);

    if (stage === 'create') {
      later(() => {
        setFirstPin(value);
        setPin('');
        setStage('confirm');
        setBusy(false);
      }, 200);
      return;
    }

    // confirm
    if (value === firstPin) {
      later(() => {
        setStage('done');
        setBusy(false);
      }, 200);
    } else {
      setError('PINs do not match. Try again.');
      later(() => {
        setPin('');
        setBusy(false);
      }, 1000);
    }
  };

  const onDigit = (d: string) => {
    if (busy || pin.length >= PIN_LENGTH) return;
    const next = pin + d;
    setPin(next);
    setError(null);
    if (next.length === PIN_LENGTH) onComplete(next);
  };

  const onDelete = () => {
    if (busy) return;
    setPin((p) => p.slice(0, -1));
    setError(null);
  };

  const startOver = () => {
    setStage('create');
    setFirstPin('');
    setPin('');
    setError(null);
  };

  const finish = async (appLockOn: boolean) => {
    console.log('🔐 [APP SECURITY SAVE]:', JSON.stringify({
      appLockOn,
      mpinSet: Boolean(appLockOn && firstPin),
      biometricsEnabled: appLockOn ? biometric : false,
    }, null, 2));
    if (appLockOn && firstPin) {
      const pinHash = await hashPin(firstPin);
      await setMpin(pinHash);
      await setBiometrics(biometric);
    }
    await setOnboardingComplete();
    console.log('✅ [APP SECURITY COMPLETE]: Onboarding finished, navigating to Main (HomeScreen)');
    navigation.reset({ index: 0, routes: [{ name: 'Main' as any }] });
  };

  // ---------- Done ----------
  if (stage === 'done') {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

        <View style={[styles.doneBody, { paddingTop: insets.top + 80 }]}>
          <View style={styles.successBadge}>
            <Svg width={36} height={36} viewBox="0 0 24 24" fill="none">
              <Path
                d="M20 6L9 17L4 12"
                stroke="#FFFFFF"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
          <Text style={styles.title}>App lock is on</Text>
          <Text style={styles.sub}>
            Next time you open Zoopp, enter your PIN to continue.
          </Text>

          <Pressable
            onPress={() => setBiometric((v) => !v)}
            accessibilityRole="switch"
            accessibilityState={{ checked: biometric }}
            accessibilityLabel="Unlock with fingerprint or face"
            style={styles.bioCard}
          >
            <View style={styles.bioText}>
              <Text style={styles.bioTitle}>Unlock with fingerprint or face</Text>
              <Text style={styles.bioDesc}>
                Faster than typing. Your PIN still works as a backup.
              </Text>
            </View>
            <Toggle on={biometric} />
          </Pressable>
        </View>

        <View
          style={[
            styles.footer,
            { paddingBottom: insets.bottom + (Platform.OS === 'ios' ? 8 : 20) },
          ]}
        >
          <Pressable
            onPress={() => finish(true)}
            accessibilityRole="button"
            accessibilityLabel="Finish setup"
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
          >
            <Text style={styles.btnText}>Finish setup</Text>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Path
                d="M5 12H19M19 12L12 5M19 12L12 19"
                stroke={colors.primaryDeep}
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        </View>
      </View>
    );
  }

  // ---------- Create / Confirm ----------
  const isConfirm = stage === 'confirm';
  const dotColor = error ? colors.danger : colors.accentYellow;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <View style={[styles.top, { paddingTop: insets.top + 16 }]}>
        <View style={styles.topRow}>
          {isConfirm ? (
            <Pressable
              onPress={startOver}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Start over"
              style={({ pressed }) => [styles.startOverBtn, pressed && styles.btnPressed]}
            >
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M19 12H5M5 12L12 19M5 12L12 5"
                  stroke="#FFFFFF"
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
              <Text style={styles.startOverText}>Start over</Text>
            </Pressable>
          ) : (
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
          )}
        </View>

        <View style={styles.center}>
          <LockIcon />
          <Text style={styles.title}>
            {isConfirm ? 'Confirm your PIN' : 'Create your PIN'}
          </Text>
          <Text style={[styles.sub, styles.subCenter]}>
            {isConfirm
              ? 'Enter the same 4 digits again.'
              : 'It protects your bookings, invoices and documents if your phone is shared.'}
          </Text>

          {/* PIN dots */}
          <View style={styles.dots} accessibilityLabel={`${pin.length} of ${PIN_LENGTH} digits entered`}>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i < pin.length && { backgroundColor: dotColor, borderColor: dotColor },
                ]}
              />
            ))}
          </View>

          <Text style={styles.error}>{error ?? ' '}</Text>
        </View>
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

  top: { flex: 1, paddingHorizontal: 24 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  startOverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  startOverText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.2,
  },
  topLink: { fontSize: 13, fontWeight: '700', color: colors.accentYellow },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Lock icon
  lockWrap: { alignItems: 'center', marginBottom: 20 },

  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.6,
    color: colors.white,
    textAlign: 'center',
  },
  sub: { fontSize: 15, lineHeight: 22, color: colors.lavender, marginTop: 8, maxWidth: 320 },
  subCenter: { textAlign: 'center' },

  dots: { flexDirection: 'row', gap: 18, marginTop: 24 },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  error: {
    height: 20,
    marginTop: 12,
    fontSize: 13.5,
    fontWeight: '600',
    color: '#FFB3AD',
  },

  padWrap: { paddingHorizontal: 24 },

  // Done
  doneBody: { flex: 1, paddingHorizontal: 24, alignItems: 'center' },
  successBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  bioCard: {
    marginTop: 36,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 18,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  bioText: { flex: 1, marginRight: 14 },
  bioTitle: { fontSize: 15.5, fontWeight: '800', color: colors.white },
  bioDesc: { fontSize: 13.5, lineHeight: 20, color: colors.lavender, marginTop: 3 },

  footer: {
    paddingHorizontal: 24,
    paddingTop: 14,
    backgroundColor: colors.primary,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  btn: {
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.accentYellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  btnPressed: { backgroundColor: colors.accent },
  btnText: { color: colors.primaryDeep, fontSize: 17, fontWeight: '800' },
});