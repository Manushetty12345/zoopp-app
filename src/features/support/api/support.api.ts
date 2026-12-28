/**
 * Zoopp Customer App — Help & Support (Ops Desk & Ticketing) API
 * Implements Screen 20 from cutomerapilist.md
 */

import { api } from '../../../shared/services/apiClient';

export const supportApi = {
  // ── Screen 20 - API 1: Fetch Help & Support Overview ───────────────
  getSupportOverview: () =>
    api.get<any>('/support/overview'),

  // ── Screen 20 - API 2: Create Support Ticket ──────────────────────
  createTicket: (formData: FormData) =>
    api.post<any>('/support/tickets', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // ── Screen 20 - API 3: Get Ticket Conversation ───────────────────
  getTicketConversation: (ticketId: string) =>
    api.get<any>(`/support/tickets/${ticketId}`),

  // ── Screen 20 - API 3 Companion: Reply to Ticket ──────────────────
  replyToTicket: (ticketId: string, text: string) =>
    api.post<any>(`/support/tickets/${ticketId}/messages`, { text }),
};
