import apiClient from "./client"

export interface WalletBalance {
  balance: number
  currency: string
  is_locked: boolean
  last_transaction_at: string
}

export interface DepositPayload {
  amount: number
  payment_method: "card" | "bank_transfer"
  payment_reference: string
  metadata?: Record<string, any>
}

export interface WithdrawPayload {
  amount: number
  payment_method: "bank_transfer"
  account_details: {
    bank_name: string
    account_number: string
    routing_number: string
  }
}

export interface Transaction {
  transaction_id: string
  amount: number
  amount_display: number
  fee: number
  transaction_type: string
  status: string
  is_buyer: boolean
  counterparty: string | null
  payment_method: string
  notes: string
  created_at: string
  completed_at: string
}

export const walletApi = {
  getBalance: async () => {
    const response = await apiClient.get<WalletBalance>("/api/wallet/balance")
    return response.data
  },

  deposit: async (payload: DepositPayload) => {
    const response = await apiClient.post<{
      message: string
      transaction_id: string
      new_balance: number
    }>("/api/wallet/deposit", payload)
    return response.data
  },

  withdraw: async (payload: WithdrawPayload) => {
    const response = await apiClient.post<{
      message: string
      transaction_id: string
      new_balance: number
    }>("/api/wallet/withdraw", payload)
    return response.data
  },

  getTransactions: async (params?: {
    page?: number
    per_page?: number
    type?: string
    status?: string
  }) => {
    const response = await apiClient.get<{
      transactions: Transaction[]
      total: number
      pages: number
      current_page: number
    }>("/api/wallet/transactions", { params })
    return response.data
  },
}
