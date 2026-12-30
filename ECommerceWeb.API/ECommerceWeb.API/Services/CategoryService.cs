using ECommerceWeb.API.Data;
using ECommerceWeb.API.DTOs;
using ECommerceWeb.API.Helpers;
using ECommerceWeb.API.Interfaces;
using ECommerceWeb.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerceWeb.API.Services;

public class CategoryService(ApplicationDbContext db) : ICategoryService
{
    public Task<List<CategoryDto>> GetAllAsync() =>
        db.Categories.OrderBy(c => c.Name).Select(c => new CategoryDto(c.Id, c.Name)).ToListAsync();

    public async Task<CategoryDto> CreateAsync(CategorySaveDto dto)
    {
        var name = dto.Name.Trim();
        await EnsureUniqueAsync(name, 0);

        var category = new Category { Name = name };
        db.Categories.Add(category);
        await db.SaveChangesAsync();
        return new CategoryDto(category.Id, category.Name);
    }

    public async Task UpdateAsync(int id, CategorySaveDto dto)
    {
        var category = await FindAsync(id);
        var name = dto.Name.Trim();
        await EnsureUniqueAsync(name, id);

        category.Name = name;
        await db.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var category = await FindAsync(id);
        if (await db.Products.AnyAsync(p => p.CategoryId == id))
            throw new AppException("This category has products and cannot be deleted.");

        db.Categories.Remove(category);
        await db.SaveChangesAsync();
    }

    private async Task<Category> FindAsync(int id) =>
        await db.Categories.FindAsync(id) ?? throw new AppException("Category not found.", 404);

    private async Task EnsureUniqueAsync(string name, int ignoreId)
    {
        if (await db.Categories.AnyAsync(c => c.Name == name && c.Id != ignoreId))
            throw new AppException("This category already exists.", 409);
    }
}
