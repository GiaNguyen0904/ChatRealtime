using System.Threading;
using System.Threading.Tasks;
using Messenger.Application.Admin.DTOs;

namespace Messenger.Application.Admin.Interfaces
{
    public interface IAdminService
    {
        Task<DashboardStatsDto> GetDashboardStatsAsync(CancellationToken cancellationToken = default);
        Task<PagedResult<AdminUserListItemDto>> GetUsersAsync(UserFilterDto filter, CancellationToken cancellationToken = default);
        Task<ToggleUserStatusResultDto> ToggleUserStatusAsync(int adminUserId, int targetUserId, CancellationToken cancellationToken = default);
    }
}
