import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../navigation/types';
import { authApi } from '../api/auth.api';
import { storage } from '../../../shared/services/storage';
import { colors } from '../../../theme';

const CONSENT_VERSION = 'v1.2';

// Always on: needed to run the service
const REQUIRED = [
  {
    title: 'Service delivery',
    body: 'Processing your booking details, routes and billing information.',
  },
  {
    title: 'Trip tracking',
    body: 'Capturing temperature sensor readings and GPS location during your trips.',
  },
  {
    title: 'Statutory filing',
    body: 'Sharing e-way bill Part-A and Part-B details with GSTN.',
  },
];

function Toggle({ on }: { on: boolean }) {
  return (
    <View style={[styles.track, on && styles.trackOn]}>
      <View style={[styles.knob, on && styles.knobOn]} />
    </View>
  );
}

export default function PrivacyConsentScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const insets = useSafeAreaInsets();

  // Optional consents start OFF. Consent must be an active choice.
  const [whatsapp, setWhatsapp] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await authApi.getConsents();
        console.log('🔒 [GET /consents RESPONSE]:', JSON.stringify(res, null, 2));
        if (!active || !Array.isArray(res?.consents)) return;
        const wa = res.consents.find((c: any) => c.purpose === 'whatsapp');
        const mk = res.consents.find((c: any) => c.purpose === 'marketing');
        if (wa) setWhatsapp(Boolean(wa.granted));
        if (mk) setMarketing(Boolean(mk.granted));
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, []);

  const onAccept = async () => {
    const deviceId = await storage.getOrCreateDeviceId();
    const payload = {
      documentVersion: CONSENT_VERSION,
      termsAccepted: true,
      privacyNoticeAccepted: true,
      telemetryConsent: true,
      whatsappUpdates: whatsapp,
      marketingConsent: marketing,
      deviceId,
    };
    setSubmitting(true);
    setServerError(null);
    try {
      console.log('🔒 [PRIVACY CONSENT REQUEST]:', JSON.stringify(payload, null, 2));
      const res = await authApi.submitConsents(payload);
      console.log('✅ [PRIVACY CONSENT RESPONSE]:', JSON.stringify(res, null, 2));
      navigation.navigate('AppSecurity');
    } catch (e: any) {
      console.error('❌ [PRIVACY CONSENT ERROR]:', e);
      setServerError(e?.message || 'Failed to save consent. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16 }]}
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

        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          Your data, your choice
        </Text>
        <Text style={styles.sub}>
          Here is what we use your data for, and what is up to you. This follows
          the DPDP Act 2023.
        </Text>

        {/* Required */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Needed to run your shipments</Text>
          <View style={styles.pill}>
            <Text style={styles.pillText}>Always on</Text>
          </View>
        </View>
        <Text style={styles.sectionSub}>
          Required to book trucks, generate e-way bills and log temperatures.
          These cannot be turned off.
        </Text>

        <View style={styles.card}>
          {REQUIRED.map((item, i) => (
            <View key={item.title} style={[styles.row, i > 0 && styles.rowDivider]}>
              <View style={styles.squareBox}>
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M20 6L9 17L4 12"
                    stroke={colors.primaryDeep}
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.rowDesc}>{item.body}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Optional */}
        <View style={[styles.sectionHead, { marginTop: 32 }]}>
          <Text style={styles.sectionTitle}>Your choices</Text>
          <View style={styles.pill}>
            <Text style={styles.pillText}>Optional</Text>
          </View>
        </View>

        <View style={[styles.card, { marginTop: 12 }]}>
          <Pressable
            onPress={() => setWhatsapp((v) => !v)}
            accessibilityRole="switch"
            accessibilityState={{ checked: whatsapp }}
            accessibilityLabel="WhatsApp updates"
            style={styles.row}
          >
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>WhatsApp updates</Text>
              <Text style={styles.rowDesc}>
                Driver dispatch, temperature alerts and your delivery OTP on WhatsApp.
              </Text>
            </View>
            <Toggle on={whatsapp} />
          </Pressable>

          <Pressable
            onPress={() => setMarketing((v) => !v)}
            accessibilityRole="switch"
            accessibilityState={{ checked: marketing }}
            accessibilityLabel="Product updates and offers"
            style={[styles.row, styles.rowDivider]}
          >
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Product updates and offers</Text>
              <Text style={styles.rowDesc}>
                News about new features and cold-chain rate offers.
              </Text>
            </View>
            <Toggle on={marketing} />
          </Pressable>
        </View>
        <Text style={styles.note}>
          Turned something off? You will still get trip alerts in the app and by SMS.
        </Text>
      </ScrollView>

      {/* Sticky action */}
      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + (Platform.OS === 'ios' ? 8 : 20) },
        ]}
      >
        {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}
        <Pressable
          onPress={onAccept}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel="Accept and finish setup"
          style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
        >
          <Text style={styles.btnText}>
            {submitting ? 'Saving...' : 'Accept and finish setup'}
          </Text>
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
  scroll: { paddingHorizontal: 24, paddingBottom: 32 },
  serverError: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#FFB3AD',
    marginBottom: 10,
    textAlign: 'center',
  },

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
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.white,
  },
  sub: { fontSize: 15, lineHeight: 22, color: colors.lavender, marginTop: 10, maxWidth: 340 },

  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 32,
  },
  sectionTitle: { flex: 1, fontSize: 18, fontWeight: '800', color: colors.white, letterSpacing: -0.2 },
  sectionSub: { fontSize: 13.5, lineHeight: 20, color: colors.lavender, marginTop: 6 },
  pill: {
    flexShrink: 0,
    marginLeft: 12,
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  pillText: { fontSize: 11.5, fontWeight: '800', color: colors.white },

  card: {
    marginTop: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  rowDivider: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)' },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 15.5, fontWeight: '800', color: colors.white },
  rowDesc: { fontSize: 13.5, lineHeight: 20, color: colors.lavender, marginTop: 3 },

  squareBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: colors.accentYellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  // Toggle
  track: {
    width: 52,
    height: 30,
    borderRadius: 15,
    padding: 3,
    marginLeft: 14,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  trackOn: { backgroundColor: colors.accentYellow, justifyContent: 'flex-end' },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white },
  knobOn: { backgroundColor: colors.primaryDeep },

  note: { fontSize: 12.5, lineHeight: 18, color: colors.lavender, marginTop: 12 },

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