import { create } from "zustand";
import { AuthService } from "../services/authService";
import type { UserDTO, LoginRequestDTO, RegisterRequestDTO } from "../types/auth";
import { signalRService } from "../services/signalRService";

interface AuthState {
  user: UserDTO | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  login: (data: LoginRequestDTO) => Promise<void>;
  register: (data: RegisterRequestDTO) => Promise<void>;
  logout: () => Promise<void>;
  initAuth: () => void;
}

export interface DecodedToken {
  id: number;
  email?: string;
  fullName?: string;
  role: string;
}

export const parseToken = (token: string): DecodedToken => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join('')
    );

    const payload = JSON.parse(jsonPayload);
    const idStr =
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
      payload['sub'] ||
      payload['id'];

    const email =
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
      payload['email'] ||
      '';

    const fullName =
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
      payload['name'] ||
      payload['unique_name'] ||
      '';

    const role =
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
      payload['role'] ||
      'USER';

    return {
      id: Number(idStr) || 0,
      email,
      fullName,
      role: String(role).toUpperCase(),
    };
  } catch {
    return { id: 0, role: 'USER' };
  }
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem("accessToken"),
  isLoading: true,

  // Khôi phục trạng thái khi F5 lại trang
  initAuth: () => {
    const savedUser = localStorage.getItem("user");
    const accessToken = localStorage.getItem("accessToken");

    if (savedUser && accessToken) {
      try {
        const userObj: UserDTO = JSON.parse(savedUser);
        // Nếu userObj chưa có role, giải mã từ token
        if (!userObj.role) {
          const decoded = parseToken(accessToken);
          userObj.role = decoded.role;
          localStorage.setItem("user", JSON.stringify(userObj));
        }
        set({ user: userObj, isAuthenticated: true, isLoading: false });
        return;
      } catch {
        localStorage.removeItem("user");
      }
    }
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  login: async (data: LoginRequestDTO) => {
    set({ isLoading: true });
    try {
      const res = await AuthService.login(data);

      localStorage.setItem("accessToken", res.accessToken);
      localStorage.setItem("refreshToken", res.refreshToken);

      const decoded = parseToken(res.accessToken);
      const userRole = res.role || decoded.role || "USER";

      const user: UserDTO = {
        id: decoded.id,
        email: data.email,
        fullName: decoded.fullName || data.email,
        role: userRole,
      };

      localStorage.setItem("user", JSON.stringify(user));
      set({ user, isAuthenticated: true });

      // Tự động kết nối SignalR sau khi đăng nhập thành công
      signalRService.startConnection().catch(() => {});
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data: RegisterRequestDTO) => {
    set({ isLoading: true });
    try {
      const res = await AuthService.register(data);

      localStorage.setItem("accessToken", res.accessToken);
      localStorage.setItem("refreshToken", res.refreshToken);

      const decoded = parseToken(res.accessToken);
      const userRole = res.role || decoded.role || "USER";

      const user: UserDTO = {
        id: decoded.id,
        email: data.email,
        fullName: data.fullname,
        role: userRole,
      };

      localStorage.setItem("user", JSON.stringify(user));
      set({ user, isAuthenticated: true });

      // Tự động kết nối SignalR sau khi đăng ký thành công
      signalRService.startConnection().catch(() => {});
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true });
    const refreshToken = localStorage.getItem("refreshToken");

    // Dừng kết nối SignalR trước khi xóa token
    signalRService.stopConnection();

    try {
      if (refreshToken) {
        await AuthService.logout({ refreshToken });
      }
    } catch (error: unknown) {
      console.error("Lỗi khi gọi Logout API ở Backend:", error);
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
