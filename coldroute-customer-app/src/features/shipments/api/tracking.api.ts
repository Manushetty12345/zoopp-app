/**
 * Zoopp Customer App — Live Telematics, In-Trip Communications & Analytics API
 * Implements Screens 12, 14, 15, 16 from cutomerapilist.md
 */

import { api } from '../../../shared/services/apiClient';

export const trackingApi = {
  // ── Screen 12: In-App Calling & Driver Chat ──────────────────────
  generateAgoraToken: (bookingId: string) =>
    api.post<any>(`/trips/${bookingId}/agora/token`, {}),

  getChatMessages: (bookingId: string) =>
    api.get<any>(`/trips/${bookingId}/chat/messages`),

  sendChatMessage: (bookingId: string, text: string) =>
    api.post<any>(`/trips/${bookingId}/chat/send`, { text }),

  // ── Screen 14: Live Telematics & Dual-Layer IoT Watchdog ──────────
  getLiveSnapshot: (bookingId: string) =>
    api.get<any>(`/trips/${bookingId}/live`),

  getPlannedRoute: (bookingId: string) =>
    api.get<any>(`/trips/${bookingId}/route`),

  getTemperatureHistory: (bookingId: string, fromDate?: string, toDate?: string, resolution = '5min') => {
    const nowIso = new Date().toISOString();
    const defaultFromIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const params = new URLSearchParams();
    params.append('from', fromDate || defaultFromIso);
    params.append('to', toDate || nowIso);
    params.append('resolution', resolution);
    return api.get<any>(`/trips/${bookingId}/temperature-log?${params.toString()}`);
  },

  getMilestones: (bookingId: string) =>
    api.get<any>(`/trips/${bookingId}/milestones`),

  triggerExcursionAction: (bookingId: string, action: string, customerNote?: string) =>
    api.post<any>(`/trips/${bookingId}/excursion-action`, { action, customerNote }),

  generateConsigneeShareLink: (
    bookingId: string,
    payload?: { consigneeMobile?: string; notifyViaSms?: boolean; notifyViaWhatsapp?: boolean },
  ) => api.post<any>(`/trips/${bookingId}/share-link`, payload || {}),

  // ── Screen 15: Consignee e-POD Portal & Resolution ────────────────
  getConsigneePortal: (token: string) =>
    api.get<any>(`/consignee/portal?token=${encodeURIComponent(token)}`, { skipAuth: true }),

  verifyDeliveryOtp: (token: string, otp: string) =>
    api.post<any>(`/consignee/portal/verify-otp?token=${encodeURIComponent(token)}`, { otp }, { skipAuth: true }),

  submitReceiverOutcome: (token: string, payload: any) =>
    api.post<any>(`/consignee/portal/outcome?token=${encodeURIComponent(token)}`, payload, { skipAuth: true }),

  submitFailedDeliveryDecision: (
    bookingId: string,
    decision: 'alternate_contact' | 'retry_later' | 'return_to_origin',
    payload?: any,
  ) => api.post<any>(`/trips/${bookingId}/failed-delivery-decision`, { decision, ...payload }),

  rateTrip: (
    bookingId: string,
    payload: {
      ratingStars: number;
      hygieneGradeObserved?: string;
      tags?: string[];
      feedback?: string;
    },
  ) => api.post<any>(`/trips/${bookingId}/rating`, payload),

  // ── Screen 16: Full Trip Temperature Analytics & Door Sensor Log ──
  getTemperatureAnalytics: (bookingId: string, resolution = '15min', includeHumidity = true) =>
    api.get<any>(
      `/trips/${bookingId}/analytics/temperature?resolution=${resolution}&includeHumidity=${includeHumidity}`,
    ),

  getDoorSensorLog: (bookingId: string) =>
    api.get<any>(`/trips/${bookingId}/analytics/door-log`),

  exportCertifiedTempReport: (bookingId: string, includeChart = true, includeDoorLog = true) =>
    api.get<any>(
      `/trips/${bookingId}/analytics/export?format=pdf&includeChart=${includeChart}&includeDoorLog=${includeDoorLog}`,
    ),

  getCertifiedTempReportDownloadUrl: (bookingId: string) =>
    api.get<{ downloadUrl: string; fileName: string; expiresAt: string }>(
      `/trips/${bookingId}/analytics/export-url`,
    ),
};
