using ECommerceWeb.API.DTOs;
using ECommerceWeb.API.Helpers;
using ECommerceWeb.API.Interfaces;
using ECommerceWeb.API.Models;
using Microsoft.AspNetCore.Identity;

namespace ECommerceWeb.API.Services;

public class AuthService(UserManager<ApplicationUser> users, IJwtService jwt) : IAuthService
{
    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        var user = new ApplicationUser { UserName = dto.Email, Email = dto.Email, FullName = dto.FullName };

        var result = await users.CreateAsync(user, dto.Password);
        if (!result.Succeeded)
            throw new AppException(string.Join(" ", result.Errors.Select(e => e.Description)));

        await users.AddToRoleAsync(user, "Customer");
        return await BuildResponseAsync(user);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var user = await users.FindByEmailAsync(dto.Email)
            ?? throw new AppException("Incorrect email or password.", 401);

        if (await users.IsLockedOutAsync(user))
            throw new AppException("Your account is temporarily locked. Please try again later.", 401);

        if (!await users.CheckPasswordAsync(user, dto.Password))
        {
            await users.AccessFailedAsync(user);
            throw new AppException("Incorrect email or password.", 401);
        }

        await users.ResetAccessFailedCountAsync(user);
        return await BuildResponseAsync(user);
    }

    private async Task<AuthResponseDto> BuildResponseAsync(ApplicationUser user)
    {
        var roles = await users.GetRolesAsync(user);
        var (token, expires) = jwt.CreateToken(user, roles);
        return new AuthResponseDto(token, expires, user.FullName, user.Email!, roles);
    }
}
