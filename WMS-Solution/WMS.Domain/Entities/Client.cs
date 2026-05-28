using System;

namespace WMS.Domain.Entities
{
    public class Client
    {
        public int ClientId { get; set; }
        public string ClientName { get; set; } = null!;
        public string? ClientAddress { get; set; }
        public long? ClientPhoneNumber { get; set; }
        public string? ClientLocation { get; set; }
        public bool Status { get; set; } = true;
    }
}
