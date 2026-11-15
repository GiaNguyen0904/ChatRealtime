namespace Messenger.Application.Admin.DTOs
{
    public class UserFilterDto
    {
        public string? Search { get; set; }
        public string? Status { get; set; } // "all", "active", "inactive"
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class ToggleUserStatusResultDto
    {
        public int UserId { get; set; }
        public bool IsActive { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}

