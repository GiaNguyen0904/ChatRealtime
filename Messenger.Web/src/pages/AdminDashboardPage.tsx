import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/useAuthStore';
import { useAdminStore } from '../stores/useAdminStore';
import { AdminNav } from '../components/admin/AdminNav';
import { AdminStatCards } from '../components/admin/AdminStatCards';
import { AdminActivityTrend } from '../components/admin/AdminActivityTrend';
import { AdminUserTable } from '../components/admin/AdminUserTable';

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const {
    stats,
    users,
    totalCount,
    pageNumber,
    pageSize,
    totalPages,
    search,
    statusFilter,
    isLoadingStats,
    isLoadingUsers,
    isTogglingStatus,
    togglingUserId,
    error,
    successNotification,
    fetchStats,
    fetchUsers,
    setSearch,
    setStatusFilter,
    setPage,
    toggleUserStatus,
    clearNotification,
  } = useAdminStore();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'users'>('dashboard');

  useEffect(() => {
    fetchStats();
    fetchUsers();
  }, [fetchStats, fetchUsers]);

  // Tự động tắt thông báo sau 4 giây
  useEffect(() => {
    if (successNotification || error) {
      const timer = setTimeout(() => {
        clearNotification();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [successNotification, error, clearNotification]);

  const handleTabChange = (tab: 'dashboard' | 'users') => {
    setActiveTab(tab);
    if (tab === 'dashboard') {
      fetchStats();
    } else {
      fetchUsers();
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const handleSearchChange = (keyword: string) => {
    setSearch(keyword);
  };

  const handleStatusFilterChange = (status: 'all' | 'active' | 'inactive') => {
    setStatusFilter(status);
  };

  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handleToggleStatus = async (
    userId: number,
    currentActive: boolean,
    fullName: string
  ) => {
    const actionText = currentActive
      ? `Bạn có chắc chắn muốn VÔ HIỆU HÓA (tắt) tài khoản "${fullName}"? Người dùng này sẽ bị ngắt kết nối và không thể đăng nhập.`
      : `Bạn có muốn kích hoạt lại tài khoản "${fullName}" không?`;

    if (window.confirm(actionText)) {
      await toggleUserStatus(userId);
    }
  };

  const handleRefresh = () => {
    fetchStats();
    fetchUsers();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans antialiased text-gray-800">
      {/* 1. THANH ĐIỀU HƯỚNG ADMIN */}
      <AdminNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        userEmail={user?.email}
        onLogout={handleLogout}
      />

      {/* 2. KHU VỰC THÔNG BÁO TOAST */}
      {(successNotification || error) && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md transition-all animate-bounce">
          {successNotification && (
            <div className="bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3 text-xs font-semibold">
              <span>✓ {successNotification}</span>
              <button
                onClick={clearNotification}
                className="text-emerald-200 hover:text-white"
              >
                ✕
              </button>
            </div>
          )}
          {error && (
            <div className="bg-rose-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3 text-xs font-semibold">
              <span>✕ {error}</span>
              <button
                onClick={clearNotification}
                className="text-rose-200 hover:text-white"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. NỘI DUNG CHÍNH */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Header Title & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              {activeTab === 'dashboard'
                ? 'Bảng Điều Khiển Quản Trị'
                : 'Quản Lý Người Dùng Hệ Thống'}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Theo dõi số liệu thời gian thực, quản lý hội thoại và cấp quyền tài khoản
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              className="px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-50 shadow-2xs transition flex items-center gap-2"
            >
              <span>🔄</span>
              <span>Làm mới dữ liệu</span>
            </button>
          </div>
        </div>

        {/* TAB 1: DASHBOARD THỐNG KÊ */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Cards Thống kê */}
            <AdminStatCards stats={stats} loading={isLoadingStats} />

            {/* Biểu đồ xu hướng và phân bố */}
            <AdminActivityTrend stats={stats} />

            {/* Preview Quản lý Người dùng bên dưới Dashboard */}
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-gray-900">
                    Danh Sách Tài Khoản Mới Nhất
                  </h2>
                  <p className="text-xs text-gray-500">
                    Xem và quản lý nhanh trạng thái người dùng
                  </p>
                </div>
                <button
                  onClick={() => handleTabChange('users')}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  Xem toàn bộ ({totalCount}) →
                </button>
              </div>

              <AdminUserTable
                users={users}
                totalCount={totalCount}
                pageNumber={pageNumber}
                pageSize={pageSize}
                totalPages={totalPages}
                search={search}
                statusFilter={statusFilter}
                isLoading={isLoadingUsers}
                isToggling={isTogglingStatus}
                togglingUserId={togglingUserId}
                currentAdminId={user?.id}
                onSearchChange={handleSearchChange}
                onStatusFilterChange={handleStatusFilterChange}
                onPageChange={handlePageChange}
                onToggleStatus={handleToggleStatus}
              />
            </div>
          </div>
        )}

        {/* TAB 2: QUẢN LÝ NGƯỜI DÙNG */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <AdminUserTable
              users={users}
              totalCount={totalCount}
              pageNumber={pageNumber}
              pageSize={pageSize}
              totalPages={totalPages}
              search={search}
              statusFilter={statusFilter}
              isLoading={isLoadingUsers}
              isToggling={isTogglingStatus}
              togglingUserId={togglingUserId}
              currentAdminId={user?.id}
              onSearchChange={handleSearchChange}
              onStatusFilterChange={handleStatusFilterChange}
              onPageChange={handlePageChange}
              onToggleStatus={handleToggleStatus}
            />
          </div>
        )}
      </main>
    </div>
  );
};

