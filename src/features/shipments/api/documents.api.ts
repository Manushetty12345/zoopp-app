/**
 * Zoopp Customer App — Documents Vault & Exports API
 * Implements Screens 13, 17 from cutomerapilist.md
 */

import { api } from '../../../shared/services/apiClient';

export const documentsApi = {
  // ── Screen 13: Export Shipments CSV ───────────────────────────────
  exportShipmentsCsv: (status = 'all', dateRange = '90d') =>
    api.get<any>(`/shipments/export?status=${status}&dateRange=${dateRange}&format=csv`),

  // ── Screen 17: Documents Vault ────────────────────────────────────
  getDocuments: (params?: {
    category?: string;
    shipmentId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const q = params ? `?${new URLSearchParams(params as any).toString()}` : '';
    return api.get<any>(`/documents${q}`);
  },

  getDownloadUrl: (docId: string) =>
    api.get<{ downloadUrl: string; fileName: string; expiresInSeconds?: number }>(
      `/documents/${docId}/download`,
    ),

  uploadDocument: (formData: FormData) =>
    api.post<any>('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};
