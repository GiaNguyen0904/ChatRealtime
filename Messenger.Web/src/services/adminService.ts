import axiosClient from '../api/axiosClient';
import type {
  DashboardStatsDTO,
  AdminUserDTO,
  PagedResult,
  UserFilterParams,
  ToggleStatusResultDTO,
} from '../types/admin';

export const adminService = {
  getStats: async (): Promise<DashboardStatsDTO> => {
    const response = await axiosClient.get<DashboardStatsDTO>('/admin/stats');
    return response.data;
  },

  getUsers: async (params: UserFilterParams): Promise<PagedResult<AdminUserDTO>> => {
    const response = await axiosClient.get<PagedResult<AdminUserDTO>>('/admin/users', {
      params,
    });
    return response.data;
  },

  toggleUserStatus: async (userId: number): Promise<ToggleStatusResultDTO> => {
    const response = await axiosClient.post<ToggleStatusResultDTO>(
      `/admin/users/${userId}/toggle-status`
    );
    return response.data;
  },
};

