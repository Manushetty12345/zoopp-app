/**
 * Zoopp Customer App — Auth, Profile, GSTIN Compliance & DPDP Consent API calls
 */

import { api } from '../../../shared/services/apiClient';
import { storage } from '../../../shared/services/storage';

export type OtpSendResponse = {
  otpSessionId?: string;
  expiresInSeconds?: number;
  resendAvailableInSeconds?: number;
  maskedDestination?: string;
  devOtp?: string;
  otp?: string;
};

export type OtpVerifyResponse = {
  accessToken: string;
  refreshToken: string;
  expiresIn?: number;
  user: {
    id: string;
    mobileNumber?: string;
    phone?: string;
    companyName?: string | null;
    name?: string;
    isNewUser?: boolean;
    isProfileComplete?: boolean;
    kycComplete?: boolean;
    hasConsent?: boolean;
    nextStep?: string;
    nextScreen?: string;
  };
};

export type CustomerProfilePayload = Record<string, unknown>;

export type ConsentPayload = {
  documentVersion?: string;
  termsAccepted: boolean;
  privacyNoticeAccepted: boolean;
  telemetryConsent: boolean;
  whatsappUpdates: boolean;
  marketingConsent: boolean;
  deviceId?: string;
};

export const authApi = {
  sendOtp: async (mobileNumber: string, role = 'customer') => {
    const res = await api.post<any>(
      '/auth/otp/send',
      { mobileNumber, channel: 'sms', role },
      { skipAuth: true },
    );
    const data = res?.data ?? res;
    if (data?.otpSessionId) {
      await storage.setOtpSessionId(data.otpSessionId);
    }
    return data;
  },

  verifyOtp: async (mobileNumber: string, code: string, role = 'customer') => {
    const [otpSessionId, deviceId] = await Promise.all([
      storage.getOtpSessionId(),
      storage.getOrCreateDeviceId(),
    ]);
    const payload: Record<string, unknown> = {
      mobileNumber,
      code,
      otp: code,
      deviceId,
      role,
    };
    if (otpSessionId) payload.otpSessionId = otpSessionId;

    const res = await api.post<any>('/auth/otp/verify', payload, { skipAuth: true });
    return res?.data ?? res;
  },

  resendOtp: async (mobileNumber: string, role = 'customer') => {
    const res = await api.post<any>(
      '/auth/otp/send',
      { mobileNumber, channel: 'sms', role },
      { skipAuth: true },
    );
    const data = res?.data ?? res;
    if (data?.otpSessionId) {
      await storage.setOtpSessionId(data.otpSessionId);
    }
    return data;
  },

  logout: async () => {
    const [refreshToken, deviceId] = await Promise.all([
      storage.getRefreshToken(),
      storage.getOrCreateDeviceId(),
    ]);
    return api.post('/auth/logout', { refreshToken, deviceId });
  },

  getMe: async () => {
    const res = await api.get<any>('/me');
    return res?.data ?? res;
  },

  getProfile: () => api.get<Record<string, unknown>>('/customer/profile'),

  submitKyc: (payload: CustomerProfilePayload) => api.post('/customer/profile', payload),

  verifyGstin: async (gstin: string) => {
    const res = await api.post<any>('/compliance/gstin/verify', { gstin });
    return res?.data ?? res;
  },

  verifyFssai: (fssai: string) => api.post('/customer/verify/fssai', { fssai }),

  getConsents: async () => {
    const res = await api.get<any>('/consents');
    return res?.data ?? res;
  },

  submitConsents: async (payload: ConsentPayload) => {
    const deviceId = payload.deviceId || (await storage.getOrCreateDeviceId());
    const body = {
      documentVersion: payload.documentVersion || 'v1.2',
      ...payload,
      deviceId,
    };
    const res = await api.post<any>('/consents', body);
    return res?.data ?? res;
  },

  patchConsents: async (payload: ConsentPayload) => {
    const deviceId = payload.deviceId || (await storage.getOrCreateDeviceId());
    const body = {
      documentVersion: payload.documentVersion || 'v1.2',
      ...payload,
      deviceId,
    };
    const res = await api.post<any>('/consents', body);
    return res?.data ?? res;
  },
};
