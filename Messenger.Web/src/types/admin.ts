export interface UserStatsDTO {
  totalUsers: number;
  activeUsers: number;
  disabledUsers: number;
  newUsersToday: number;
}

export interface ConversationStatsDTO {
  totalConversations: number;
  privateConversations: number;
  groupConversations: number;
}

export interface MessageStatsDTO {
  totalMessages: number;
  messagesToday: number;
  textMessageCount: number;
  imageMessageCount: number;
  emojiMessageCount: number;
}

export interface DailyActivityDTO {
  date: string;
  messageCount: number;
}

export interface DashboardStatsDTO {
  userStats: UserStatsDTO;
  conversationStats: ConversationStatsDTO;
  messageStats: MessageStatsDTO;
  recentActivity: DailyActivityDTO[];
  onlineUsersCount: number;
}

export interface AdminUserDTO {
  id: number;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  conversationCount: number;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface UserFilterParams {
  search?: string;
  status?: 'all' | 'active' | 'inactive';
  pageNumber?: number;
  pageSize?: number;
}

export interface ToggleStatusResultDTO {
  userId: number;
  isActive: boolean;
  message: string;
}

