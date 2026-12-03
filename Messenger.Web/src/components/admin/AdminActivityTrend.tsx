import React from 'react';
import type { DashboardStatsDTO } from '../../types/admin';

interface AdminActivityTrendProps {
  stats: DashboardStatsDTO | null;
}

export const AdminActivityTrend: React.FC<AdminActivityTrendProps> = ({ stats }) => {
  const recentActivity = stats?.recentActivity || [];
  const messageStats = stats?.messageStats || {
    totalMessages: 0,
    textMessageCount: 0,
    imageMessageCount: 0,
    emojiMessageCount: 0,
  };

  const total = messageStats.totalMessages > 0 ? messageStats.totalMessages : 1;
  const textPercent = Math.round((messageStats.textMessageCount / total) * 100);
  const imagePercent = Math.round((messageStats.imageMessageCount / total) * 100);
  const emojiPercent = Math.round((messageStats.emojiMessageCount / total) * 100);

  const maxCount = Math.max(
    1,
    ...recentActivity.map((a) => a.messageCount)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 7-Day Trend Chart */}
      <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-gray-900">Biểu đồ Tin nhắn (7 ngày qua)</h3>
            <p className="text-xs text-gray-500 mt-0.5">Số lượng tin nhắn được gửi theo ngày trong tuần</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg">
            Cập nhật Realtime
          </span>
        </div>

        {recentActivity.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-xs text-gray-400">
            Chưa có dữ liệu hoạt động 7 ngày qua.
          </div>
        ) : (
          <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 px-2">
            {recentActivity.map((day) => {
              const heightPercent = Math.max(12, Math.round((day.messageCount / maxCount) * 100));
              const displayDate = day.date.substring(5); // MM-DD
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[11px] font-semibold text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity">
                    {day.messageCount} msg
                  </span>
                  <div className="w-full max-w-[42px] bg-gray-100 rounded-xl overflow-hidden h-36 flex items-end">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-xl transition-all duration-500 group-hover:from-indigo-700 group-hover:to-indigo-500"
                    ></div>
                  </div>
                  <span className="text-[11px] font-medium text-gray-500">{displayDate}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Message Type Distribution */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-gray-900 mb-1">Phân bố Loại Tin nhắn</h3>
          <p className="text-xs text-gray-500 mb-6">Thống kê nội dung tin nhắn được trao đổi</p>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-gray-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  Văn bản (TEXT)
                </span>
                <span className="font-bold">{messageStats.textMessageCount} ({textPercent}%)</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div style={{ width: `${textPercent}%` }} className="h-full bg-blue-500 rounded-full"></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-gray-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  Hình ảnh (IMAGE)
                </span>
                <span className="font-bold">{messageStats.imageMessageCount} ({imagePercent}%)</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div style={{ width: `${imagePercent}%` }} className="h-full bg-emerald-500 rounded-full"></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-gray-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  Biểu cảm (EMOJI)
                </span>
                <span className="font-bold">{messageStats.emojiMessageCount} ({emojiPercent}%)</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div style={{ width: `${emojiPercent}%` }} className="h-full bg-amber-500 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 text-xs text-gray-500 flex items-center justify-between">
          <span>Tổng số tin nhắn</span>
          <span className="font-bold text-gray-900">{messageStats.totalMessages}</span>
        </div>
      </div>
    </div>
  );
};

