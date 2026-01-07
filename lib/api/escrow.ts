import apiClient from "./client"

export interface CreateEscrowPayload {
  seller_username: string
  amount: number
  description: string
  terms: string
  expected_delivery_date: string
}

export interface Escrow {
  escrow_id: string
  amount: number
  fee: number
  total: number
  description: string
  status: string
  buyer: {
    id: number
    username: string
    email: string
  }
  seller: {
    id: number
    username: string
    email: string
  }
  created_at: string
  updated_at: string
  expected_delivery_date: string
  tracking_number?: string
  carrier?: string
  buyer_confirmed: boolean
  seller_confirmed: boolean
  terms: string
}

export interface ShipPayload {
  tracking_number: string
  carrier: string
}

export interface DisputePayload {
  reason: string
  description: string
  evidence?: string[]
}

export const escrowApi = {
  calculateFee: async (amount: number) => {
    const response = await apiClient.post<{
      amount: number
      fee: number
      total: number
    }>("/api/escrow/fee-calculate", { amount })
    return response.data
  },

  create: async (payload: CreateEscrowPayload) => {
    const response = await apiClient.post<{
      message: string
      escrow_id: string
      amount: number
      fee: number
      total_locked: number
      buyer_new_balance: number
    }>("/api/escrow/create", payload)
    return response.data
  },

  getList: async (params?: { page?: number; per_page?: number; status?: string }) => {
    const response = await apiClient.get<{
      escrows: Array<{
        escrow_id: string
        amount: number
        fee: number
        description: string
        status: string
        buyer: string
        seller: string
        created_at: string
        updated_at: string
      }>
      total: number
      pages: number
      current_page: number
    }>("/api/escrow/list", { params })
    return response.data
  },

  getDetails: async (escrowId: string) => {
    const response = await apiClient.get<{
      success: boolean
      message: string
      escrow: Escrow
      transactions: Array<{
        transaction_id: string
        type: string
        amount: number
        status: string
        created_at: string
        notes: string
      }>
      actions: {
        can_cancel: boolean
        can_release: boolean
        can_refund: boolean
      }
    }>(`/api/escrow/${escrowId}`)
    return response.data
  },

  fund: async (escrowId: string) => {
    const response = await apiClient.post<{
      message: string
      escrow_status: string
    }>(`/api/escrow/${escrowId}/fund`)
    return response.data
  },

  ship: async (escrowId: string, payload: ShipPayload) => {
    const response = await apiClient.post<{
      message: string
      escrow_id: string
      tracking_number: string
      status: string
    }>(`/api/escrow/${escrowId}/ship`, payload)
    return response.data
  },

  receive: async (escrowId: string) => {
    const response = await apiClient.post<{
      message: string
      escrow_id: string
      status: string
      auto_release_at: string
    }>(`/api/escrow/${escrowId}/receive`)
    return response.data
  },

  release: async (escrowId: string) => {
    const response = await apiClient.post<{
      message: string
      amount_released: number
      seller_new_balance: number
    }>(`/api/escrow/${escrowId}/release`)
    return response.data
  },

  cancel: async (escrowId: string, reason: string) => {
    const response = await apiClient.post<{
      message: string
      refund_amount: number
      buyer_new_balance: number
    }>(`/api/escrow/${escrowId}/cancel`, { reason })
    return response.data
  },

  raiseDispute: async (escrowId: string, payload: DisputePayload) => {
    const response = await apiClient.post<{
      message: string
      dispute_id: string
      escrow_id: string
      status: string
    }>(`/api/escrow/${escrowId}/dispute`, payload)
    return response.data
  },
}
