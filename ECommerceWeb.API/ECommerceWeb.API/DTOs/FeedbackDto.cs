using System.ComponentModel.DataAnnotations;

namespace ECommerceWeb.API.DTOs;

public class FeedbackCreateDto
{
    [Required, StringLength(100)] public string Name { get; set; } = "";
    [Required, EmailAddress, StringLength(200)] public string Email { get; set; } = "";
    [Range(1, 5)] public int Rating { get; set; }
    [Required, StringLength(1000)] public string Message { get; set; } = "";
}
