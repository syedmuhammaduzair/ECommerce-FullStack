using System.ComponentModel.DataAnnotations;

namespace ECommerceWeb.API.DTOs;

public class RegisterDto
{
    [Required, StringLength(100)] public string FullName { get; set; } = "";
    [Required, EmailAddress] public string Email { get; set; } = "";
    [Required, MinLength(8)] public string Password { get; set; } = "";
}

public class LoginDto
{
    [Required, EmailAddress] public string Email { get; set; } = "";
    [Required] public string Password { get; set; } = "";
}

public record AuthResponseDto(string Token, DateTime ExpiresAt, string FullName, string Email, IList<string> Roles);
