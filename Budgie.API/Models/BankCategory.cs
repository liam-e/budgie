using System.ComponentModel.DataAnnotations;

namespace Budgie.API.Models;

/// <summary>A category that someone chose for a transaction from a connected bank. The transaction itself is never
/// stored: this holds only the bank's id for it.</summary>
public class BankCategory
{
    public required long UserId { get; set; }
    public User? User { get; set; }

    public required string Source { get; set; }
    public required string TransactionId { get; set; }

    public required string CategoryId { get; set; }
    public Category? Category { get; set; }
}

public class BankCategoryDTO
{
    [ValidSource]
    public required string Source { get; set; }

    [StringLength(100, MinimumLength = 1)]
    public required string TransactionId { get; set; }

    public required string CategoryId { get; set; }
}
