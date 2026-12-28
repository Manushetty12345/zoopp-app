/**
 * Zoopp Customer App — Account, B2B Credit & DPDP Compliance API
 * Implements Screens 5, 19 from cutomerapilist.md
 */

import { api } from '../../../shared/services/apiClient';

export const accountApi = {
  // ── Screen 5 - API 1: Request Business Credit Limit ───────────────
  requestCreditLimit: (payload: {
    requestedLimitMinor: number;
    requestedPaymentTermsDays: number;
    businessTurnoverRange?: string;
    documentIds?: string[];
  }) => api.post<any>('/customer/credit-request', payload),

  // ── Screen 5 - API 2: Link Master Rate Contract ───────────────────
  linkMasterContract: (contractNumber: string) =>
    api.post<any>('/contracts/link', { contractNumber }),

  // ── Screen 19 - API 1: Fetch Account Profile ──────────────────────
  getAccountProfile: () =>
    api.get<any>('/customer/account'),

  // ── Screen 19 - API 1B: Update Profile & KYC ──────────────────────
  updateProfile: (payload: {
    fullName?: string;
    email?: string;
    companyName?: string;
    gstin?: string;
    fssaiLicense?: string;
    preferredLanguage?: string;
  }) => api.patch<any>('/customer/profile', payload),

  // ── Screen 19 - API 2: Update Preferences & Notifications ─────────
  updatePreferences: (payload: {
    preferredLanguage?: string;
    whatsappEnabled?: boolean;
    smsEnabled?: boolean;
    emailEnabled?: boolean;
    excursionAlertsEnabled?: boolean;
  }) => api.patch<any>('/customer/preferences', payload),

  // ── Screen 19 - API 3: Withdraw Optional DPDP Consents ────────────
  withdrawConsent: (payload: {
    withdrawAnalytics?: boolean;
    withdrawMarketing?: boolean;
    reason?: string;
  }) => api.post<any>('/compliance/dpdp/withdraw-consent', payload),

  // ── Screen 19 - API 4: Download Platform Data (DPDP Portability) ──
  exportPlatformData: (payload?: { format?: string; deliveryChannel?: string }) =>
    api.post<any>('/compliance/dpdp/export-data', payload || { format: 'zip_json_csv' }),

  // ── Screen 19 - API 5: Request Account & PII Erasure ──────────────
  requestErasure: (payload: {
    confirmationText: string;
    reason?: string;
    otp?: string;
  }) => api.post<any>('/compliance/dpdp/erasure-request', payload),
};
