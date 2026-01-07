import apiClient from "./client"

export interface AdminStats {
  total_users: number
  total_buyers: number
  total_sellers: number
  total_admins: number
  active_escrows: number
  total_volume: number
  recent_disputes: number
  pending_withdrawals: number
}

export interface AdminUser {
  public_id: string
  email: string
  username: string
  user_type: string
  full_name: string
  is_verified: boolean
  is_active: boolean
  created_at: string
  last_login: string
}

export interface WithdrawalRequest {
  transaction_id: string
  amount: number
  user: {
    public_id: string
    username: string
    email: string
  }
  wallet_balance: number
  payment_method: string
  payment_reference: string | null
  created_at: string
  metadata: Record<string, any>
}

export const adminApi = {
  getStats: async () => {
    const response = await apiClient.get<{ stats: AdminStats; timestamp: string }>("/api/admin/dashboard/stats")
    return response.data
  },

  getUsers: async (params?: {
    page?: number
    per_page?: number
    user_type?: string
    is_active?: boolean
    search?: string
  }) => {
    const response = await apiClient.get<{
      users: AdminUser[]
      total: number
      pages: number
      current_page: number
    }>("/api/admin/users", { params })
    return response.data
  },

  toggleUserActive: async (publicId: string) => {
    const response = await apiClient.put<{
      message: string
      is_active: boolean
    }>(`/api/admin/users/${publicId}/toggle-active`)
    return response.data
  },

  getTransactions: async (params?: {
    page?: number
    per_page?: number
    type?: string
    status?: string
    start_date?: string
    end_date?: string
    min_amount?: number
    max_amount?: number
  }) => {
    const response = await apiClient.get<{
      transactions: any[]
      total: number
      pages: number
      current_page: number
    }>("/api/admin/transactions", { params })
    return response.data
  },

  getPendingWithdrawals: async () => {
    const response = await apiClient.get<{
      withdrawals: WithdrawalRequest[]
    }>("/api/admin/withdrawals/pending")
    return response.data
  },

  approveWithdrawal: async (transactionId: string) => {
    const response = await apiClient.put<{
      message: string
      transaction_id: string
      status: string
    }>(`/api/admin/withdrawals/${transactionId}/approve`)
    return response.data
  },

  rejectWithdrawal: async (transactionId: string) => {
    const response = await apiClient.put<{
      message: string
      transaction_id: string
      status: string
    }>(`/api/admin/withdrawals/${transactionId}/reject`)
    return response.data
  },

  getOpenDisputes: async () => {
    const response = await apiClient.get<{
      disputes: any[]
    }>("/api/admin/disputes/open")
    return response.data
  },

  resolveDispute: async (
    disputeId: string,
    payload: {
      resolution: "refund_buyer" | "pay_seller" | "split" | "partial_refund"
      resolution_amount: number
      admin_notes: string
    },
  ) => {
    const response = await apiClient.put<{
      message: string
      dispute_id: string
      resolution: string
      status: string
    }>(`/api/admin/disputes/${disputeId}/resolve`, payload)
    return response.data
  },

  updateConfig: async (config: {
    escrow_fee_percentage?: number
    minimum_escrow_fee?: number
    auto_release_days?: number
    max_escrow_amount?: number
    min_escrow_amount?: number
  }) => {
    const response = await apiClient.put<{
      message: string
      config: Record<string, number>
    }>("/api/admin/system/config", config)
    return response.data
  },
}
