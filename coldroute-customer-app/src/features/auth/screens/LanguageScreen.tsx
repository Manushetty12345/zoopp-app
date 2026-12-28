import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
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
import { useAuth } from '../store/authStore';
import i18n from '../../../i18n';
import { colors } from '../../../theme';

type Language = {
  id: string; // matches the file name in src/i18n (en.json, hi.json, ...)
  glyph: string; // big letter shown on the card
  native: string;
  english: string;
  greeting: string; // live preview at the top
  available: boolean; // set true once its i18n file exists
};

const LANGUAGES: Language[] = [
  { id: 'en', glyph: 'Aa', native: 'English', english: 'English', greeting: 'Hello', available: true },
  { id: 'hi', glyph: 'अ', native: 'हिन्दी', english: 'Hindi', greeting: 'नमस्ते', available: true },
  { id: 'kn', glyph: 'ಕ', native: 'ಕನ್ನಡ', english: 'Kannada', greeting: 'ನಮಸ್ಕಾರ', available: true },
  { id: 'te', glyph: 'తె', native: 'తెలుగు', english: 'Telugu', greeting: 'నమస్కారం', available: false },
  { id: 'ta', glyph: 'த', native: 'தமிழ்', english: 'Tamil', greeting: 'வணக்கம்', available: false },
  { id: 'ml', glyph: 'മ', native: 'മലയാളം', english: 'Malayalam', greeting: 'നമസ്കാരം', available: false },
  { id: 'mr', glyph: 'म', native: 'मराठी', english: 'Marathi', greeting: 'नमस्कार', available: false },
  { id: 'gu', glyph: 'ગ', native: 'ગુજરાતી', english: 'Gujarati', greeting: 'નમસ્તે', available: false },
  { id: 'bn', glyph: 'অ', native: 'বাংলা', english: 'Bengali', greeting: 'নমস্কার', available: false },
  { id: 'pa', glyph: 'ਪ', native: 'ਪੰਜਾਬੀ', english: 'Punjabi', greeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', available: false },
];

const GAP = 12;
const H_PADDING = 24;

export default function LanguageScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { setLanguage } = useAuth();

  const [selectedId, setSelectedId] = useState('en');
  const selected = LANGUAGES.find((l) => l.id === selectedId) ?? LANGUAGES[0];

  const cardWidth = (width - H_PADDING * 2 - GAP) / 2;

  const onContinue = async () => {
    // Save language and switch i18n
    await setLanguage(selected.id);
    await i18n.changeLanguage(selected.id);
    navigation.navigate('BusinessKyc');
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Live greeting preview */}
        <Text style={styles.greeting}>{selected.greeting}</Text>
        <Text style={styles.title}>Choose your language</Text>
        <Text style={styles.sub}>
          Pick the language you are most comfortable with. You can change it
          later in Settings.
        </Text>

        {/* Language cards */}
        <View style={styles.grid}>
          {LANGUAGES.map((lang) => {
            const isSelected = lang.id === selectedId;
            return (
              <Pressable
                key={lang.id}
                disabled={!lang.available}
                onPress={() => setSelectedId(lang.id)}
                accessibilityRole="button"
                accessibilityLabel={`${lang.english}${lang.available ? '' : ', coming soon'}`}
                accessibilityState={{ selected: isSelected, disabled: !lang.available }}
                style={[
                  styles.card,
                  { width: cardWidth },
                  isSelected && styles.cardSelected,
                  !lang.available && styles.cardDisabled,
                ]}
              >
                <View style={styles.cardTop}>
                  <Text style={[styles.glyph, isSelected && styles.glyphSelected]}>
                    {lang.glyph}
                  </Text>
                  {isSelected && (
                    <View style={styles.check}>
                      <Text style={styles.checkText}>{'\u2713'}</Text>
                    </View>
                  )}
                  {!lang.available && (
                    <View style={styles.soon}>
                      <Text style={styles.soonText}>Soon</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.native, isSelected && styles.nativeSelected]}>
                  {lang.native}
                </Text>
                <Text style={[styles.english, isSelected && styles.englishSelected]}>
                  {lang.english}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Sticky action */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + (Platform.OS === 'ios' ? 8 : 20) }]}>
        <Pressable
          onPress={onContinue}
          accessibilityRole="button"
          accessibilityLabel={`Continue in ${selected.english}`}
          style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
        >
          <Text style={styles.btnText}>Continue in {selected.english}</Text>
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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  scroll: { paddingHorizontal: H_PADDING, paddingBottom: 24 },

  greeting: {
    fontSize: 44,
    lineHeight: 54,
    fontWeight: '800',
    color: colors.accentYellow,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.6,
    color: colors.white,
    marginTop: 4,
  },
  sub: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.lavender,
    marginTop: 8,
    maxWidth: 340,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
    marginTop: 28,
  },
  card: {
    minHeight: 128,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: 'rgba(255,255,255,0.14)',
    padding: 16,
    justifyContent: 'space-between',
  },
  cardSelected: {
    backgroundColor: colors.white,
    borderColor: colors.accentYellow,
  },
  cardDisabled: { opacity: 0.45 },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  glyph: {
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '800',
    color: colors.white,
  },
  glyphSelected: { color: colors.primary },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  soon: {
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  soonText: { color: colors.white, fontSize: 11, fontWeight: '700' },

  native: { fontSize: 17, fontWeight: '800', color: colors.white, marginTop: 10 },
  nativeSelected: { color: colors.primaryDeep },
  english: { fontSize: 13, color: colors.lavender, marginTop: 2 },
  englishSelected: { color: colors.textMuted },

  footer: {
    paddingHorizontal: H_PADDING,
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