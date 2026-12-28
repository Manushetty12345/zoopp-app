/**
 * features/shipments/screens/RateTripScreen.tsx
 * Screen 15 API 5: Rate Trip & Driver Hygiene (★★★★★)
 * Strictly aligned with cutomerapilist.md Screen 15 API 5
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { trackingApi } from '../api/tracking.api';
import { bookingApi } from '../../booking/api/booking.api';

const C = {
  primary: '#6F03A6',
  primaryDeep: '#2A0245',
  primaryLight: 'rgba(111,3,166,0.08)',
  yellow: '#FFD400',
  white: '#FFFFFF',
  canvas: '#F7F3FA',
  ink: '#1F0A2E',
  muted: '#7A6A88',
  border: '#E8DDF0',
  green: '#059669',
  greenLight: '#D1FAE5',
};

const zoopLogo = require('../../../assets/images/zoopp.png');

function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18l-6-6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const TAG_OPTIONS = [
  { id: 'temp_maintained_perfectly', label: 'Temp Maintained' },
  { id: 'clean_odour_free_reefer', label: 'Clean & Odour-Free Reefer' },
  { id: 'prompt_otp_handover', label: 'Fast Handover' },
  { id: 'polite_driver', label: 'Courteous Driver' },
  { id: 'dock_on_time', label: 'On Time' },
];

const HYGIENE_GRADE_META: Record<string, { label: string; bg: string; color: string; border: string }> = {
  grade_a: {
    label: 'Grade A · Immaculate & Odourless',
    bg: '#ECFDF5',
    color: '#047857',
    border: '#A7F3D0',
  },
  grade_b: {
    label: 'Grade B · Acceptable Sanitation',
    bg: '#FEF3C7',
    color: '#B45309',
    border: '#FDE68A',
  },
  grade_c: {
    label: 'Grade C · Requires Cleaning',
    bg: '#FEE2E2',
    color: '#B91C1C',
    border: '#FECACA',
  },
};

const getHygieneMeta = (rawGrade?: string | null) => {
  const key = String(rawGrade || '').trim().toLowerCase();
  if (HYGIENE_GRADE_META[key]) return HYGIENE_GRADE_META[key];
  const formatted = key
    .replace(/^grade_/, 'Grade ')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    label: formatted || 'Inspected',
    bg: '#FEF3C7',
    color: '#92400E',
    border: '#FDE68A',
  };
};

const formatRatingTag = (tag: string) => {
  const match = TAG_OPTIONS.find((t) => t.id === tag);
  return match
    ? match.label
    : tag.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

const STAR_LABELS: Record<number, string> = {
  1: 'Needs Improvement',
  2: 'Fair Experience',
  3: 'Good Delivery',
  4: 'Very Good',
  5: 'Outstanding!',
};

export default function RateTripScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const bookingId = route.params?.bookingId || '';
  const existingRating = route.params?.existingRating || null;
  const isAlreadyRated = Boolean(existingRating && existingRating.ratingStars);

  const [bookingRef, setBookingRef] = useState<string>('');
  const [driverName, setDriverName] = useState<string>('');
  const [ratingStars, setRatingStars] = useState<number>(0);
  const [hygieneGrade, setHygieneGrade] = useState<'grade_a' | 'grade_b' | 'grade_c'>('grade_a');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    bookingApi
      .getBookingConfirmation(bookingId)
      .then((res: any) => {
        if (res?.bookingNumber) setBookingRef(res.bookingNumber);
        if (res?.driver?.name) setDriverName(res.driver.name);
      })
      .catch(() => {});
  }, [bookingId]);

  const toggleTag = (id: string) => {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  };

  const handleSubmit = async () => {
    if (ratingStars < 1) {
      Alert.alert('Select Rating', 'Please tap 1 to 5 stars to rate this delivery.');
      return;
    }
    try {
      setSubmitting(true);
      await trackingApi.rateTrip(bookingId, {
        ratingStars,
        hygieneGradeObserved: hygieneGrade,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        feedback: feedback.trim() || undefined,
      });
      Alert.alert(
        'Rating Submitted ✓',
        'Thank you for rating! Your feedback has been saved.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (e: any) {
      Alert.alert('Rating Failed', e?.message || 'Could not submit trip rating.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={ss.screen}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      {/* Header */}
      <View style={[ss.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <View style={ss.headerLeft}>
          <TouchableOpacity style={ss.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.75}>
            <ChevronLeft color={C.white} />
          </TouchableOpacity>
          <Text style={ss.headerTitle}>Rate Trip</Text>
        </View>
      </View>

      <ScrollView style={ss.scroll} contentContainerStyle={ss.content} showsVerticalScrollIndicator={false}>
        {isAlreadyRated ? (
          <>
            <View style={ss.alreadyBanner}>
              <View style={ss.alreadyBannerIcon}>
                <Text style={ss.alreadyBannerCheck}>✓</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={ss.alreadyBannerTitle}>Already Rated</Text>
                <Text style={ss.alreadyBannerSub}>
                  You have already submitted your rating and feedback for this trip.
                </Text>
              </View>
            </View>

            <View style={ss.ratedHeroCard}>
              <View style={ss.driverRow}>
                <View style={ss.driverAvatar}>
                  <Text style={ss.driverAvatarText}>
                    {(driverName || 'Z').charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={ss.driverLabel}>Verified reefer partner</Text>
                  <Text style={ss.cardTitle}>
                    {driverName ? `Delivery by ${driverName}` : 'Your Submitted Trip Rating'}
                  </Text>
                </View>
              </View>

              <View style={ss.ratedStarsBox}>
                <View style={ss.ratedStarsPill}>
                  <Text style={ss.ratedStarsText}>
                    {'★'.repeat(existingRating.ratingStars)}
                    {'☆'.repeat(Math.max(0, 5 - existingRating.ratingStars))}
                  </Text>
                </View>
                <Text style={ss.ratedScoreText}>
                  {existingRating.ratingStars}.0
                  <Text style={ss.ratedScoreMax}> / 5 · {STAR_LABELS[existingRating.ratingStars] || 'Rated'}</Text>
                </Text>
              </View>
            </View>

            {!!existingRating.hygieneGradeObserved && (() => {
              const hygieneMeta = getHygieneMeta(existingRating.hygieneGradeObserved);
              return (
                <View style={ss.card}>
                  <Text style={ss.ratedSectionLabel}>Reefer hygiene</Text>
                  <View
                    style={[
                      ss.ratedGradePill,
                      { backgroundColor: hygieneMeta.bg, borderColor: hygieneMeta.border },
                    ]}
                  >
                    <View style={[ss.ratedGradeDot, { backgroundColor: hygieneMeta.color }]} />
                    <Text style={[ss.ratedGradeText, { color: hygieneMeta.color }]}>
                      {hygieneMeta.label}
                    </Text>
                  </View>
                </View>
              );
            })()}

            {Array.isArray(existingRating.tags) && existingRating.tags.length > 0 && (
              <View style={ss.card}>
                <Text style={ss.ratedSectionLabel}>TAGS</Text>
                <View style={ss.tagsGrid}>
                  {existingRating.tags.map((t: string) => (
                    <View key={t} style={ss.ratedTagChip}>
                      <Text style={ss.ratedTagChipText}>✓ {formatRatingTag(t)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {!!existingRating.feedback && (
              <View style={ss.card}>
                <Text style={ss.ratedSectionLabel}>Description</Text>
                <View style={ss.ratedFeedbackBox}>
                  <Text style={ss.ratedFeedbackText}>"{existingRating.feedback}"</Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={ss.backHomeBtn}
              onPress={() => navigation.goBack()}
              activeOpacity={0.85}
            >
              <Text style={ss.backHomeBtnText}>Back to Shipments</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
        {/* Rating Hero Card */}
        <View style={ss.heroCard}>
          <View style={ss.driverRow}>
            <View style={ss.driverAvatar}>
              <Text style={ss.driverAvatarText}>
                {(driverName || 'Z').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={ss.driverLabel}>
                {bookingRef ? `BOOKING ${bookingRef}` : 'COLD-CHAIN DELIVERY'}
              </Text>
              <Text style={ss.cardTitle}>
                {driverName ? `Rate Delivery by ${driverName}` : 'How was your delivery?'}
              </Text>
            </View>
          </View>
          <Text style={ss.cardSub}>
            Tap a star below to rate punctuality, temperature control, and service.
          </Text>

          {/* Stars Row */}
          <View style={ss.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= ratingStars;
              return (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRatingStars(star)}
                  activeOpacity={0.75}
                  style={[ss.starBtn, active && ss.starBtnActive]}
                >
                  <Text style={[ss.starText, active && ss.starSelected]}>★</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={ss.starLabelPill}>
            <Text style={ss.starCountLabel}>
              {ratingStars > 0
                ? `${ratingStars}.0 / 5 · ${STAR_LABELS[ratingStars] || ''}`
                : 'Tap stars to rate'}
            </Text>
          </View>
        </View>

        {ratingStars > 0 && (
          <>
            {/* Vehicle Hygiene Audit */}
            <View style={ss.card}>
              <Text style={ss.ratedSectionLabel}>Reefer chamber hygiene</Text>
              <Text style={ss.cardSub}>Select observed container cleanliness</Text>

              <View style={ss.hygieneRow}>
                {[
                  { id: 'grade_a', badge: 'A', label: 'Grade A', desc: 'Immaculate & Odourless', accent: '#059669', bg: '#ECFDF5', border: '#6EE7B7' },
                  { id: 'grade_b', badge: 'B', label: 'Grade B', desc: 'Acceptable Sanitation', accent: '#D97706', bg: '#FFFBEB', border: '#FCD34D' },
                  { id: 'grade_c', badge: 'C', label: 'Grade C', desc: 'Requires Cleaning', accent: '#DC2626', bg: '#FEF2F2', border: '#FCA5A5' },
                ].map((g) => {
                  const isActive = hygieneGrade === g.id;
                  return (
                    <TouchableOpacity
                      key={g.id}
                      style={[
                        ss.hygieneTile,
                        isActive && { borderColor: g.border, backgroundColor: g.bg },
                      ]}
                      onPress={() => setHygieneGrade(g.id as any)}
                      activeOpacity={0.8}
                    >
                      <View
                        style={[
                          ss.hygieneBadgeCircle,
                          { backgroundColor: isActive ? g.accent : '#E2E8F0' },
                        ]}
                      >
                        <Text style={[ss.hygieneBadgeText, isActive && { color: C.white }]}>
                          {g.badge}
                        </Text>
                      </View>
                      <Text style={[ss.hygieneLabel, isActive && { color: g.accent }]}>
                        {g.label}
                      </Text>
                      <Text style={ss.hygieneDesc}>{g.desc}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Delivery Highlights (Tags) */}
            <View style={ss.card}>
              <Text style={ss.ratedSectionLabel}>Delivery highlights (optional)</Text>
              <View style={ss.tagsGrid}>
                {TAG_OPTIONS.map((t) => {
                  const isSelected = selectedTags.includes(t.id);
                  return (
                    <TouchableOpacity
                      key={t.id}
                      style={[ss.tagChip, isSelected && ss.tagChipActive]}
                      onPress={() => toggleTag(t.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={[ss.tagChipText, isSelected && ss.tagChipTextActive]}>
                        {isSelected ? '✓ ' : '+ '}
                        {t.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Written Feedback */}
            <View style={ss.card}>
              <View style={ss.feedbackHeaderRow}>
                <Text style={ss.ratedSectionLabel}>Description &amp; remarks (optional)</Text>
                <Text style={ss.charCount}>{feedback.length}/250</Text>
              </View>
              <TextInput
                style={ss.feedbackInput}
                value={feedback}
                onChangeText={(txt) => setFeedback(txt.slice(0, 250))}
                placeholder="Share comments on temperature control, driver courtesy, dock handling..."
                placeholderTextColor="#94A3B8"
                multiline
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={ss.submitBtn}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.85}
            >
              <Text style={ss.submitBtnText}>
                {submitting ? 'Submitting...' : 'Submit Trip Rating'}
              </Text>
            </TouchableOpacity>
          </>
        )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const ss = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.canvas },
  header: {
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '900', color: C.white },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 42 },

  heroCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  driverAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.primaryLight,
    borderWidth: 1.5,
    borderColor: 'rgba(111,3,166,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverAvatarText: {
    fontSize: 18,
    fontWeight: '900',
    color: C.primary,
  },
  driverLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: C.primary,
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  bookingTag: { fontSize: 9.5, fontWeight: '800', color: C.primary, letterSpacing: 0.2, marginBottom: 4 },
  cardTitle: { fontSize: 15.5, fontWeight: '800', color: C.ink },
  cardSub: { fontSize: 12, color: C.muted, marginTop: 2, marginBottom: 14, lineHeight: 17 },

  starsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginVertical: 6 },
  starBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  starBtnActive: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
  },
  starText: { fontSize: 28, color: '#CBD5E1' },
  starSelected: { color: '#F59E0B' },
  starLabelPill: {
    alignSelf: 'center',
    marginTop: 10,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  starCountLabel: { textAlign: 'center', fontSize: 12, fontWeight: '800', color: C.ink },

  hygieneRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
  hygieneTile: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  hygieneTileActive: { borderColor: C.green, backgroundColor: C.greenLight },
  hygieneBadgeCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  hygieneBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: C.ink,
  },
  hygieneLabel: { fontSize: 12.5, fontWeight: '800', color: C.ink },
  hygieneLabelActive: { color: C.green },
  hygieneDesc: { fontSize: 9.5, color: C.muted, textAlign: 'center', marginTop: 3, lineHeight: 13 },

  tagsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#F8FAFC',
  },
  tagChipActive: { borderColor: C.primary, backgroundColor: C.primaryLight },
  tagChipText: { fontSize: 12, fontWeight: '700', color: C.muted },
  tagChipTextActive: { color: C.primary },

  feedbackHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  charCount: {
    fontSize: 11,
    fontWeight: '600',
    color: C.muted,
  },
  feedbackInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 12,
    height: 92,
    textAlignVertical: 'top',
    fontSize: 12.5,
    color: C.ink,
  },

  submitBtn: {
    backgroundColor: C.yellow,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    shadowColor: '#92400E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 3,
  },
  submitBtnText: { fontSize: 15, fontWeight: '900', color: C.primaryDeep },

  alreadyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  alreadyBannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alreadyBannerCheck: {
    fontSize: 18,
    fontWeight: '900',
    color: C.white,
  },
  alreadyBannerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#065F46',
  },
  alreadyBannerSub: {
    fontSize: 12,
    color: '#047857',
    marginTop: 2,
    lineHeight: 16,
  },
  ratedHeroCard: {
    backgroundColor: '#FFFDF7',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 18,
    marginBottom: 14,
    shadowColor: '#92400E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  ratedStarsBox: {
    marginTop: 8,
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#FEF3C7',
  },
  ratedStarsPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  ratedStarsText: {
    fontSize: 28,
    color: '#D97706',
    letterSpacing: 4,
  },
  ratedScoreText: {
    fontSize: 18,
    fontWeight: '900',
    color: C.ink,
  },
  ratedScoreMax: {
    fontSize: 13,
    fontWeight: '600',
    color: C.muted,
  },
  ratedSectionLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.2,
    marginBottom: 10,
  },
  ratedGradePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  ratedGradeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ratedGradeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  ratedTagChip: {
    backgroundColor: '#FFFDF7',
    borderWidth: 1,
    borderColor: '#FCD34D',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  ratedTagChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#78350F',
  },
  ratedFeedbackBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  ratedFeedbackText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: C.ink,
    lineHeight: 19,
  },
  backHomeBtn: {
    backgroundColor: C.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  backHomeBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: C.white,
  },
});
