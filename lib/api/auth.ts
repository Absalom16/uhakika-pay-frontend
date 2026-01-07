import apiClient from "./client"

export interface RegisterPayload {
  email: string
  username: string
  password: string
  user_type: "buyer" | "seller"
  full_name: string
  phone: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface AuthResponse {
  access_token: string
  refresh_token: string
  user: {
    public_id: string
    email: string
    username: string
    user_type: string
    full_name: string
  }
}

export interface UserProfile {
  public_id: string
  email: string
  username: string
  user_type: string
  full_name: string
  phone: string
  address: string | null
  is_verified: boolean
  created_at: string
}

export const authApi = {
  register: async (payload: RegisterPayload) => {
    const response = await apiClient.post<{ message: string } & AuthResponse>("/api/auth/register", payload)
    return response.data
  },

  login: async (payload: LoginPayload) => {
    const response = await apiClient.post<AuthResponse>("/api/auth/login", payload)
    return response.data
  },

  getProfile: async () => {
    const response = await apiClient.get<{ user: UserProfile }>("/api/auth/profile")
    return response.data.user
  },

  refreshToken: async (refreshToken: string) => {
    const response = await apiClient.post<{ access_token: string }>(
      "/api/auth/refresh",
      {},
      {
        headers: {
          Authorization: `Bearer ${refreshToken}`,
        },
      },
    )
    return response.data
  },
}
