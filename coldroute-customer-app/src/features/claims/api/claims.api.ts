/**
 * Zoopp Customer App — Claims & SLA Disputes API
 * Implements Screen 18 from cutomerapilist.md
 */

import { api } from '../../../shared/services/apiClient';

export const claimsApi = {
  // ── Screen 18 - API 1: Fetch Claims List ──────────────────────────
  getClaims: (params?: { status?: string; page?: number; limit?: number }) => {
    const q = params ? `?${new URLSearchParams(params as any).toString()}` : '';
    return api.get<any>(`/claims${q}`);
  },

  // ── Screen 18 - API 2: Submit New Claim Pack ──────────────────────
  raiseClaim: (
    payload:
      | FormData
      | {
          shipmentId: string;
          claimCategory: string;
          claimValueMinor: number;
          evidenceType?: string;
          issueDescription: string;
          incidentDatetime?: string;
        },
  ) =>
    payload instanceof FormData
      ? api.post<any>('/claims', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      : api.post<any>('/claims', payload),

  // ── Screen 18 - API 3: View Evidence Pack ─────────────────────────
  getEvidencePack: (claimId: string) =>
    api.get<any>(`/claims/${claimId}/evidence`),

  // ── Screen 18 - API 4: Add Claim Remark / Send Appeal Update ──────
  addClaimRemark: (claimId: string, remark: string, additionalFiles?: any[]) =>
    api.post<any>(`/claims/${claimId}/remarks`, { remark, additionalFiles }),
};
