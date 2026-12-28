import React, { useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../navigation/types';
import { colors } from '../../../theme';
import {
  ProofIllustration,
  TemperatureIllustration,
  TruckIllustration,
} from '../components/IntroIllustrations';

type Slide = {
  id: string;
  title: string;
  description: string;
  bg: string;
  fg: string; // headline, brand, progress
  sub: string; // description text
  btnBg: string;
  btnFg: string;
  statusBar: 'light-content' | 'dark-content';
  Illustration: React.ComponentType<{ width: number }>;
};

const SLIDES: Slide[] = [
  {
    id: 'book',
    title: 'Book Reefer Trucks\nin 60 Seconds.',
    description:
      'Choose route, cargo and temperature setpoint. Get instant verified refrigerated trucks with live dispatch.',
    bg: colors.primary,
    fg: colors.white,
    sub: colors.lavender,
    btnBg: colors.accentYellow,
    btnFg: colors.primaryDeep,
    statusBar: 'light-content',
    Illustration: TruckIllustration,
  },
  {
    id: 'track',
    title: 'Live Temperature\n& GPS Tracking.',
    description:
      'Monitor compartment temperature in real time and track vehicle route live, with instant alerts if temperature deviates.',
    bg: colors.primary,
    fg: colors.white,
    sub: colors.lavender,
    btnBg: colors.accentYellow,
    btnFg: colors.primaryDeep,
    statusBar: 'light-content',
    Illustration: TemperatureIllustration,
  },
  {
    id: 'proof',
    title: 'Verified Delivery\n& Cold Proof.',
    description:
      'Secure OTP confirmation with digital handover temperature recorded at delivery, ensuring 100% verified cold-chain integrity.',
    bg: colors.primary,
    fg: colors.white,
    sub: colors.lavender,
    btnBg: colors.accentYellow,
    btnFg: colors.primaryDeep,
    statusBar: 'light-content',
    Illustration: ProofIllustration,
  },
];

function ArrowRightIcon({ color = '#FFFFFF', size = 22 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12H19M19 12L12 5M19 12L12 19"
        stroke={color}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function IntroScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const active = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== index && i >= 0 && i < SLIDES.length) setIndex(i);
  };

  const goLogin = () => navigation.replace('Login');

  const onNext = () => {
    if (isLast) return goLogin();
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  const illustrationWidth = Math.min(width - 40, 360);

  return (
    <View style={[styles.root, { backgroundColor: active.bg }]}>
      <StatusBar barStyle={active.statusBar} backgroundColor={active.bg} />

      {/* Full-screen colour pages */}
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.id}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View
            style={{
              width,
              height,
              backgroundColor: item.bg,
              paddingTop: insets.top + 84,
              paddingBottom: insets.bottom + 110,
              paddingHorizontal: 24,
            }}
          >
            <View style={styles.art}>
              <item.Illustration width={illustrationWidth} />
            </View>

            <Text style={[styles.title, { color: item.fg }]}>{item.title}</Text>
            <Text style={[styles.desc, { color: item.sub }]}>{item.description}</Text>
          </View>
        )}
      />

      {/* Top overlay: brand, skip button */}
      <View style={[styles.top, { paddingTop: insets.top + 4 }]} pointerEvents="box-none">
        <View style={styles.topRow}>
          <Text style={[styles.brand, { color: active.fg }]}>zoopp</Text>
          {!isLast && (
            <Pressable
              onPress={goLogin}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Skip intro"
              style={({ pressed }) => [
                styles.skipBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={[styles.skip, { color: active.fg }]}>Skip</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Bottom overlay: counter + action */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 18 }]} pointerEvents="box-none">
        <Text style={{ color: active.fg }}>
          <Text style={styles.counterBig}>{`0${index + 1}`}</Text>
          <Text style={styles.counterSmall}>{`/0${SLIDES.length}`}</Text>
        </Text>

        <Pressable
          onPress={onNext}
          accessibilityRole="button"
          accessibilityLabel={isLast ? 'Get started' : 'Next slide'}
          style={({ pressed }) => [
            styles.btn,
            isLast ? styles.btnWide : styles.btnRound,
            { backgroundColor: active.btnBg },
            pressed && styles.btnPressed,
          ]}
        >
          {isLast && <Text style={[styles.btnText, { color: active.btnFg }]}>Get started</Text>}
          <ArrowRightIcon color={active.btnFg} size={isLast ? 18 : 20} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  art: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 36,
    lineHeight: 41,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 8,
  },
  desc: {
    fontSize: 16,
    lineHeight: 24,
    marginTop: 12,
    maxWidth: 340,
  },

  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
  },
  progress: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 0, // moved higher up
  },
  brand: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  btnPressed: { opacity: 0.7 },
  skip: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },

  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterBig: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  counterSmall: { fontSize: 15, fontWeight: '700', opacity: 0.55 },

  btn: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
  },
  btnRound: { width: 50, borderRadius: 25 },
  btnWide: { paddingHorizontal: 22, borderRadius: 25 },

  btnText: { fontSize: 16, fontWeight: '800' },
});