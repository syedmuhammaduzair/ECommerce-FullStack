using ECommerceWeb.API.Data;
using ECommerceWeb.API.DTOs;
using ECommerceWeb.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerceWeb.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FeedbackController(ApplicationDbContext db) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create(FeedbackCreateDto dto)
    {
        db.Feedbacks.Add(new Feedback { Name = dto.Name, Email = dto.Email, Rating = dto.Rating, Message = dto.Message });
        await db.SaveChangesAsync();
        return NoContent();
    }

    // Public: email yahan nahi bhejte
    [HttpGet("public")]
    public async Task<IActionResult> Latest() =>
        Ok(await db.Feedbacks.OrderByDescending(f => f.Id).Take(6)
            .Select(f => new { f.Id, f.Name, f.Rating, f.Message }).ToListAsync());

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await db.Feedbacks.OrderByDescending(f => f.Id).Take(100).ToListAsync());

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id) =>
        await db.Feedbacks.Where(f => f.Id == id).ExecuteDeleteAsync() == 0 ? NotFound() : NoContent();
}
