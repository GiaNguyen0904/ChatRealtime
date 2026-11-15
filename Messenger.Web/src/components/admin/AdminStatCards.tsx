import React from 'react';
import type { DashboardStatsDTO } from '../../types/admin';

interface AdminStatCardsProps {
  stats: DashboardStatsDTO | null;
  loading: boolean;
}

export const AdminStatCards: React.FC<AdminStatCardsProps> = ({ stats, loading }) => {
  if (loading && !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm animate-pulse h-36">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-8 bg-gray-300 rounded w-1/3 mb-3"></div>
            <div className="h-3 bg-gray-100 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  const userStats = stats?.userStats || { totalUsers: 0, activeUsers: 0, disabledUsers: 0, newUsersToday: 0 };
  const convStats = stats?.conversationStats || { totalConversations: 0, privateConversations: 0, groupConversations: 0 };
  const msgStats = stats?.messageStats || { totalMessages: 0, messagesToday: 0, textMessageCount: 0, imageMessageCount: 0, emojiMessageCount: 0 };
  const onlineCount = stats?.onlineUsersCount || 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* 1. NGƯỜI DÙNG */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Người dùng</span>
          <span className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
            👥
          </span>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-3xl font-extrabold text-gray-900">{userStats.totalUsers}</span>
          <span className="text-xs text-gray-500 font-medium">tổng tài khoản</span>
        </div>
        <div className="flex items-center gap-2 pt-2 border-t border-gray-100 text-xs">
          <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md">
            ● {userStats.activeUsers} hoạt động
          </span>
          <span className="text-rose-600 font-semibold bg-rose-50 px-2 py-0.5 rounded-md">
            ✕ {userStats.disabledUsers} đã tắt
          </span>
          {userStats.newUsersToday > 0 && (
            <span className="text-blue-600 font-medium ml-auto">
              +{userStats.newUsersToday} hôm nay
            </span>
          )}
        </div>
      </div>

      {/* 2. HỘI THOẠI & NHÓM */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Hội thoại & Nhóm</span>
          <span className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg">
            💬
          </span>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-3xl font-extrabold text-gray-900">{convStats.totalConversations}</span>
          <span className="text-xs text-gray-500 font-medium">tổng cuộc trò chuyện</span>
        </div>
        <div className="flex items-center gap-2 pt-2 border-t border-gray-100 text-xs text-gray-600">
          <span className="bg-gray-100 px-2.5 py-0.5 rounded-md font-medium">
            👤 {convStats.privateConversations} Chat 1-1
          </span>
          <span className="bg-gray-100 px-2.5 py-0.5 rounded-md font-medium">
            👥 {convStats.groupConversations} Nhóm chat
          </span>
        </div>
      </div>

      {/* 3. TIN NHẮN */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Lưu lượng Tin nhắn</span>
          <span className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-lg">
            ✉️
          </span>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-3xl font-extrabold text-gray-900">{msgStats.totalMessages}</span>
          <span className="text-xs text-purple-600 font-semibold bg-purple-50 px-2 py-0.5 rounded-md">
            +{msgStats.messagesToday} hôm nay
          </span>
        </div>
        <div className="flex items-center gap-1.5 pt-2 border-t border-gray-100 text-[11px] text-gray-500">
          <span>📝 {msgStats.textMessageCount} Văn bản</span>
          <span>•</span>
          <span>🖼️ {msgStats.imageMessageCount} Ảnh</span>
          <span>•</span>
          <span>😀 {msgStats.emojiMessageCount} Emoji</span>
        </div>
      </div>

      {/* 4. TRỰC TUYẾN REALTIME */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Realtime Online</span>
          <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
            ⚡
          </span>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-3xl font-extrabold text-emerald-600 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></span>
            {onlineCount}
          </span>
          <span className="text-xs text-gray-500 font-medium">user đang kết nối</span>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs text-gray-500">
          <span>Tỷ lệ hoạt động</span>
          <span className="font-semibold text-gray-800">
            {userStats.totalUsers > 0
              ? `${Math.round((userStats.activeUsers / userStats.totalUsers) * 100)}%`
              : '0%'}
          </span>
        </div>
      </div>
    </div>
  );
};

