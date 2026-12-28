import { api } from '../../../shared/services/apiClient';

export type DashboardSummary = {
  summary: {
    totalBookings: number;
    activeBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    slaCompliancePercent?: number | null;
    slaBreaches?: number;
  };
};

export type ActiveShipmentsResponse = {
  totalActiveCount: number;
  shipments: any[];
};

export const dashboardApi = {
  getSummary: () => api.get<DashboardSummary>('/dashboard/summary'),
  getActiveShipments: () => api.get<ActiveShipmentsResponse>('/shipments/active'),
  getAllShipments: (params?: Record<string, string>) => {
    const q = params ? `?${new URLSearchParams(params).toString()}` : '';
    return api.get<any>(`/shipments${q}`);
  },
  getNotifications: () => api.get<{ unreadCount: number; notifications: any[] }>('/notifications'),
};
