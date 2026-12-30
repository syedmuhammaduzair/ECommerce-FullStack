using ECommerceWeb.API.Data;
using ECommerceWeb.API.DTOs;
using ECommerceWeb.API.Helpers;
using ECommerceWeb.API.Interfaces;
using ECommerceWeb.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerceWeb.API.Services;

public class ProductService(ApplicationDbContext db, IWebHostEnvironment env) : IProductService
{
    public async Task<PagedResult<ProductDto>> GetAllAsync(string? search, int? categoryId, int page, int pageSize)
    {
        page = Math.Clamp(page, 1, 100000);
        pageSize = Math.Clamp(pageSize, 1, 50);

        var query = db.Products.Where(p => p.IsActive);
        if (!string.IsNullOrWhiteSpace(search)) query = query.Where(p => p.Name.Contains(search));
        if (categoryId.HasValue) query = query.Where(p => p.CategoryId == categoryId);

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(p => p.Id)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(p => new ProductDto(p.Id, p.Name, p.Description, p.Price, p.Stock,
                p.ImageUrl, p.CategoryId, p.Category!.Name, p.Size, p.OldPrice))
            .ToListAsync();

        return new PagedResult<ProductDto>(items, page, pageSize, total);
    }

    public async Task<ProductDto> GetByIdAsync(int id) =>
        await db.Products.Where(p => p.Id == id && p.IsActive)
            .Select(p => new ProductDto(p.Id, p.Name, p.Description, p.Price, p.Stock,
                p.ImageUrl, p.CategoryId, p.Category!.Name, p.Size, p.OldPrice))
            .FirstOrDefaultAsync()
        ?? throw new AppException("Product not found.", 404);

    public async Task<ProductDto> CreateAsync(ProductSaveDto dto)
    {
        await EnsureCategoryAsync(dto.CategoryId);
        var product = new Product();
        Apply(product, dto);
        db.Products.Add(product);
        await db.SaveChangesAsync();
        return await GetByIdAsync(product.Id);
    }

    public async Task UpdateAsync(int id, ProductSaveDto dto)
    {
        var product = await FindAsync(id);
        await EnsureCategoryAsync(dto.CategoryId);
        Apply(product, dto);
        await db.SaveChangesAsync();
    }

    public async Task<string> UploadImageAsync(int id, IFormFile file)
    {
        var product = await FindAsync(id);

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (ext is not (".jpg" or ".jpeg" or ".png" or ".webp"))
            throw new AppException("Only JPG, PNG or WEBP images are allowed.");
        if (file.Length == 0 || file.Length > 2 * 1024 * 1024)
            throw new AppException("The image must be smaller than 2 MB.");

        var folder = Path.Combine(env.ContentRootPath, "wwwroot", "images");
        Directory.CreateDirectory(folder);
        var fileName = $"{Guid.NewGuid()}{ext}";
        await using (var stream = File.Create(Path.Combine(folder, fileName)))
            await file.CopyToAsync(stream);

        product.ImageUrl = $"/images/{fileName}";
        await db.SaveChangesAsync();
        return product.ImageUrl;
    }

    // Soft delete: purane orders kharab nahi hote
    public async Task DeleteAsync(int id)
    {
        var product = await FindAsync(id);
        product.IsActive = false;
        await db.SaveChangesAsync();
    }

    private async Task<Product> FindAsync(int id) =>
        await db.Products.FirstOrDefaultAsync(p => p.Id == id && p.IsActive)
        ?? throw new AppException("Product not found.", 404);

    private async Task EnsureCategoryAsync(int categoryId)
    {
        if (!await db.Categories.AnyAsync(c => c.Id == categoryId))
            throw new AppException("Category not found.");
    }

    private static void Apply(Product p, ProductSaveDto dto)
    {
        p.Name = dto.Name.Trim();
        p.Description = dto.Description;
        if (dto.OldPrice.HasValue && dto.OldPrice <= dto.Price)
            throw new AppException("Old price must be higher than the new price.");
        p.Price = dto.Price;
        p.OldPrice = dto.OldPrice;
        p.Stock = dto.Stock;
        p.Size = string.IsNullOrWhiteSpace(dto.Size) ? null : dto.Size.Trim();
        p.CategoryId = dto.CategoryId;
    }
}