using ECommerceWeb.API.Data;
using ECommerceWeb.API.DTOs;
using ECommerceWeb.API.Helpers;
using ECommerceWeb.API.Interfaces;
using ECommerceWeb.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerceWeb.API.Services;

public class OrderService(ApplicationDbContext db) : IOrderService
{
    public async Task<OrderDto> CreateAsync(string userId, OrderCreateDto dto)
    {
        await using var transaction = await db.Database.BeginTransactionAsync();
        var order = new Order { UserId = userId, ShippingAddress = dto.ShippingAddress, Phone = dto.Phone };

        foreach (var group in dto.Items.GroupBy(i => i.ProductId).OrderBy(g => g.Key))
        {
            var quantity = group.Sum(i => i.Quantity);

            // Stock ek hi query me check aur kam hota hai (overselling nahi hoti)
            var updated = await db.Products
                .Where(p => p.Id == group.Key && p.IsActive && p.Stock >= quantity)
                .ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock - quantity));

            if (updated == 0)
                throw new AppException($"Product {group.Key} is unavailable or does not have enough stock.");

            // Price hamesha database se, client se nahi
            var product = await db.Products.Where(p => p.Id == group.Key)
    .Select(p => new { p.Price, p.Size }).FirstAsync();

            var sizes = (product.Size ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            var size = group.First().Size?.Trim();
            if (sizes.Length > 0 && !sizes.Contains(size))
                throw new AppException("Please select a valid size.");
            order.Items.Add(new OrderItem
            {
                ProductId = group.Key,
                Quantity = quantity,
                UnitPrice = product.Price,
                Size = sizes.Length > 0 ? size : null
            });
        }

        order.TotalAmount = order.Items.Sum(i => i.UnitPrice * i.Quantity);
        db.Orders.Add(order);
        await db.SaveChangesAsync();
        await transaction.CommitAsync();

        return await GetByIdAsync(order.Id, userId, false);
    }

    public Task<List<OrderDto>> GetMineAsync(string userId) =>
        ToDto(db.Orders.Where(o => o.UserId == userId).OrderByDescending(o => o.Id));

    public Task<List<OrderDto>> GetAllAsync() => ToDto(db.Orders.OrderByDescending(o => o.Id));

    public async Task<OrderDto> GetByIdAsync(int id, string userId, bool isAdmin)
    {
        var list = await ToDto(db.Orders.Where(o => o.Id == id && (isAdmin || o.UserId == userId)));
        return list.FirstOrDefault() ?? throw new AppException("Order not found.", 404);
    }

    public async Task UpdateStatusAsync(int id, OrderStatus status)
    {
        await using var transaction = await db.Database.BeginTransactionAsync();

        var order = await db.Orders.AsNoTracking().Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == id)
            ?? throw new AppException("Order not found.", 404);

        if (order.Status is OrderStatus.Cancelled or OrderStatus.Delivered)
            throw new AppException("The status of this order can no longer be changed.");

        var updated = await db.Orders.Where(o => o.Id == id && o.Status == order.Status)
            .ExecuteUpdateAsync(s => s.SetProperty(o => o.Status, status));
        if (updated == 0)
            throw new AppException("This order was just updated by someone else.", 409);

        if (status == OrderStatus.Cancelled)
            foreach (var item in order.Items)
                await db.Products.Where(p => p.Id == item.ProductId)
                    .ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock + item.Quantity));

        await transaction.CommitAsync();
    }

    private static Task<List<OrderDto>> ToDto(IQueryable<Order> query) =>
           query.Select(o => new OrderDto(o.Id, o.OrderDate, o.Status.ToString(), o.TotalAmount,
               o.ShippingAddress, o.Phone, o.User!.FullName,
               o.Items.Select(i => new OrderItemDto(i.ProductId, i.Product!.Name, i.Quantity, i.UnitPrice, i.Size)).ToList()))
           .ToListAsync();
}
