using System;

namespace WMS.Domain.Entities
{
    public class Announcement
    {
        public int AnnouncementId { get; set; }
        public string Title { get; set; } = null!;
        public string Message { get; set; } = null!;
        public int CreatedBy { get; set; }
        public DateTime CreatedOn { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
