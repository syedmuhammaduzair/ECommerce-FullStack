using ECommerceWeb.API.DTOs;
using ECommerceWeb.API.Models;

namespace ECommerceWeb.API.Interfaces;

public interface IJwtService
{
    (string Token, DateTime ExpiresAt) CreateToken(ApplicationUser user, IList<string> roles);
}

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
}

public interface ICategoryService
{
    Task<List<CategoryDto>> GetAllAsync();
    Task<CategoryDto> CreateAsync(CategorySaveDto dto);
    Task UpdateAsync(int id, CategorySaveDto dto);
    Task DeleteAsync(int id);
}

public interface IProductService
{
    Task<PagedResult<ProductDto>> GetAllAsync(string? search, int? categoryId, int page, int pageSize);
    Task<ProductDto> GetByIdAsync(int id);
    Task<ProductDto> CreateAsync(ProductSaveDto dto);
    Task UpdateAsync(int id, ProductSaveDto dto);
    Task<string> UploadImageAsync(int id, IFormFile file);
    Task DeleteAsync(int id);
}

public interface IOrderService
{
    Task<OrderDto> CreateAsync(string userId, OrderCreateDto dto);
    Task<List<OrderDto>> GetMineAsync(string userId);
    Task<List<OrderDto>> GetAllAsync();
    Task<OrderDto> GetByIdAsync(int id, string userId, bool isAdmin);
    Task UpdateStatusAsync(int id, OrderStatus status);
}
