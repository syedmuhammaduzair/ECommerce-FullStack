using System.ComponentModel.DataAnnotations;

namespace ECommerceWeb.API.DTOs;

public class CategorySaveDto
{
    [Required, StringLength(100)] public string Name { get; set; } = "";
}

public record CategoryDto(int Id, string Name);

public class ProductSaveDto
{
    [Required, StringLength(200)] public string Name { get; set; } = "";
    public string? Description { get; set; }
    [StringLength(50)] public string? Size { get; set; }
    [Range(0.01, 100000000)] public decimal Price { get; set; }
    [Range(0, int.MaxValue)] public int Stock { get; set; }
    [Range(1, int.MaxValue)] public int CategoryId { get; set; }
    [Range(0.01, 100000000)] public decimal? OldPrice { get; set; }
}

public record ProductDto(int Id, string Name, string? Description, decimal Price, int Stock,
    string? ImageUrl, int CategoryId, string CategoryName, string? Size, decimal? OldPrice);

public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount);
