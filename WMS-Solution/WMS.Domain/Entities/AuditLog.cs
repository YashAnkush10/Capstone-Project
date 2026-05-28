using System;

namespace WMS.Domain.Entities
{
    public class AuditLog
    {
        public int AuditId { get; set; }
        public string? EntityName { get; set; }
        public int RecordId { get; set; }
        public string? Action { get; set; }
        public int CreatedBy { get; set; }
        public DateTime CreatedOn { get; set; }
    }
}
