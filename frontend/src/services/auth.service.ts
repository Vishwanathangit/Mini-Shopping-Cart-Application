import { API_ENDPOINTS } from '@/constants/api-endpoints';
import { apiClient } from '@/services/api/axios-instance';
import type { ApiResponse } from '@/types/api.types';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '@/types/auth.types';

export const authService = {
  async register(payload: RegisterRequest): Promise<User> {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>(
      API_ENDPOINTS.AUTH.REGISTER,
      payload
    );
    return data.data.user;
  },

  async login(payload: LoginRequest): Promise<User> {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>(
      API_ENDPOINTS.AUTH.LOGIN,
      payload
    );
    return data.data.user;
  },

  async logout(): Promise<void> {
    await apiClient.post<ApiResponse<null>>(API_ENDPOINTS.AUTH.LOGOUT);
  },

  async getMe(): Promise<User> {
    const { data } = await apiClient.get<ApiResponse<AuthResponse>>(
      API_ENDPOINTS.AUTH.ME
    );
    return data.data.user;
  },
};
