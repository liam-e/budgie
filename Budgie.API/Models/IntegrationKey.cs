using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Budgie.API.Models;

using System.ComponentModel.DataAnnotations;

public class ValidSourceAttribute : ValidationAttribute
{
    private readonly string[] _allowedSources = [
        "Up",
        "Akahu"
    ];

    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        if (value is string source && _allowedSources.Contains(source))
        {
            return ValidationResult.Success;
        }

        return new ValidationResult($"The Source must be one of the following: {string.Join(", ", _allowedSources)}.");
    }
}

public class IntegrationKey
{
    [Key]
    public long Id { get; set; }

    [ForeignKey("UserId")]
    public required long UserId { get; set; }

    public required User User { get; set; }

    public required string Source { get; set; }

    public required string EncryptedKey { get; set; }

    /// <summary>The accounts to show, by the bank's ids for them.</summary>
    public required string[] AccountIds { get; set; }

    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public DateTime CreatedAt { get; set; }

    [DatabaseGenerated(DatabaseGeneratedOption.Computed)]
    public DateTime UpdatedAt { get; set; }
}

public class IntegrationKeyDTO
{
    [ValidSource]
    public required string Source { get; set; }

    public required string Key { get; set; }

    [MinLength(1, ErrorMessage = "Choose at least one account.")]
    public required string[] AccountIds { get; set; }
}

public class IntegrationKeyAccountsDTO
{
    public required string Source { get; set; }

    [MinLength(1, ErrorMessage = "Choose at least one account.")]
    public required string[] AccountIds { get; set; }
}
