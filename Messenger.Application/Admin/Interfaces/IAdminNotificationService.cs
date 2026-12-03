namespace Messenger.Application.Admin.Interfaces;

public interface IAdminNotificationService
{
    Task ForceLogoutUserAsync(int userId, string reason, CancellationToken cancellationToken = default);
}