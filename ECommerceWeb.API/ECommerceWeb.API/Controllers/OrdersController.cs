using System.Security.Claims;
using ECommerceWeb.API.DTOs;
using ECommerceWeb.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceWeb.API.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class OrdersController(IOrderService orders) : ControllerBase
{
    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpPost]
    public async Task<IActionResult> Create(OrderCreateDto dto) => Ok(await orders.CreateAsync(UserId, dto));

    [HttpGet("my")]
    public async Task<IActionResult> Mine() => Ok(await orders.GetMineAsync(UserId));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id) =>
        Ok(await orders.GetByIdAsync(id, UserId, User.IsInRole("Admin")));

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await orders.GetAllAsync());

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, OrderStatusDto dto)
    {
        await orders.UpdateStatusAsync(id, dto.Status);
        return NoContent();
    }
}
