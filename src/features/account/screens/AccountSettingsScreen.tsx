/**
 * features/account/screens/AccountSettingsScreen.tsx
 * Screen 19: My Account — Clean Executive Shipper Profile & KYC
 * 100% Dynamic via /customer/account & /customer/profile
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
  Alert,
  TextInput,
  ActivityIndicator,
  Linking,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { accountApi } from '../api/account.api';
import { authApi } from '../../auth/api/auth.api';
import { useAuth } from '../../auth/store/authStore';

const C = {
  primary: '#6F03A6',      // Zoopp Brand Purple (matches header)
  accent: '#6F03A6',       // Unified Zoopp Purple accent
  accentSoft: '#F5ECFC',   // Soft Lavender tint
  accentBorder: '#E9D5FF',
  gold: '#FFD400',         // Zoopp Gold accent
  yellow: '#FFD400',
  white: '#FFFFFF',
  canvas: '#F3F5F9',       // Crisp light canvas
  ink: '#0F172A',
  inkSoft: '#334155',
  muted: '#64748B',
  border: '#E2E8F0',
  green: '#059669',
  greenBg: '#ECFDF5',
  greenBorder: '#A7F3D0',
  teal: '#0D9488',
  tealBg: '#F0FDFA',
  tealBorder: '#99F6E4',
  amber: '#B45309',
  amberBg: '#FFFBEB',
  amberBorder: '#FDE68A',
  red: '#E11D48',          // Crisp Rose-Crimson
  redBg: '#FFF1F2',
  redBorder: '#FECDD3',
};

function ChevronLeft({ color = C.white }: { color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 18l-6-6 6-6"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function VerifiedBadgeIcon({ color = '#10B981', size = 20 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2l2.4 2.8 3.7-.4 1.3 3.5 3.3 1.7-1 3.6 1.7 3.3-3 2.2.1 3.7-3.7 1-1.8 3.3-3.6-1-3.6 1-1.8-3.3-3.7-1 .1-3.7-3-2.2 1.7-3.3-1-3.6 3.3-1.7 1.3-3.5 3.7.4L12 2z"
        fill={color}
      />
      <Path
        d="M8.5 12l2.5 2.5 5-5"
        stroke={C.white}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BuildingIcon({ color = C.primary, size = 20 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={3} width={16} height={18} rx={2} stroke={color} strokeWidth={2} />
      <Path
        d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function MapPinIcon({ color = C.primary, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={10} r={3} stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function EditIcon({ color = C.primary, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function PhoneIcon({ color = C.primary, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function MailIcon({ color = C.primary, size = 16 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
        stroke={color}
        strokeWidth={2}
      />
      <Path
        d="M22 6l-10 7L2 6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ShieldIcon({ color = C.green, size = 15 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 12l2 2 4-4"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function getInitials(name?: string | null) {
  const parts = String(name || 'ZC').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ZC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const cleanField = (val: any) => {
  const s = String(val ?? '').trim();
  if (!s || ['null', 'undefined', 'n/a', 'na', '-'].includes(s.toLowerCase())) return '';
  return s;
};

export default function AccountSettingsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { state, logout } = useAuth();
  const authUser = state?.user;

  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [account, setAccount] = useState<any>(null);

  // Complete KYC Modal State (only accessible when KYC not locked)
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formFullName, setFormFullName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCompanyName, setFormCompanyName] = useState('');
  const [formGstin, setFormGstin] = useState('');
  const [formFssai, setFormFssai] = useState('');

  const loadAccount = useCallback(async () => {
    try {
      const res = await accountApi.getAccountProfile();
      if (res) setAccount(res);
    } catch {
      // Fallback to authStore user if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  const openEditModal = () => {
    setFormFullName(account?.profile?.fullName || authUser?.name || '');
    setFormEmail(account?.profile?.email || '');
    setFormCompanyName(account?.business?.companyName || '');
    setFormGstin(account?.business?.gstin || '');
    setFormFssai(account?.business?.fssaiLicense || '');
    setEditOpen(true);
  };

  const handleSaveProfile = async () => {
    if (!formFullName.trim()) {
      Alert.alert('Required', 'Full name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      const updated = await accountApi.updateProfile({
        fullName: formFullName.trim(),
        email: formEmail.trim() || undefined,
        companyName: formCompanyName.trim() || undefined,
        gstin: formGstin.trim().toUpperCase() || undefined,
        fssaiLicense: formFssai.trim() || undefined,
      });
      if (updated) setAccount(updated);
      setEditOpen(false);
      Alert.alert('Saved', 'Your profile & KYC details have been updated.');
    } catch (err: any) {
      Alert.alert('Update Failed', err?.message || 'Unable to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const performLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authApi.logout();
    } catch {
      // Sign out locally even if offline/expired
    } finally {
      await logout();
      let root: any = navigation;
      while (root.getParent && root.getParent()) root = root.getParent();
      root.reset({ index: 0, routes: [{ name: 'Auth' }] });
      setLoggingOut(false);
    }
  };

  const onLogoutPress = () => {
    Alert.alert('Log out?', 'You will need to log in with OTP again to use Zoopp.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: performLogout },
    ]);
  };

  const fullName =
    cleanField(account?.profile?.fullName) || cleanField(authUser?.name) || 'Zoopp Customer';
  const mobileNumber =
    cleanField(account?.profile?.mobileNumber) || cleanField(authUser?.phone);
  const email = cleanField(account?.profile?.email);
  const companyName = cleanField(account?.business?.companyName) || 'Shipper Account';
  const pan = cleanField(account?.business?.pan);
  const gstin = cleanField(account?.business?.gstin);
  const fssaiLicense = cleanField(account?.business?.fssaiLicense);
  const addressLine1 = cleanField(account?.business?.addressLine1);
  const addressLine2 = cleanField(account?.business?.addressLine2);
  const city = cleanField(account?.business?.city);
  const stateName = cleanField(account?.business?.state);
  const pincode = cleanField(account?.business?.pincode);

  const isGstinVerified = Boolean(account?.business?.isGstinVerified);
  const isFssaiVerified = Boolean(account?.business?.isFssaiVerified);
  const kycLocked = Boolean(
    pan ||
    gstin ||
    fssaiLicense ||
    account?.business?.isProfileComplete ||
    isGstinVerified ||
    isFssaiVerified,
  );
  const kycBadge =
    account?.business?.verificationBadge || (kycLocked ? 'KYC VERIFIED' : 'KYC PENDING');
  const supportPhone = account?.appMeta?.supportPhone || '+91 1800 266 3768';
  const supportEmail = account?.appMeta?.supportEmail || 'noc@zoopp.in';
  const appVersion = 'v1.0';

  const hasAddressBlock = Boolean(addressLine1 || city || stateName || pincode);

  return (
    <View style={ss.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#6F03A6" />

      {/* CLEAN SINGLE-TITLE HEADER */}
      <View style={[ss.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <View style={ss.headerLeft}>
          <TouchableOpacity
            style={ss.backBtn}
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('Home');
              }
            }}
            activeOpacity={0.75}
          >
            <ChevronLeft color={C.white} />
          </TouchableOpacity>
          <Text style={ss.headerTitle}>My Account</Text>
        </View>
      </View>

      <ScrollView
        style={ss.scroll}
        contentContainerStyle={ss.content}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={ss.loadingBox}>
            <ActivityIndicator size="large" color={C.primary} />
            <Text style={ss.loadingText}>Loading your account...</Text>
          </View>
        ) : (
          <>
            {/* CLEAN WHITE PROFILE CARD */}
            <View style={ss.profileCard}>
              <View style={ss.profileTopRow}>
                <View style={ss.avatarBox}>
                  <Text style={ss.avatarInitials}>{getInitials(fullName)}</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <View style={ss.nameRow}>
                    <Text style={ss.profileName} numberOfLines={2}>
                      {fullName}
                    </Text>
                    {kycLocked && <VerifiedBadgeIcon size={20} />}
                  </View>
                  <Text style={ss.profileCompany} numberOfLines={1}>
                    {companyName}
                  </Text>
                </View>

                {!kycLocked && (
                  <TouchableOpacity style={ss.editBtn} onPress={openEditModal} activeOpacity={0.8}>
                    <EditIcon color={C.primary} size={14} />
                    <Text style={ss.editBtnText}>Edit</Text>
                  </TouchableOpacity>
                )}
              </View>

              {(mobileNumber || email) ? (
                <View style={ss.contactBlock}>
                  {mobileNumber ? (
                    <View style={ss.contactItem}>
                      <View style={ss.contactIconWrap}>
                        <PhoneIcon color={C.accent} size={15} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={ss.contactLabel}>PHONE NUMBER</Text>
                        <Text style={ss.contactValue}>{mobileNumber}</Text>
                      </View>
                    </View>
                  ) : null}

                  {email ? (
                    <View style={[ss.contactItem, { marginTop: mobileNumber ? 10 : 0 }]}>
                      <View style={ss.contactIconWrap}>
                        <MailIcon color={C.accent} size={15} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={ss.contactLabel}>EMAIL ADDRESS</Text>
                        <Text style={ss.contactValue} numberOfLines={1}>
                          {email}
                        </Text>
                      </View>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>

            {/* BUSINESS & KYC COMPLIANCE CARD */}
            <View style={ss.card}>
              <View style={ss.sectionHead}>
                <View style={ss.sectionTitleWrap}>
                  <View style={ss.sectionIconBox}>
                    <BuildingIcon color={C.accent} size={20} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={ss.sectionSuper}>BUSINESS &amp; KYC</Text>
                    <Text style={ss.sectionTitle}>{companyName}</Text>
                  </View>
                </View>

                <View
                  style={[
                    ss.kycBadge,
                    !kycLocked && { backgroundColor: C.amberBg, borderColor: C.amberBorder },
                  ]}
                >
                  <Text style={[ss.kycBadgeText, !kycLocked && { color: C.amber }]}>
                    {kycBadge}
                  </Text>
                </View>
              </View>

              {(pan || gstin || fssaiLicense) ? (
                <View style={ss.kycTilesWrap}>
                  {pan ? (
                    <View
                      style={[
                        ss.kycTile,
                        { backgroundColor: C.amberBg, borderColor: C.amberBorder },
                      ]}
                    >
                      <View style={ss.kycTileTop}>
                        <Text style={[ss.kycTileLabel, { color: C.amber }]}>PAN NUMBER</Text>
                        <ShieldIcon color={C.amber} size={15} />
                      </View>
                      <Text style={ss.kycTileValue}>{pan}</Text>
                      <Text style={[ss.kycTileStatus, { color: C.amber }]}>Verified ✓</Text>
                    </View>
                  ) : null}

                  {gstin ? (
                    <View
                      style={[
                        ss.kycTile,
                        { backgroundColor: C.greenBg, borderColor: C.greenBorder },
                      ]}
                    >
                      <View style={ss.kycTileTop}>
                        <Text style={ss.kycTileLabel}>GSTIN</Text>
                        <ShieldIcon color={C.green} size={15} />
                      </View>
                      <Text style={ss.kycTileValue}>{gstin}</Text>
                      <Text style={[ss.kycTileStatus, { color: C.green }]}>
                        {isGstinVerified ? 'Verified ✓' : 'Submitted'}
                      </Text>
                    </View>
                  ) : null}

                  {fssaiLicense ? (
                    <View
                      style={[
                        ss.kycTile,
                        { backgroundColor: C.tealBg, borderColor: C.tealBorder },
                      ]}
                    >
                      <View style={ss.kycTileTop}>
                        <Text style={[ss.kycTileLabel, { color: C.teal }]}>FSSAI LICENSE</Text>
                        <ShieldIcon color={C.teal} size={15} />
                      </View>
                      <Text style={ss.kycTileValue}>{fssaiLicense}</Text>
                      <Text style={[ss.kycTileStatus, { color: C.teal }]}>
                        {isFssaiVerified ? 'Active ✓' : 'Submitted'}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : (
                <Text style={ss.emptyKycText}>No business KYC documents submitted yet.</Text>
              )}

              {hasAddressBlock && (
                <View style={ss.locationBox}>
                  <View style={ss.locationHeader}>
                    <MapPinIcon color={C.accent} size={16} />
                    <Text style={ss.locationHeaderText}>REGISTERED ADDRESS</Text>
                  </View>

                  {addressLine1 ? (
                    <Text style={ss.addressLineText}>
                      {addressLine1}
                      {addressLine2 ? `, ${addressLine2}` : ''}
                    </Text>
                  ) : null}

                  {(city || stateName || pincode) ? (
                    <View style={ss.locGrid}>
                      {city ? (
                        <View style={ss.locChip}>
                          <Text style={ss.locChipLabel}>CITY</Text>
                          <Text style={ss.locChipVal}>{city}</Text>
                        </View>
                      ) : null}
                      {stateName ? (
                        <View style={ss.locChip}>
                          <Text style={ss.locChipLabel}>STATE</Text>
                          <Text style={ss.locChipVal}>{stateName}</Text>
                        </View>
                      ) : null}
                      {pincode ? (
                        <View style={ss.locChip}>
                          <Text style={ss.locChipLabel}>PINCODE</Text>
                          <Text style={ss.locChipVal}>{pincode}</Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              )}

              {!kycLocked && (
                <TouchableOpacity
                  style={ss.updateKycBtn}
                  onPress={openEditModal}
                  activeOpacity={0.85}
                >
                  <EditIcon color={C.primary} size={16} />
                  <Text style={ss.updateKycBtnText}>Complete Business KYC</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* 24/7 SUPPORT & APP INFO */}
            <View style={ss.card}>
              <Text style={ss.sectionSuper}>SHIPPER SUPPORT DESK</Text>
              <Text style={ss.supportSub}>24/7 cold-chain operations &amp; billing assistance</Text>

              <View style={ss.supportRow}>
                <TouchableOpacity
                  style={ss.supportBtnPrimary}
                  onPress={() => Linking.openURL(`tel:${supportPhone.replace(/\s+/g, '')}`)}
                  activeOpacity={0.82}
                >
                  <PhoneIcon color={C.white} size={15} />
                  <Text style={ss.supportBtnPrimaryText}>Call Ops Desk</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={ss.supportBtnOutline}
                  onPress={() => Linking.openURL(`mailto:${supportEmail}`)}
                  activeOpacity={0.82}
                >
                  <MailIcon color={C.accent} size={15} />
                  <Text style={ss.supportBtnOutlineText} numberOfLines={1}>
                    {supportEmail}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={ss.versionBar}>
                <Text style={ss.versionText}>Zoopp Customer</Text>
                <View style={ss.versionPill}>
                  <Text style={ss.versionPillText}>{appVersion}</Text>
                </View>
              </View>
            </View>

            {/* LOGOUT BUTTON */}
            <TouchableOpacity
              style={[ss.logoutBtn, loggingOut && { opacity: 0.6 }]}
              onPress={onLogoutPress}
              disabled={loggingOut}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Log out"
            >
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                  stroke={C.red}
                  strokeWidth={2.3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
              <Text style={ss.logoutText}>{loggingOut ? 'Logging out...' : 'Log out'}</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      {/* COMPLETE KYC MODAL (ONLY WHEN NOT LOCKED) */}
      <Modal
        visible={editOpen}
        transparent
        animationType="slide"
        onRequestClose={() => !saving && setEditOpen(false)}
      >
        <View style={ss.modalOverlay}>
          <View style={[ss.modalSheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>
            <View style={ss.sheetHandle} />
            <Text style={ss.modalTitle}>Complete Profile &amp; KYC</Text>
            <Text style={ss.modalSub}>
              Enter your shipper contact and business registration details.
            </Text>

            <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
              <Text style={ss.inputLabel}>Full Name *</Text>
              <TextInput
                style={ss.input}
                value={formFullName}
                onChangeText={setFormFullName}
                placeholder="Enter your full name"
                placeholderTextColor={C.muted}
              />

              <Text style={ss.inputLabel}>Email Address</Text>
              <TextInput
                style={ss.input}
                value={formEmail}
                onChangeText={setFormEmail}
                placeholder="name@company.com"
                placeholderTextColor={C.muted}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={ss.inputLabel}>Company / Business Name</Text>
              <TextInput
                style={ss.input}
                value={formCompanyName}
                onChangeText={setFormCompanyName}
                placeholder="Enter registered company name"
                placeholderTextColor={C.muted}
              />

              <Text style={ss.inputLabel}>GSTIN</Text>
              <TextInput
                style={ss.input}
                value={formGstin}
                onChangeText={(t) => setFormGstin(t.toUpperCase())}
                placeholder="e.g. 27AABCU9603R1ZX"
                placeholderTextColor={C.muted}
                autoCapitalize="characters"
                maxLength={15}
              />

              <Text style={ss.inputLabel}>FSSAI License Number</Text>
              <TextInput
                style={ss.input}
                value={formFssai}
                onChangeText={setFormFssai}
                placeholder="14-digit FSSAI number"
                placeholderTextColor={C.muted}
                keyboardType="number-pad"
                maxLength={14}
              />
            </ScrollView>

            <View style={ss.modalBtns}>
              <TouchableOpacity
                style={ss.btnModalCancel}
                onPress={() => setEditOpen(false)}
                disabled={saving}
                activeOpacity={0.8}
              >
                <Text style={ss.btnModalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[ss.btnModalSave, saving && { opacity: 0.7 }]}
                onPress={handleSaveProfile}
                disabled={saving}
                activeOpacity={0.85}
              >
                <Text style={ss.btnModalSaveText}>{saving ? 'Saving...' : 'Save KYC'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const ss = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.canvas },

  header: {
    backgroundColor: '#6F03A6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    elevation: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: C.white,
    letterSpacing: 0.2,
  },

  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 44 },

  loadingBox: { paddingVertical: 68, alignItems: 'center' },
  loadingText: { fontSize: 14, color: C.muted, marginTop: 12, fontWeight: '600' },

  // CLEAN WHITE PROFILE CARD
  profileCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: C.primary,
    borderWidth: 2,
    borderColor: C.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 22,
    fontWeight: '900',
    color: C.gold,
    letterSpacing: 0.5,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  profileName: {
    fontSize: 21,
    fontWeight: '900',
    color: C.ink,
    flexShrink: 1,
  },
  profileCompany: {
    fontSize: 14,
    fontWeight: '700',
    color: C.accent,
    marginTop: 3,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.accentSoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  editBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.accent,
  },
  contactBlock: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  contactIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.6,
  },
  contactValue: {
    fontSize: 14.5,
    fontWeight: '800',
    color: C.ink,
    marginTop: 1,
  },

  // BUSINESS & SUPPORT CARDS
  card: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 18,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  sectionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  sectionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionSuper: {
    fontSize: 11,
    fontWeight: '800',
    color: C.accent,
    letterSpacing: 0.7,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: C.ink,
    marginTop: 2,
  },
  kycBadge: {
    backgroundColor: C.greenBg,
    borderWidth: 1,
    borderColor: C.greenBorder,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  kycBadgeText: {
    fontSize: 10.5,
    fontWeight: '900',
    color: C.green,
    letterSpacing: 0.4,
  },

  kycTilesWrap: {
    gap: 10,
    marginBottom: 14,
  },
  kycTile: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  kycTileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  kycTileLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: C.green,
    letterSpacing: 0.6,
  },
  kycTileValue: {
    fontSize: 16,
    fontWeight: '900',
    color: C.ink,
    letterSpacing: 0.4,
  },
  kycTileStatus: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 4,
  },
  emptyKycText: {
    fontSize: 14,
    color: C.muted,
    paddingVertical: 8,
  },

  locationBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  locationHeaderText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.6,
  },
  addressLineText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: C.ink,
    lineHeight: 20,
    marginBottom: 12,
  },
  locGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  locChip: {
    flexGrow: 1,
    minWidth: '29%',
    backgroundColor: C.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  locChipLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.muted,
    letterSpacing: 0.5,
  },
  locChipVal: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.ink,
    marginTop: 2,
  },

  updateKycBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.yellow,
    paddingVertical: 13,
    borderRadius: 12,
  },
  updateKycBtnText: {
    fontSize: 14.5,
    fontWeight: '900',
    color: C.primary,
  },

  supportSub: {
    fontSize: 13,
    color: C.muted,
    marginTop: 4,
    marginBottom: 14,
  },
  supportRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  supportBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.primary,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 7,
  },
  supportBtnPrimaryText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: C.white,
  },
  supportBtnOutline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.accentSoft,
    borderWidth: 1.5,
    borderColor: C.accentBorder,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    gap: 7,
  },
  supportBtnOutlineText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.accent,
    flexShrink: 1,
  },
  versionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  versionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: C.muted,
  },
  versionPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  versionPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: C.ink,
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: C.redBg,
    borderWidth: 1.5,
    borderColor: C.redBorder,
    borderRadius: 16,
    paddingVertical: 15,
  },
  logoutText: {
    fontSize: 15.5,
    fontWeight: '900',
    color: C.red,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: C.ink,
    marginBottom: 4,
  },
  modalSub: {
    fontSize: 13,
    color: C.muted,
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: C.ink,
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14.5,
    color: C.ink,
    backgroundColor: '#F8FAFC',
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  btnModalCancel: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnModalCancelText: {
    fontSize: 14,
    fontWeight: '800',
    color: C.ink,
  },
  btnModalSave: {
    flex: 1,
    backgroundColor: C.accent,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnModalSaveText: {
    fontSize: 14,
    fontWeight: '900',
    color: C.white,
  },
});
