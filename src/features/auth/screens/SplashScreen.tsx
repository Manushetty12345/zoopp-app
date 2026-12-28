import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { storage } from '../../../shared/services/storage';
import { colors } from '../../../theme';
import i18n from '../../../i18n';

const logo = require('../../../assets/images/zoopp.png');
const SPLASH_DURATION = 2800;

export default function SplashScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width } = useWindowDimensions();
  const logoSize = Math.min(width * 0.88, 360);

  useEffect(() => {
    const timer = setTimeout(() => {
      bootstrap();
    }, SPLASH_DURATION);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function bootstrap() {
    try {
      // 1. Restore saved language
      const lang = await storage.getLanguage();
      if (lang) await i18n.changeLanguage(lang);

      // 2. Check session
      const [accessToken, onboardingComplete, mpinHash] = await Promise.all([
        storage.getAccessToken(),
        storage.isOnboardingComplete(),
        storage.getMpinHash(),
      ]);

      // Not logged in → go to Auth
      if (!accessToken || !onboardingComplete) {
        navigation.replace('Auth');
        return;
      }

      // Logged in → Lock screen handles biometric first, then PIN fallback.
      // No lock set → straight to Main.
      if (mpinHash) {
        navigation.replace('Lock');
      } else {
        navigation.replace('Main');
      }
    } catch {
      navigation.replace('Auth');
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <View style={styles.center}>
        <Image
          source={logo}
          resizeMode="contain"
          style={{ width: logoSize, height: logoSize }}
        />

        <View style={styles.textBlock}>
          <Text style={styles.title}>Book Cold. Track Live.</Text>
          <Text style={styles.subtitle}>
            Refrigerated Reefer Trucks Across India
          </Text>
        </View>
      </View>

      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={colors.accentYellow} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateY: -40 }],
    width: '100%',
    paddingHorizontal: 20,
  },
  textBlock: {
    alignItems: 'center',
    marginTop: 12,
  },
  title: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.lavender,
    fontSize: 13,
    fontWeight: '500',
    marginTop: 6,
    letterSpacing: 0.2,
    textAlign: 'center',
    opacity: 0.9,
  },
  loaderWrap: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 64 : 48,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
