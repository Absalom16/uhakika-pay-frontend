import apiClient from "./client";

export interface DashboardStats {
  stats: {
    wallet_balance: number;
    active_escrows: number;
    pending_actions: number;
    total_volume: number;
    completed_escrows: number;
    total_transactions: number;
    disputes_open: number;
    disputes_resolved: number;
  };
  user_info: {
    username: string;
    user_type: string;
    joined_date: string;
    is_verified: boolean;
  };
}

export interface Activity {
  id: string;
  type: "transaction" | "escrow" | "dispute";
  subtype: string;
  title: string;
  description: string;
  amount: number;
  currency: string;
  status: string;
  timestamp: string;
  metadata: Record<string, any>;
}

export interface Deadline {
  id: string;
  type: string;
  title: string;
  description: string;
  escrow_id: string;
  deadline: string;
  time_remaining_hours?: number;
  time_remaining_days?: number;
  priority: "high" | "medium" | "low";
  action_required: boolean;
  metadata: Record<string, any>;
}

export interface QuickStats {
  wallet_balance: number;
  active_escrows: number;
  pending_actions: number;
  total_volume: number;
}

export const dashboardApi = {
  getStats: async () => {
    const response = await apiClient.get<DashboardStats>(
      "/api/dashboard/stats"
    );
    return response.data;
  },

  getActivity: async (params?: {
    limit?: number;
    type?: "all" | "transaction" | "escrow" | "dispute";
  }) => {
    const response = await apiClient.get<{
      activities: Activity[];
      total: number;
      limit: number;
    }>("/api/dashboard/activity", { params });

    return response.data;
  },

  getDeadlines: async () => {
    const response = await apiClient.get<{
      deadlines: Deadline[];
      total: number;
    }>("/api/dashboard/deadlines");

    return response.data;
  },

  getQuickStats: async () => {
    const response = await apiClient.get<QuickStats>(
      "/api/dashboard/quick-stats"
    );
    return response.data;
  },
};
