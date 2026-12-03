using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Messenger.Domain.Entities;
using Messenger.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Messenger.Infrastructure.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(ApplicationDbContext context)
        {
            // Apply các Migrations còn thiếu nếu DB chưa cập nhật đầy đủ
            if ((await context.Database.GetPendingMigrationsAsync()).Any())
            {
                await context.Database.MigrateAsync();
            }

            // 1. Seed Roles nếu chưa có
            if (!await context.Roles.AnyAsync())
            {
                var roles = new List<Role>
                {
                    new Role
                    {
                        Name = "ADMIN",
                        Description = "Quản trị viên hệ thống",
                        CreatedAt = DateTime.UtcNow
                    },
                    new Role
                    {
                        Name = "USER",
                        Description = "Người dùng tiêu chuẩn",
                        CreatedAt = DateTime.UtcNow
                    }
                };
                await context.Roles.AddRangeAsync(roles);
                await context.SaveChangesAsync();
            }

            var adminRole = await context.Roles.FirstAsync(r => r.Name == "ADMIN");
            var userRole = await context.Roles.FirstAsync(r => r.Name == "USER");

            // 2. Seed Admin user mặc định
            string adminEmail = "admin@chatrealtime.com";
            if (!await context.Users.AnyAsync(u => u.Email == adminEmail))
            {
                var adminUser = new User
                {
                    Email = adminEmail,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                    RoleId = adminRole.Id,
                    FullName = "Admin User",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                await context.Users.AddAsync(adminUser);
                await context.SaveChangesAsync();
            }

            // 3. Seed Danh sách Demo Users mẫu phục vụ kiểm thử và demo Phase 6
            string demoCheckEmail = "alice@example.com";
            if (!await context.Users.AnyAsync(u => u.Email == demoCheckEmail))
            {
                string defaultUserPassword = BCrypt.Net.BCrypt.HashPassword("User@123");

                var alice = new User
                {
                    Email = "alice@example.com",
                    PasswordHash = defaultUserPassword,
                    RoleId = userRole.Id,
                    FullName = "Alice Nguyen",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-10),
                    UpdatedAt = DateTime.UtcNow.AddDays(-10)
                };

                var bob = new User
                {
                    Email = "bob@example.com",
                    PasswordHash = defaultUserPassword,
                    RoleId = userRole.Id,
                    FullName = "Bob Tran",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-10),
                    UpdatedAt = DateTime.UtcNow.AddDays(-10)
                };

                var charlie = new User
                {
                    Email = "charlie@example.com",
                    PasswordHash = defaultUserPassword,
                    RoleId = userRole.Id,
                    FullName = "Charlie Le",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-8),
                    UpdatedAt = DateTime.UtcNow.AddDays(-8)
                };

                var daisy = new User
                {
                    Email = "daisy@example.com",
                    PasswordHash = defaultUserPassword,
                    RoleId = userRole.Id,
                    FullName = "Daisy Pham",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-6),
                    UpdatedAt = DateTime.UtcNow.AddDays(-6)
                };

                var eric = new User
                {
                    Email = "eric@example.com",
                    PasswordHash = defaultUserPassword,
                    RoleId = userRole.Id,
                    FullName = "Eric Vu",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-4),
                    UpdatedAt = DateTime.UtcNow.AddDays(-4)
                };

                var spammer = new User
                {
                    Email = "spammer@example.com",
                    PasswordHash = defaultUserPassword,
                    RoleId = userRole.Id,
                    FullName = "Spam Account",
                    IsActive = false, // Tài khoản đã bị vô hiệu hóa để demo màn hình Admin
                    CreatedAt = DateTime.UtcNow.AddDays(-2),
                    UpdatedAt = DateTime.UtcNow.AddDays(-1)
                };

                await context.Users.AddRangeAsync(alice, bob, charlie, daisy, eric, spammer);
                await context.SaveChangesAsync();

                // 4. Seed Quan hệ bạn bè (Friendships) - Tuân thủ CHECK constraint "UserId" < "FriendId"
                void AddFriendship(User u1, User u2)
                {
                    var minId = Math.Min(u1.Id, u2.Id);
                    var maxId = Math.Max(u1.Id, u2.Id);
                    context.Friendships.Add(new Friendship
                    {
                        UserId = minId,
                        FriendId = maxId,
                        CreatedAt = DateTime.UtcNow.AddDays(-5)
                    });
                }

                AddFriendship(alice, bob);
                AddFriendship(alice, charlie);
                AddFriendship(alice, daisy);
                AddFriendship(bob, charlie);

                // 5. Seed Lời mời kết bạn đang chờ (Pending Friend Request)
                context.FriendRequests.Add(new FriendRequest
                {
                    SenderId = eric.Id,
                    ReceiverId = alice.Id,
                    Status = FriendRequestStatus.Pending,
                    CreatedAt = DateTime.UtcNow.AddHours(-3),
                    UpdatedAt = DateTime.UtcNow.AddHours(-3)
                });

                // 6. Seed Cuộc trò chuyện riêng 1-1 (Private Conversation: Alice & Bob)
                var minAB = Math.Min(alice.Id, bob.Id);
                var maxAB = Math.Max(alice.Id, bob.Id);
                var privateConv = new Conversation
                {
                    Type = ConversationType.Private,
                    DirectKey = $"{minAB}_{maxAB}",
                    CreatedAt = DateTime.UtcNow.AddDays(-3),
                    UpdatedAt = DateTime.UtcNow.AddMinutes(-10)
                };
                context.Conversations.Add(privateConv);
                await context.SaveChangesAsync();

                context.ConversationMembers.AddRange(
                    new ConversationMember
                    {
                        ConversationId = privateConv.Id,
                        UserId = alice.Id,
                        Role = ConversationMemberRole.Member,
                        JoinedAt = DateTime.UtcNow.AddDays(-3)
                    },
                    new ConversationMember
                    {
                        ConversationId = privateConv.Id,
                        UserId = bob.Id,
                        Role = ConversationMemberRole.Member,
                        JoinedAt = DateTime.UtcNow.AddDays(-3)
                    }
                );

                context.Messages.AddRange(
                    new Message
                    {
                        ConversationId = privateConv.Id,
                        SenderId = alice.Id,
                        Content = "Chào Bob! Bạn có đang online không?",
                        MessageType = MessageType.Text,
                        CreatedAt = DateTime.UtcNow.AddHours(-2)
                    },
                    new Message
                    {
                        ConversationId = privateConv.Id,
                        SenderId = bob.Id,
                        Content = "Chào Alice, mình đây! Dự án thế nào rồi?",
                        MessageType = MessageType.Text,
                        CreatedAt = DateTime.UtcNow.AddHours(-1)
                    },
                    new Message
                    {
                        ConversationId = privateConv.Id,
                        SenderId = alice.Id,
                        Content = "Mọi thứ đang chạy rất mượt 👍",
                        MessageType = MessageType.Emoji,
                        CreatedAt = DateTime.UtcNow.AddMinutes(-30)
                    },
                    new Message
                    {
                        ConversationId = privateConv.Id,
                        SenderId = bob.Id,
                        Content = "Tuyệt vời! Sẵn sàng demo rồi 🚀",
                        MessageType = MessageType.Emoji,
                        CreatedAt = DateTime.UtcNow.AddMinutes(-10)
                    }
                );

                // 7. Seed Nhóm trò chuyện (Group Conversation: Team Dev Realtime)
                var groupConv = new Conversation
                {
                    Type = ConversationType.Group,
                    Title = "Team Dev Realtime",
                    CreatedAt = DateTime.UtcNow.AddDays(-4),
                    UpdatedAt = DateTime.UtcNow.AddMinutes(-5)
                };
                context.Conversations.Add(groupConv);
                await context.SaveChangesAsync();

                context.ConversationMembers.AddRange(
                    new ConversationMember
                    {
                        ConversationId = groupConv.Id,
                        UserId = alice.Id,
                        Role = ConversationMemberRole.Owner,
                        JoinedAt = DateTime.UtcNow.AddDays(-4)
                    },
                    new ConversationMember
                    {
                        ConversationId = groupConv.Id,
                        UserId = bob.Id,
                        Role = ConversationMemberRole.Member,
                        JoinedAt = DateTime.UtcNow.AddDays(-4)
                    },
                    new ConversationMember
                    {
                        ConversationId = groupConv.Id,
                        UserId = charlie.Id,
                        Role = ConversationMemberRole.Member,
                        JoinedAt = DateTime.UtcNow.AddDays(-4)
                    },
                    new ConversationMember
                    {
                        ConversationId = groupConv.Id,
                        UserId = daisy.Id,
                        Role = ConversationMemberRole.Member,
                        JoinedAt = DateTime.UtcNow.AddDays(-4)
                    }
                );

                context.Messages.AddRange(
                    new Message
                    {
                        ConversationId = groupConv.Id,
                        SenderId = alice.Id,
                        Content = "Chào mừng mọi người tham gia nhóm Team Dev Realtime!",
                        MessageType = MessageType.Text,
                        CreatedAt = DateTime.UtcNow.AddHours(-5)
                    },
                    new Message
                    {
                        ConversationId = groupConv.Id,
                        SenderId = charlie.Id,
                        Content = "Chào team! Sẵn sàng chiến Phase 6 💪",
                        MessageType = MessageType.Text,
                        CreatedAt = DateTime.UtcNow.AddHours(-3)
                    },
                    new Message
                    {
                        ConversationId = groupConv.Id,
                        SenderId = daisy.Id,
                        Content = "Chào cả nhà! 😊",
                        MessageType = MessageType.Emoji,
                        CreatedAt = DateTime.UtcNow.AddMinutes(-5)
                    }
                );

                await context.SaveChangesAsync();
            }
        }
    }
}
