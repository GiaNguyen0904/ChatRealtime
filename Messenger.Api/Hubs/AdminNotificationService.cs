using Microsoft.AspNetCore.SignalR;
using Messenger.Api.Hubs;
using Messenger.Application.Admin.Interfaces;

namespace Messenger.Api.Hubs;

public class AdminNotificationService : IAdminNotificationService
{
    private readonly IHubContext<ChatHub> _hubContext;

    public AdminNotificationService(IHubContext<ChatHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task ForceLogoutUserAsync(int userId, string reason, CancellationToken cancellationToken = default)
    {
        // Gửi sự kiện ForceLogout tới tất cả tab/thiết bị đang mở của userId này
        await _hubContext.Clients
            .Group($"User_{userId}")
            .SendAsync("ForceLogout", reason, cancellationToken);
    }
}