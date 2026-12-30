using Microsoft.AspNetCore.Mvc;

namespace ECommerceWeb.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {
            return Ok(new
            {
                status = "Success",
                message = "ECommerce API is running successfully!",
                project = "ECommerceWeb.API"
            });
        }
    }
}