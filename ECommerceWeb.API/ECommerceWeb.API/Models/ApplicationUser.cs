
using Microsoft.AspNetCore.Identity;

namespace ECommerceWeb.API.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string FullName { get; set; } = string.Empty;
    }
}
