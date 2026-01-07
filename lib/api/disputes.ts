import apiClient from "./client";

export interface Dispute {
  dispute_id: string;
  escrow_id: string;
  escrow_amount: number;
  escrow_description: string;
  reason: string;
  description: string;
  evidence: string[];
  status: "open" | "under_review" | "resolved" | "closed";
  raised_by: {
    username: string;
    public_id: string;
    is_current_user: boolean;
  };
  parties: {
    buyer: {
      username: string;
      public_id: string;
      is_current_user: boolean;
    };
    seller: {
      username: string;
      public_id: string;
      is_current_user: boolean;
    };
  };
  resolution?: string;
  resolution_amount?: number;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

export interface DisputeDetails {
  dispute: {
    dispute_id: string;
    reason: string;
    description: string;
    evidence: string[];
    status: string;
    resolution?: string;
    resolution_amount?: number;
    admin_notes?: string;
    created_at: string;
    updated_at: string;
    resolved_at?: string;
  };
  escrow: {
    escrow_id: string;
    amount: number;
    fee: number;
    description: string;
    status: string;
    expected_delivery_date?: string;
    tracking_number?: string;
    carrier?: string;
    created_at: string;
  };
  parties: any;
  transactions: any[];
  user_can_act: boolean;
}

export interface DisputesResponse {
  disputes: Dispute[];
  total: number;
  pages: number;
  current_page: number;
  per_page: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface RaiseDisputePayload {
  reason: string;
  description: string;
  evidence?: string[];
}

export const disputeApi = {
  getUserDisputes: async (params?: {
    page?: number;
    per_page?: number;
    status?: string;
    search?: string;
  }) => {
    const response = await apiClient.get<DisputesResponse>(
      "/api/dispute/user",
      { params }
    );
    return response.data;
  },

  /**
   * Get single dispute details
   */
  getDetails: async (disputeId: string) => {
    const response = await apiClient.get<DisputeDetails>(
      `/api/dispute/${disputeId}`
    );
    return response.data;
  },

  /**
   * Raise dispute (same endpoint as escrow)
   */
  raise: async (escrowId: string, payload: RaiseDisputePayload) => {
    const response = await apiClient.post<{
      message: string;
      dispute_id: string;
      escrow_id: string;
      status: string;
    }>(`/api/escrow/${escrowId}/dispute`, payload);

    return response.data;
  },

  /**
   * Update dispute status (admin / moderator)
   */
  updateStatus: async (
    disputeId: string,
    payload: { status: string; notes?: string }
  ) => {
    const response = await apiClient.put<{
      message: string;
      dispute_id: string;
      status: string;
    }>(`/api/dispute/${disputeId}/status`, payload);

    return response.data;
  },

  /**
   * Add evidence to dispute
   */
  addEvidence: async (disputeId: string, evidence: string[]) => {
    const response = await apiClient.post<{
      message: string;
      dispute_id: string;
      evidence: string[];
    }>(`/api/dispute/${disputeId}/evidence`, { evidence });

    return response.data;
  },

  getOpenDisputes: async () => {
    // For admin - this endpoint exists in the API
    const response = await apiClient.get<{ disputes: Dispute[] }>(
      "/api/admin/disputes/open"
    );
    return response.data;
  },
};
