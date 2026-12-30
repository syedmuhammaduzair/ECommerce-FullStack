using System.ComponentModel.DataAnnotations;

namespace ECommerceWeb.API.Models;

public class Feedback
{
    public int Id { get; set; }
    [MaxLength(100)] public string Name { get; set; } = string.Empty;
    [MaxLength(200)] public string Email { get; set; } = string.Empty;
    public int Rating { get; set; }
    [MaxLength(1000)] public string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
