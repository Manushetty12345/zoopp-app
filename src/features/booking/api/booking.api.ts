/**
 * Zoopp Customer App — Booking & Dispatch API
 * Implements Screens 7, 8, 9, 10, 11, 12 from cutomerapilist.md
 */

import { api } from '../../../shared/services/apiClient';

export const bookingApi = {
  // ── Screen 7: Step 1 (Hiring Model & Route) ────────────────────────
  getHiringModels: () =>
    api.get<any>('/master/hiring-models'),

  requestContract: (payload: {
    contractType: string;
    planLabel: string;
    estimatedTripsPerMonth?: string;
    notes?: string;
  }) => api.post<any>('/contracts/request', payload),

  checkServiceability: (
    originPincode: string,
    destinationPincode: string,
    coords?: {
      originLat?: number;
      originLng?: number;
      destinationLat?: number;
      destinationLng?: number;
    },
  ) => {
    const params = new URLSearchParams({
      originPincode,
      destinationPincode,
    });
    if (coords?.originLat != null) params.append('originLat', String(coords.originLat));
    if (coords?.originLng != null) params.append('originLng', String(coords.originLng));
    if (coords?.destinationLat != null) params.append('destinationLat', String(coords.destinationLat));
    if (coords?.destinationLng != null) params.append('destinationLng', String(coords.destinationLng));
    return api.get<any>(`/master/serviceability?${params.toString()}`);
  },

  getVehicleClasses: (hiringModel?: string) => {
    const q = hiringModel ? `?hiringModel=${encodeURIComponent(hiringModel)}` : '';
    return api.get<any>(`/master/vehicle-classes${q}`);
  },

  getSavedLocations: () =>
    api.get<any>('/customer/saved-locations'),

  getCustomerAccount: () =>
    api.get<any>('/customer/account'),

  // ── Screen 8: Step 2 (Cargo Lines & Temperature SLA) ───────────────
  getTempBands: () =>
    api.get<any>('/master/temp-bands'),

  getCargoCategories: () =>
    api.get<any>('/master/cargo-categories'),

  getPackagingTypes: () =>
    api.get<any>('/master/packaging-types'),

  getDietaryFlags: () =>
    api.get<any>('/master/dietary-flags'),

  getHandlingInstructions: () =>
    api.get<any>('/master/handling-instructions'),

  checkCargoCompatibility: (cargoLines: any[], tempBandId: string) =>
    api.post<any>('/cargo/compatibility-check', { cargoLines, tempBandId }),

  // ── Screen 9: Step 3 (Statutory & E-Way Bill) ──────────────────────
  verifyConsigneeGstin: (gstin: string, bookingId?: string) =>
    api.post<any>('/compliance/gstin/verify', { gstin, bookingId }),

  verifyExistingEwayBill: (ewayBillNumber: string, bookingId?: string) =>
    api.post<any>('/compliance/ewaybill/verify', { ewayBillNumber, bookingId }),

  generateEwayBillPartA: (payload: {
    consignorGstin: string;
    consigneeGstin: string;
    invoiceNumber: string;
    invoiceDate: string;
    invoiceValueMinor: number;
    fromPincode: string;
    toPincode: string;
    approximateDistanceKm?: number;
  }) => api.post<any>('/compliance/ewaybill/generate', payload),

  // ── Screen 10: Step 4 (Guaranteed Tariff Quote & Confirm Dispatch) ─
  generateQuote: (payload: {
    originPincode: string;
    destinationPincode: string;
    vehicleClassId: string;
    tempBandId: string;
    totalWeightKg: number;
    intermediateStopsCount?: number;
  }) => api.post<any>('/quotes/generate', payload),

  createBooking: (payload: any) =>
    api.post<any>('/bookings/create', payload),

  getPhonePePaymentStatus: (merchantTransactionId: string) =>
    api.get<any>(`/bookings/payment/status/${merchantTransactionId}`),

  retryPhonePePayment: (bookingId: string) =>
    api.post<any>(`/bookings/${bookingId}/payment/retry`, {}),

  // ── Screen 11: Finding Vehicle / Searching Screen ─────────────────
  getDispatchStatus: (bookingId: string) =>
    api.get<any>(`/bookings/${bookingId}/dispatch-status`),

  cancelBooking: (bookingId: string, reason = 'customer_cancelled') =>
    api.post<any>(`/bookings/${bookingId}/cancel`, { reason }),

  escalateToOps: (bookingId: string, notes?: string) =>
    api.post<any>(`/bookings/${bookingId}/escalate-ops`, {
      reason: notes || 'No driver assigned yet',
      notes,
    }),

  retryDispatch: (bookingId: string) =>
    api.post<any>(`/bookings/${bookingId}/dispatch/retry`, {}),

  // ── Screen 12: Booking Confirmation ───────────────────────────────
  getBookingConfirmation: (bookingId: string) =>
    api.get<any>(`/bookings/${bookingId}/confirmation`),
};
