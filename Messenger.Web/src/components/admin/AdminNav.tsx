import React from 'react';
import { useNavigate } from 'react-router-dom';

interface AdminNavProps {
  activeTab: 'dashboard' | 'users';
  onTabChange: (tab: 'dashboard' | 'users') => void;
  userEmail?: string;
  onLogout: () => void;
}

export const AdminNav: React.FC<AdminNavProps> = ({
  activeTab,
  onTabChange,
  userEmail,
  onLogout,
}) => {
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-10 shadow-sm flex-shrink-0">
      {/* Logo & Navigation Tabs */}
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 font-bold text-indigo-600 text-base">
            <span className="w-8 h-8 bg-indigo-600 text-white rounded-xl flex items-center justify-center text-sm shadow-sm font-black">
              M
            </span>
            <span>Messenger</span>
          </div>
          <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-indigo-200 uppercase tracking-wider">
            Admin Console
          </span>
        </div>

        {/* Tab Switching */}
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl border border-gray-200/70">
          <button
            onClick={() => onTabChange('dashboard')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-medium text-xs transition-all ${
              activeTab === 'dashboard'
                ? 'bg-white text-indigo-600 shadow-sm font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            📊 Tổng quan & Thống kê
          </button>

          <button
            onClick={() => onTabChange('users')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-medium text-xs transition-all ${
              activeTab === 'users'
                ? 'bg-white text-indigo-600 shadow-sm font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            👥 Quản lý Người dùng
          </button>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Switch to Chat page */}
        <button
          onClick={() => navigate('/chat')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 transition border border-gray-200"
          title="Chuyển sang giao diện nhắn tin"
        >
          💬 Đến phòng Chat
        </button>

        {/* Server status pill */}
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200/60">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Hệ thống Hoạt động</span>
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition border border-rose-100"
        >
          🚪 Đăng xuất ({userEmail ? userEmail.split('@')[0] : 'Admin'})
        </button>
      </div>
    </header>
  );
};

