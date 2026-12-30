using ECommerceWeb.API.DTOs;
using ECommerceWeb.API.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceWeb.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(IAuthService auth) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto) => Ok(await auth.RegisterAsync(dto));

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto) => Ok(await auth.LoginAsync(dto));
}
