import { create } from 'zustand';
import { adminService } from '../services/adminService';
import type {
  DashboardStatsDTO,
  AdminUserDTO,
  UserFilterParams,
} from '../types/admin';
import axios from 'axios';

interface AdminState {
  stats: DashboardStatsDTO | null;
  users: AdminUserDTO[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  search: string;
  statusFilter: 'all' | 'active' | 'inactive';

  isLoadingStats: boolean;
  isLoadingUsers: boolean;
  isTogglingStatus: boolean;
  togglingUserId: number | null;
  error: string | null;
  successNotification: string | null;

  // Actions
  fetchStats: () => Promise<void>;
  fetchUsers: (overrideParams?: Partial<UserFilterParams>) => Promise<void>;
  setSearch: (search: string) => void;
  setStatusFilter: (status: 'all' | 'active' | 'inactive') => void;
  setPage: (page: number) => void;
  toggleUserStatus: (userId: number) => Promise<boolean>;
  clearNotification: () => void;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  stats: null,
  users: [],
  totalCount: 0,
  pageNumber: 1,
  pageSize: 10,
  totalPages: 1,
  search: '',
  statusFilter: 'all',

  isLoadingStats: false,
  isLoadingUsers: false,
  isTogglingStatus: false,
  togglingUserId: null,
  error: null,
  successNotification: null,

  clearNotification: () => {
    set({ error: null, successNotification: null });
  },

  fetchStats: async () => {
    set({ isLoadingStats: true, error: null });
    try {
      const stats = await adminService.getStats();
      set({ stats, isLoadingStats: false });
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || 'Không thể tải số liệu thống kê.'
        : 'Có lỗi xảy ra khi tải thống kê.';
      set({ error: message, isLoadingStats: false });
    }
  },

  fetchUsers: async (overrideParams?: Partial<UserFilterParams>) => {
    set({ isLoadingUsers: true, error: null });
    const { search, statusFilter, pageNumber, pageSize } = get();

    const params: UserFilterParams = {
      search: overrideParams?.search !== undefined ? overrideParams.search : search,
      status: overrideParams?.status !== undefined ? overrideParams.status : statusFilter,
      pageNumber: overrideParams?.pageNumber !== undefined ? overrideParams.pageNumber : pageNumber,
      pageSize: overrideParams?.pageSize !== undefined ? overrideParams.pageSize : pageSize,
    };

    try {
      const result = await adminService.getUsers(params);
      set({
        users: result.items,
        totalCount: result.totalCount,
        pageNumber: result.pageNumber,
        pageSize: result.pageSize,
        totalPages: result.totalPages,
        isLoadingUsers: false,
      });
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || 'Không thể tải danh sách người dùng.'
        : 'Có lỗi xảy ra khi tải danh sách người dùng.';
      set({ error: message, isLoadingUsers: false });
    }
  },

  setSearch: (search: string) => {
    set({ search, pageNumber: 1 });
    get().fetchUsers({ search, pageNumber: 1 });
  },

  setStatusFilter: (statusFilter: 'all' | 'active' | 'inactive') => {
    set({ statusFilter, pageNumber: 1 });
    get().fetchUsers({ status: statusFilter, pageNumber: 1 });
  },

  setPage: (pageNumber: number) => {
    set({ pageNumber });
    get().fetchUsers({ pageNumber });
  },

  toggleUserStatus: async (userId: number): Promise<boolean> => {
    set({ isTogglingStatus: true, togglingUserId: userId, error: null });
    try {
      const result = await adminService.toggleUserStatus(userId);

      // Cập nhật người dùng trực tiếp trong danh sách state
      set((state) => ({
        users: state.users.map((u) =>
          u.id === userId ? { ...u, isActive: result.isActive } : u
        ),
        successNotification: result.message,
        isTogglingStatus: false,
        togglingUserId: null,
      }));

      // Làm mới lại stats vì số lượng active/disabled user đã thay đổi
      get().fetchStats().catch(() => {});

      return true;
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || 'Không thể thay đổi trạng thái người dùng.'
        : 'Có lỗi xảy ra khi đổi trạng thái người dùng.';
      set({
        error: message,
        isTogglingStatus: false,
        togglingUserId: null,
      });
      return false;
    }
  },
}));

