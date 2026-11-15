using System;
using System.Collections.Generic;

namespace Messenger.Application.Admin.DTOs
{
    public class DashboardStatsDto
    {
        public UserStatsDto UserStats { get; set; } = new();
        public ConversationStatsDto ConversationStats { get; set; } = new();
        public MessageStatsDto MessageStats { get; set; } = new();
        public List<DailyActivityDto> RecentActivity { get; set; } = new();
        public int OnlineUsersCount { get; set; }
    }

    public class UserStatsDto
    {
        public int TotalUsers { get; set; }
        public int ActiveUsers { get; set; }
        public int DisabledUsers { get; set; }
        public int NewUsersToday { get; set; }
    }

    public class ConversationStatsDto
    {
        public int TotalConversations { get; set; }
        public int PrivateConversations { get; set; }
        public int GroupConversations { get; set; }
    }

    public class MessageStatsDto
    {
        public int TotalMessages { get; set; }
        public int MessagesToday { get; set; }
        public int TextMessageCount { get; set; }
        public int ImageMessageCount { get; set; }
        public int EmojiMessageCount { get; set; }
    }

    public class DailyActivityDto
    {
        public string Date { get; set; } = string.Empty;
        public int MessageCount { get; set; }
    }
}

