using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Messenger.Application.Admin.DTOs;
using Messenger.Application.Admin.Interfaces;
using Messenger.Application.Common;
using Messenger.Application.Common.Exceptions;
using Messenger.Application.Common.Interfaces;
using Messenger.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Messenger.Application.Admin.Services
{
    public class AdminService : IAdminService
    {
        private readonly IApplicationDbContext _context;
        private readonly IAdminNotificationService _adminNotificationService;

        public AdminService(IApplicationDbContext context,IAdminNotificationService adminNotificationService)
        {
            _context = context;
            _adminNotificationService = adminNotificationService;
        }

       public async Task<DashboardStatsDto> GetDashboardStatsAsync(CancellationToken cancellationToken = default)
        {
            var todayUtc = DateTime.UtcNow.Date;
            var sevenDaysAgoUtc = todayUtc.AddDays(-6);

            // 1. User stats (Sequential)
            var totalUsers = await _context.Users.CountAsync(cancellationToken);
            var activeUsers = await _context.Users.CountAsync(u => u.IsActive, cancellationToken);
            var newUsersToday = await _context.Users.CountAsync(u => u.CreatedAt >= todayUtc, cancellationToken);

            // 2. Conversation stats (Combine logic to reduce DB calls)
            var totalConversations = await _context.Conversations.CountAsync(cancellationToken);
            var privateConversations = await _context.Conversations.CountAsync(c => c.Type == ConversationType.Private, cancellationToken);
            var groupConversations = totalConversations - privateConversations; // Calculate in memory

            // 3. Message stats (Sequential)
            var totalMessages = await _context.Messages.CountAsync(cancellationToken);
            var messagesToday = await _context.Messages.CountAsync(m => m.CreatedAt >= todayUtc, cancellationToken);
            var textMessageCount = await _context.Messages.CountAsync(m => m.MessageType == MessageType.Text, cancellationToken);
            var imageMessageCount = await _context.Messages.CountAsync(m => m.MessageType == MessageType.Image, cancellationToken);
            var emojiMessageCount = await _context.Messages.CountAsync(m => m.MessageType == MessageType.Emoji, cancellationToken);

            // 4. 7-day activity trend (Grouped in DB)
            var messagesLast7Days = await _context.Messages
                .Where(m => m.CreatedAt >= sevenDaysAgoUtc)
                .GroupBy(m => m.CreatedAt.Date) 
                .Select(g => new { 
                    Date = g.Key,
                    Count = g.Count()
                })
                .ToListAsync(cancellationToken);

            var groupedMessages = messagesLast7Days.ToDictionary(k => k.Date, v => v.Count);

            var recentActivity = Enumerable.Range(0, 7)
                .Select(offset => sevenDaysAgoUtc.AddDays(offset))
                .Select(date => new DailyActivityDto
                {
                    Date = date.ToString("yyyy-MM-dd"),
                    MessageCount = groupedMessages.ContainsKey(date) ? groupedMessages[date] : 0
                })
                .ToList();

            return new DashboardStatsDto
            {
                UserStats = new UserStatsDto
                {
                    TotalUsers = totalUsers,
                    ActiveUsers = activeUsers,
                    DisabledUsers = totalUsers - activeUsers, 
                    NewUsersToday = newUsersToday
                },
                ConversationStats = new ConversationStatsDto
                {
                    TotalConversations = totalConversations,
                    PrivateConversations = privateConversations,
                    GroupConversations = groupConversations
                },
                MessageStats = new MessageStatsDto
                {
                    TotalMessages = totalMessages,
                    MessagesToday = messagesToday,
                    TextMessageCount = textMessageCount,
                    ImageMessageCount = imageMessageCount,
                    EmojiMessageCount = emojiMessageCount
                },
                RecentActivity = recentActivity,
                OnlineUsersCount = 0 
            };
        }

        public async Task<PagedResult<AdminUserListItemDto>> GetUsersAsync(UserFilterDto filter, CancellationToken cancellationToken = default)
        {
            var query = _context.Users
                .AsNoTracking();

            if (!string.IsNullOrWhiteSpace(filter.Search))
            {
                var search = filter.Search.Trim();
                query = query.Where(u =>
                    EF.Functions.ILike(u.FullName, $"%{search}%") ||
                    EF.Functions.ILike(u.Email, $"%{search}%"));
            }

           if (!string.IsNullOrWhiteSpace(filter.Status) && !filter.Status.Equals("all", StringComparison.OrdinalIgnoreCase))
            {
                if (filter.Status.Equals("active", StringComparison.OrdinalIgnoreCase))
                {
                    query = query.Where(u => u.IsActive);
                }
                else if (filter.Status.Equals("inactive", StringComparison.OrdinalIgnoreCase))
                {
                    query = query.Where(u => !u.IsActive);
                }
            }

            var totalCount = await query.CountAsync(cancellationToken);
            // Chặn cả cận dưới và cận trên (tối đa 50 item/trang) để bảo vệ RAM
            var pageNumber = Math.Max(1, filter.PageNumber);
            var pageSize = Math.Clamp(filter.PageSize, 1, 50);

            var items = await query
                .OrderBy(u => u.Role.Name == "ADMIN" ? 0 : 1)
                .ThenByDescending(u => u.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(u => new AdminUserListItemDto
                {
                    Id = u.Id,
                    Email = u.Email,
                    FullName = u.FullName,
                    Role = u.Role.Name, // EF Core tự động JOIN bảng Role tại đây
                    IsActive = u.IsActive,
                    CreatedAt = u.CreatedAt,
                    UpdatedAt = u.UpdatedAt,
                    MessageCount = u.Messages.Count(),
                    ConversationCount = u.ConversationMemberships.Count(cm => cm.LeftAt == null)
                })
                .ToListAsync(cancellationToken);

            return new PagedResult<AdminUserListItemDto>
            {
                Items = items,
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }

        public async Task<ToggleUserStatusResultDto> ToggleUserStatusAsync(int adminUserId, int targetUserId, CancellationToken cancellationToken = default)
        {
            if (adminUserId == targetUserId)
            {
                throw new BadRequestException("You can't deactivate your own account.");
            }

            var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == targetUserId, cancellationToken);

            if (user == null)
            {
                throw new NotFoundException("User is not existed.");
            }
            var nowUtc = DateTime.UtcNow;
            user.IsActive = !user.IsActive;
            user.UpdatedAt = nowUtc;

            await _context.SaveChangesAsync(cancellationToken);
            // Nếu người dùng bị vô hiệu hóa, thu hồi toàn bộ Refresh Token của họ để buộc đăng xuất
            // cập nhật trực tiếp dưới database để tránh lãng phí bộ nhớ ram, 
            // sử dụng ExecuteUpdateAsync để cập nhật trực tiếp xuống database không thông qua Entity Framework, cách này sẽ giúp giảm tải cho EF
            if (!user.IsActive)
            {
                await _context.RefreshTokens
                    .Where(rt => rt.UserId == targetUserId && rt.RevokedAt == null)
                    .ExecuteUpdateAsync(setters => setters  // SetProperty là cập nhật giá trị cho property đó
                        .SetProperty(rt => rt.RevokedAt, nowUtc), cancellationToken); 
                // sau khi cập nhật trực tiếp thu hồi refreshtoken, dùng SignalR ép logout ngay
                await _adminNotificationService.ForceLogoutUserAsync(
                    targetUserId, "Your account has been deactivated by an administrator.", cancellationToken);
            }

            return new ToggleUserStatusResultDto
            {
                UserId = user.Id,
                IsActive = user.IsActive,
                Message = user.IsActive
                    ? $"Activated '{user.FullName}' successfully."
                    : $"Deactivated '{user.FullName}' successfully."
            };
        }
    }
}
