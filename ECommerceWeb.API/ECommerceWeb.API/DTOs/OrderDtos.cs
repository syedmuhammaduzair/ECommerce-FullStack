using System.ComponentModel.DataAnnotations;
using ECommerceWeb.API.Models;

namespace ECommerceWeb.API.DTOs;

public class OrderItemCreateDto
{
    [Range(1, int.MaxValue)] public int ProductId { get; set; }
    [Range(1, 100)] public int Quantity { get; set; }
    public string? Size { get; set; }
}

public class OrderCreateDto
{
    [Required, StringLength(500)] public string ShippingAddress { get; set; } = "";
    [Required, RegularExpression(@"^(\+92|0)3[0-9]{9}$", ErrorMessage = "Enter the mobile number in 03XXXXXXXXX format.")]
    public string Phone { get; set; } = "";
    [Required, MinLength(1)] public List<OrderItemCreateDto> Items { get; set; } = [];
}

public class OrderStatusDto
{
    [EnumDataType(typeof(OrderStatus))] public OrderStatus Status { get; set; }
}

public record OrderItemDto(int ProductId, string ProductName, int Quantity, decimal UnitPrice, string? Size);

public record OrderDto(int Id, DateTime OrderDate, string Status, decimal TotalAmount,
    string ShippingAddress, string Phone, string CustomerName, List<OrderItemDto> Items);
