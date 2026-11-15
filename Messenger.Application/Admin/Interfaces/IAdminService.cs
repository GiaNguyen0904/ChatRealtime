using System.Threading.Tasks;
using Messenger.Application.Admin.DTOs;

namespace Messenger.Application.Admin.Interfaces
{
    public interface IAdminService
    {
        Task<DashboardStatsDto> GetDashboardStatsAsync();
        Task<PagedResult<AdminUserListItemDto>> GetUsersAsync(UserFilterDto filter);
        Task<ToggleUserStatusResultDto> ToggleUserStatusAsync(int adminUserId, int targetUserId);
    }
}

