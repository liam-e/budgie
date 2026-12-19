using System.Security.Claims;
using Budgie.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Budgie.API.Controllers;

[Authorize]
[Route("api/[controller]")]
[ApiController]
public class BankCategoriesController(BudgetContext context) : ControllerBase
{
    /// <summary>The categories chosen for one bank's transactions, by the bank's id for each.</summary>
    [HttpGet]
    public async Task<IActionResult> GetBankCategories(string source)
    {
        if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
        {
            return BadRequest(new { error = "Invalid user ID format" });
        }

        return Ok(await context.BankCategories
            .Where(c => c.UserId == userId && c.Source == source)
            .ToDictionaryAsync(c => c.TransactionId, c => c.CategoryId));
    }

    [HttpPut]
    public async Task<IActionResult> PutBankCategory(BankCategoryDTO choice)
    {
        if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
        {
            return BadRequest(new { error = "Invalid user ID format" });
        }

        // Choices are deleted with the key, so there can't be any without one.
        if (!await context.IntegrationKeys.AnyAsync(k => k.UserId == userId && k.Source == choice.Source))
        {
            return NotFound(new { error = "That bank isn't connected." });
        }

        if (!await context.Categories.AnyAsync(c => c.Id == choice.CategoryId))
        {
            return BadRequest(new { error = "Invalid category." });
        }

        var existing = await context.BankCategories.FindAsync(userId, choice.Source, choice.TransactionId);
        if (existing != null)
        {
            existing.CategoryId = choice.CategoryId;
        }
        else
        {
            context.BankCategories.Add(new BankCategory
            {
                UserId = userId,
                Source = choice.Source,
                TransactionId = choice.TransactionId,
                CategoryId = choice.CategoryId
            });
        }

        await context.SaveChangesAsync();
        return NoContent();
    }
}
