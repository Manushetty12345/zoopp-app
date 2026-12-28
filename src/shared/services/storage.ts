/**
 * Zoopp Customer App — AsyncStorage wrappers
 * All keys in one place; never use raw AsyncStorage in screens.
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ACCESS_TOKEN: '@zoopp/access_token',
  REFRESH_TOKEN: '@zoopp/refresh_token',
  USER_ID: '@zoopp/user_id',
  USER_PROFILE: '@zoopp/user_profile',
  MPIN_HASH: '@zoopp/mpin_hash',
  BIOMETRICS_ENABLED: '@zoopp/biometrics_enabled',
  LANGUAGE: '@zoopp/language',
  ONBOARDING_COMPLETE: '@zoopp/onboarding_complete',
  DEVICE_ID: '@zoopp/device_id',
  OTP_SESSION_ID: '@zoopp/otp_session_id',
};

export const storage = {
  // ── Tokens ────────────────────────────────────────────────────
  async getAccessToken(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.ACCESS_TOKEN);
  },
  async getRefreshToken(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.REFRESH_TOKEN);
  },
  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      AsyncStorage.setItem(KEYS.ACCESS_TOKEN, accessToken),
      AsyncStorage.setItem(KEYS.REFRESH_TOKEN, refreshToken),
    ]);
  },

  // ── User ──────────────────────────────────────────────────────
  async getUserId(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.USER_ID);
  },
  async setUserId(id: string): Promise<void> {
    return AsyncStorage.setItem(KEYS.USER_ID, id);
  },
  async getUserProfile(): Promise<Record<string, unknown> | null> {
    const raw = await AsyncStorage.getItem(KEYS.USER_PROFILE);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  },
  async setUserProfile(profile: Record<string, unknown>): Promise<void> {
    return AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
  },

  // ── MPIN ──────────────────────────────────────────────────────
  async getMpinHash(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.MPIN_HASH);
  },
  async setMpinHash(hash: string): Promise<void> {
    return AsyncStorage.setItem(KEYS.MPIN_HASH, hash);
  },

  // ── Biometrics ────────────────────────────────────────────────
  async isBiometricsEnabled(): Promise<boolean> {
    const v = await AsyncStorage.getItem(KEYS.BIOMETRICS_ENABLED);
    return v === 'true';
  },
  async setBiometricsEnabled(enabled: boolean): Promise<void> {
    return AsyncStorage.setItem(KEYS.BIOMETRICS_ENABLED, enabled ? 'true' : 'false');
  },

  // ── Language ──────────────────────────────────────────────────
  async getLanguage(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.LANGUAGE);
  },
  async setLanguage(lang: string): Promise<void> {
    return AsyncStorage.setItem(KEYS.LANGUAGE, lang);
  },

  // ── Onboarding ────────────────────────────────────────────────
  async isOnboardingComplete(): Promise<boolean> {
    const v = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
    return v === 'true';
  },
  async setOnboardingComplete(val: boolean): Promise<void> {
    return AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, val ? 'true' : 'false');
  },

  // ── Device & OTP Session ──────────────────────────────────────
  async getOrCreateDeviceId(): Promise<string> {
    const existing = await AsyncStorage.getItem(KEYS.DEVICE_ID);
    if (existing) return existing;
    const rand = Math.random().toString(36).slice(2, 10);
    const id = `dev_${Platform.OS}_${Date.now().toString(36)}_${rand}`;
    await AsyncStorage.setItem(KEYS.DEVICE_ID, id);
    return id;
  },
  async getOtpSessionId(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.OTP_SESSION_ID);
  },
  async setOtpSessionId(sessionId: string): Promise<void> {
    return AsyncStorage.setItem(KEYS.OTP_SESSION_ID, sessionId);
  },

  // ── Clear ─────────────────────────────────────────────────────
  async clearAll(): Promise<void> {
    await Promise.all([
      AsyncStorage.removeItem(KEYS.ACCESS_TOKEN),
      AsyncStorage.removeItem(KEYS.REFRESH_TOKEN),
      AsyncStorage.removeItem(KEYS.USER_ID),
      AsyncStorage.removeItem(KEYS.USER_PROFILE),
      AsyncStorage.removeItem(KEYS.MPIN_HASH),
      AsyncStorage.removeItem(KEYS.BIOMETRICS_ENABLED),
      AsyncStorage.removeItem(KEYS.ONBOARDING_COMPLETE),
      AsyncStorage.removeItem(KEYS.OTP_SESSION_ID),
    ]);
    // Keep language and deviceId across logouts
  },
};
