import React, { useState } from 'react';
import type { AdminUserDTO } from '../../types/admin';

interface AdminUserTableProps {
  users: AdminUserDTO[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  search: string;
  statusFilter: 'all' | 'active' | 'inactive';
  isLoading: boolean;
  isToggling: boolean;
  togglingUserId: number | null;
  currentAdminId?: number;
  onSearchChange: (search: string) => void;
  onStatusFilterChange: (status: 'all' | 'active' | 'inactive') => void;
  onPageChange: (page: number) => void;
  onToggleStatus: (userId: number, currentActive: boolean, fullName: string) => void;
}

export const AdminUserTable: React.FC<AdminUserTableProps> = ({
  users,
  totalCount,
  pageNumber,
  pageSize,
  totalPages,
  search,
  statusFilter,
  isLoading,
  isToggling,
  togglingUserId,
  currentAdminId,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onToggleStatus,
}) => {
  const [searchInput, setSearchInput] = useState(search);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchChange(searchInput);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    onSearchChange('');
  };

  const getUserInitials = (name: string): string => {
    if (!name) return 'U';
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n.charAt(0))
      .join('')
      .toUpperCase();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden flex flex-col">
      {/* Table Header Controls */}
      <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              🔍
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo tên hoặc email người dùng..."
              className="w-full pl-9 pr-9 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition"
          >
            Tìm
          </button>
        </form>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 self-start md:self-auto">
          <span className="text-xs text-gray-500 mr-1 font-medium">Lọc:</span>
          <button
            onClick={() => onStatusFilterChange('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              statusFilter === 'all'
                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Tất cả ({totalCount})
          </button>
          <button
            onClick={() => onStatusFilterChange('active')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              statusFilter === 'active'
                ? 'bg-emerald-50 text-emerald-700 font-semibold'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Hoạt động
          </button>
          <button
            onClick={() => onStatusFilterChange('inactive')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              statusFilter === 'inactive'
                ? 'bg-rose-50 text-rose-700 font-semibold'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Đã vô hiệu hóa
          </button>
        </div>
      </div>

      {/* Table Data */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/70 border-b border-gray-100 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              <th className="py-3 px-5">ID</th>
              <th className="py-3 px-5">Người dùng</th>
              <th className="py-3 px-5">Vai trò</th>
              <th className="py-3 px-5">Trạng thái</th>
              <th className="py-3 px-5">Hoạt động</th>
              <th className="py-3 px-5">Ngày tạo</th>
              <th className="py-3 px-5 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-gray-500">
                  <div className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
                    <span>Đang tải danh sách người dùng...</span>
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-gray-400">
                  Không tìm thấy người dùng nào phù hợp với bộ lọc.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isCurrentAdmin = currentAdminId !== undefined && u.id === currentAdminId;
                const isRowToggling = isToggling && togglingUserId === u.id;
                const initials = getUserInitials(u.fullName);

                return (
                  <tr key={u.id} className="hover:bg-gray-50/60 transition">
                    {/* ID */}
                    <td className="py-3.5 px-5 font-mono text-gray-500">#{u.id}</td>

                    {/* FullName & Email */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                          {initials}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 flex items-center gap-1.5">
                            {u.fullName}
                            {isCurrentAdmin && (
                              <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-medium">
                                Bạn
                              </span>
                            )}
                          </div>
                          <div className="text-gray-500 text-[11px]">{u.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-3.5 px-5">
                      {u.role === 'ADMIN' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                          👑 ADMIN
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-700">
                          USER
                        </span>
                      )}
                    </td>

                    {/* IsActive Status */}
                    <td className="py-3.5 px-5">
                      {u.isActive ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          Đang hoạt động
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                          Đã vô hiệu hóa
                        </span>
                      )}
                    </td>

                    {/* Messages & Groups */}
                    <td className="py-3.5 px-5 text-gray-600">
                      <div className="text-[11px]">
                        <span>✉️ {u.messageCount} tin nhắn</span>
                      </div>
                      <div className="text-[11px] text-gray-400">
                        <span>👥 {u.conversationCount} hội thoại</span>
                      </div>
                    </td>

                    {/* CreatedAt */}
                    <td className="py-3.5 px-5 text-gray-500 text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString('vi-VN', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-5 text-right">
                      {isCurrentAdmin ? (
                        <span className="text-[11px] text-gray-400 italic">
                          Tài khoản hiện tại
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={isRowToggling}
                          onClick={() => onToggleStatus(u.id, u.isActive, u.fullName)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1.5 ${
                            u.isActive
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                          }`}
                        >
                          {isRowToggling ? (
                            <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                          ) : u.isActive ? (
                            <>
                              <span>✕</span>
                              <span>Tắt người dùng</span>
                            </>
                          ) : (
                            <>
                              <span>✓</span>
                              <span>Bật người dùng</span>
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
        <div>
          <span>Hiển thị </span>
          <span className="font-semibold text-gray-900">
            {totalCount === 0 ? 0 : (pageNumber - 1) * pageSize + 1}
          </span>
          <span> - </span>
          <span className="font-semibold text-gray-900">
            {Math.min(pageNumber * pageSize, totalCount)}
          </span>
          <span> trên tổng số </span>
          <span className="font-semibold text-gray-900">{totalCount}</span>
          <span> người dùng</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pageNumber <= 1 || isLoading}
            onClick={() => onPageChange(pageNumber - 1)}
            className="px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-xs font-medium hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none transition"
          >
            ← Trước
          </button>
          <span className="px-2 font-medium">
            Trang {pageNumber} / {Math.max(1, totalPages)}
          </span>
          <button
            type="button"
            disabled={pageNumber >= totalPages || isLoading}
            onClick={() => onPageChange(pageNumber + 1)}
            className="px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-xs font-medium hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none transition"
          >
            Sau →
          </button>
        </div>
      </div>
    </div>
  );
};

