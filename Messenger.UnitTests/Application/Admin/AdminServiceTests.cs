using System;
using System.Linq;
using System.Threading.Tasks;
using FluentAssertions;
using Messenger.Application.Admin.DTOs;
using Messenger.Application.Admin.Interfaces;
using Messenger.Application.Admin.Services;
using Messenger.Application.Common;
using Messenger.Application.Common.Exceptions;
using Messenger.Domain.Entities;
using Messenger.Domain.Enums;
using Messenger.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;

namespace Messenger.UnitTests.Application.Admin
{
    public class AdminServiceTests
    {
        private ApplicationDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            return new ApplicationDbContext(options);
        }

        private readonly Mock<IAdminNotificationService> _notificationMock = new();

        [Fact]
        public async Task GetDashboardStatsAsync_ShouldReturnAccurateCounts()
        {
            // Arrange
            using var dbContext = GetInMemoryDbContext();

            var adminRole = new Role { Id = 1, Name = "ADMIN", CreatedAt = DateTime.UtcNow };
            var userRole = new Role { Id = 2, Name = "USER", CreatedAt = DateTime.UtcNow };
            dbContext.Roles.AddRange(adminRole, userRole);

            var admin = new User { Id = 1, Email = "admin@test.com", FullName = "Admin", RoleId = 1, IsActive = true, CreatedAt = DateTime.UtcNow, PasswordHash = "hash" };
            var user1 = new User { Id = 2, Email = "user1@test.com", FullName = "User One", RoleId = 2, IsActive = true, CreatedAt = DateTime.UtcNow, PasswordHash = "hash" };
            var user2 = new User { Id = 3, Email = "user2@test.com", FullName = "User Two", RoleId = 2, IsActive = false, CreatedAt = DateTime.UtcNow, PasswordHash = "hash" };
            dbContext.Users.AddRange(admin, user1, user2);

            var privConv = new Conversation { Id = 1, Type = ConversationType.Private, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            var groupConv = new Conversation { Id = 2, Type = ConversationType.Group, Title = "Test Group", CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            dbContext.Conversations.AddRange(privConv, groupConv);

            var msg1 = new Message { Id = 1, ConversationId = 1, SenderId = 2, Content = "Hello", MessageType = MessageType.Text, CreatedAt = DateTime.UtcNow };
            var msg2 = new Message { Id = 2, ConversationId = 2, SenderId = 1, Content = "img.png", MessageType = MessageType.Image, CreatedAt = DateTime.UtcNow };
            var msg3 = new Message { Id = 3, ConversationId = 2, SenderId = 2, Content = "👍", MessageType = MessageType.Emoji, CreatedAt = DateTime.UtcNow };
            dbContext.Messages.AddRange(msg1, msg2, msg3);

            await dbContext.SaveChangesAsync();

            var sut = new AdminService(dbContext, _notificationMock.Object);

            // Act
            var stats = await sut.GetDashboardStatsAsync();

            // Assert
            stats.Should().NotBeNull();
            stats.UserStats.TotalUsers.Should().Be(3);
            stats.UserStats.ActiveUsers.Should().Be(2);
            stats.UserStats.DisabledUsers.Should().Be(1);
            stats.UserStats.NewUsersToday.Should().Be(3);

            stats.ConversationStats.TotalConversations.Should().Be(2);
            stats.ConversationStats.PrivateConversations.Should().Be(1);
            stats.ConversationStats.GroupConversations.Should().Be(1);

            stats.MessageStats.TotalMessages.Should().Be(3);
            stats.MessageStats.MessagesToday.Should().Be(3);
            stats.MessageStats.TextMessageCount.Should().Be(1);
            stats.MessageStats.ImageMessageCount.Should().Be(1);
            stats.MessageStats.EmojiMessageCount.Should().Be(1);

            stats.RecentActivity.Should().HaveCount(7);
        }

        [Fact]
        public async Task GetUsersAsync_ShouldFilterAndPaginateCorrectly()
        {
            // Arrange
            using var dbContext = GetInMemoryDbContext();

            var role = new Role { Id = 2, Name = "USER", CreatedAt = DateTime.UtcNow };
            dbContext.Roles.Add(role);

            var user1 = new User { Id = 1, Email = "alice@test.com", FullName = "Alice Smith", RoleId = 2, IsActive = true, CreatedAt = DateTime.UtcNow, PasswordHash = "hash" };
            var user2 = new User { Id = 2, Email = "bob@test.com", FullName = "Bob Johnson", RoleId = 2, IsActive = false, CreatedAt = DateTime.UtcNow, PasswordHash = "hash" };
            var user3 = new User { Id = 3, Email = "charlie@test.com", FullName = "Charlie Smith", RoleId = 2, IsActive = true, CreatedAt = DateTime.UtcNow, PasswordHash = "hash" };
            dbContext.Users.AddRange(user1, user2, user3);
            await dbContext.SaveChangesAsync();

            var sut = new AdminService(dbContext, _notificationMock.Object);

            // Act - Search "Smith"
            var searchResult = await sut.GetUsersAsync(new UserFilterDto { Search = "Smith", PageNumber = 1, PageSize = 10 });
            // Act - Filter inactive
            var inactiveResult = await sut.GetUsersAsync(new UserFilterDto { Status = "inactive", PageNumber = 1, PageSize = 10 });

            // Assert
            searchResult.TotalCount.Should().Be(2);
            searchResult.Items.Should().Contain(u => u.Email == "alice@test.com");
            searchResult.Items.Should().Contain(u => u.Email == "charlie@test.com");

            inactiveResult.TotalCount.Should().Be(1);
            inactiveResult.Items[0].Email.Should().Be("bob@test.com");
            inactiveResult.Items[0].IsActive.Should().BeFalse();
        }

        [Fact]
        public async Task ToggleUserStatusAsync_ShouldToggleStatusAndRevokeTokens_WhenDeactivating()
        {
            // Arrange
            using var dbContext = GetInMemoryDbContext();

            var role = new Role { Id = 2, Name = "USER", CreatedAt = DateTime.UtcNow };
            dbContext.Roles.Add(role);

            var user = new User { Id = 10, Email = "user@test.com", FullName = "Regular User", RoleId = 2, IsActive = true, CreatedAt = DateTime.UtcNow, PasswordHash = "hash" };
            var token1 = new RefreshToken { Id = 1, UserId = 10, TokenHash = "tok1", ExpiresAt = DateTime.UtcNow.AddDays(7), CreatedAt = DateTime.UtcNow };
            var token2 = new RefreshToken { Id = 2, UserId = 10, TokenHash = "tok2", ExpiresAt = DateTime.UtcNow.AddDays(7), CreatedAt = DateTime.UtcNow };
            dbContext.Users.Add(user);
            dbContext.RefreshTokens.AddRange(token1, token2);
            await dbContext.SaveChangesAsync();

            var sut = new AdminService(dbContext, _notificationMock.Object);

            // Act - Admin (Id 1) deactivates user (Id 10)
            var result = await sut.ToggleUserStatusAsync(adminUserId: 1, targetUserId: 10);

            // Assert
            result.IsActive.Should().BeFalse();
            var updatedUser = await dbContext.Users.FindAsync(10);
            updatedUser!.IsActive.Should().BeFalse();

            var tokens = await dbContext.RefreshTokens.Where(rt => rt.UserId == 10).ToListAsync();
            tokens.Should().AllSatisfy(t => t.RevokedAt.Should().NotBeNull());
        }

        [Fact]
        public async Task ToggleUserStatusAsync_ShouldThrowBadRequest_WhenAdminDisablesSelf()
        {
            // Arrange
            using var dbContext = GetInMemoryDbContext();
            var sut = new AdminService(dbContext, _notificationMock.Object);

            // Act & Assert
            var act = () => sut.ToggleUserStatusAsync(adminUserId: 1, targetUserId: 1);
            await act.Should().ThrowAsync<BadRequestException>()
                .WithMessage("You can't deactivate your own account.");
        }

        [Fact]
        public async Task ToggleUserStatusAsync_ShouldThrowNotFound_WhenUserDoesNotExist()
        {
            // Arrange
            using var dbContext = GetInMemoryDbContext();
            var sut = new AdminService(dbContext, _notificationMock.Object);

            // Act & Assert
            var act = () => sut.ToggleUserStatusAsync(adminUserId: 1, targetUserId: 9999);
            await act.Should().ThrowAsync<NotFoundException>()
                .WithMessage("User is not existed.");
        }
    }
}
