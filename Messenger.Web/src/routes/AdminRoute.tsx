import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';

export const AdminRoute: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-50 text-xs font-semibold text-gray-500">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
          <span>Đang kiểm tra quyền truy cập...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Chặn người dùng thường (USER) truy cập vào khu vực quản trị Admin
  if (user?.role !== 'ADMIN') {
    return <Navigate to="/chat" replace />;
  }

  return <Outlet />;
};

