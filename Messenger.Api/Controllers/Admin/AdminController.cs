using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Messenger.Api.Hubs;
using Messenger.Application.Admin.DTOs;
using Messenger.Application.Admin.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace Messenger.Api.Controllers.Admin
{
    [Authorize(Roles = "ADMIN")]
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;
        private readonly PresenceTracker _presenceTracker;
        private readonly IHubContext<ChatHub> _hubContext;

        public AdminController(
            IAdminService adminService,
            PresenceTracker presenceTracker,
            IHubContext<ChatHub> hubContext)
        {
            _adminService = adminService;
            _presenceTracker = presenceTracker;
            _hubContext = hubContext;
        }

        private int GetCurrentUserId() =>
            int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var stats = await _adminService.GetDashboardStatsAsync();
            var onlineUsers = await _presenceTracker.GetOnlineUsers();
            stats.OnlineUsersCount = onlineUsers.Length;
            return Ok(stats);
        }

        [HttpGet("users")]
        public async Task<IActionResult> GetUsers([FromQuery] UserFilterDto filter)
        {
            var result = await _adminService.GetUsersAsync(filter);
            return Ok(result);
        }

        [HttpPost("users/{id:int}/toggle-status")]
        public async Task<IActionResult> ToggleUserStatus(int id)
        {
            var adminUserId = GetCurrentUserId();
            var result = await _adminService.ToggleUserStatusAsync(adminUserId, id);

            // Nếu tài khoản bị vô hiệu hóa, bắn tín hiệu realtime buộc ngắt kết nối ngay lập tức
            if (!result.IsActive)
            {
                await _hubContext.Clients.Group($"User_{id}")
                    .SendAsync("ForceLogout", "Tài khoản của bạn đã bị vô hiệu hóa bởi Quản trị viên.");
            }

            return Ok(result);
        }
    }
}

