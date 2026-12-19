using Budgie.API.Models;
using Microsoft.EntityFrameworkCore;

namespace Budgie.API.Data;

/// <summary>Made-up users for development and tests. Their passwords are public, so they must never be in a real
/// database.</summary>
public static class SampleData
{
    public static void Add(BudgetContext context, string folder)
    {
        var users = LoadUsers(Path.Combine(folder, "Users.csv"));
        context.Users.AddRange(users);
        context.Transactions.AddRange(LoadTransactions(Path.Combine(folder, "Transactions.csv")));
        context.BudgetLimits.AddRange(LoadBudgetLimits(Path.Combine(folder, "BudgetLimits.csv")));
        context.SaveChanges();

        // The rows above came with their own ids, so new ones must start after them.
        foreach (var table in new[] { "Users", "Transactions" })
        {
            context.Database.ExecuteSqlRaw(
                $"""SELECT setval(pg_get_serial_sequence('"{table}"', 'Id'), (SELECT max("Id") FROM "{table}"))""");
        }
    }

    private static List<User> LoadUsers(string path) =>
        Csv.ReadRows(path, 5).Select(values => new User
        {
            Id = long.Parse(values[0]),
            Email = values[1],
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(values[2]),
            FirstName = values[3],
            LastName = string.IsNullOrEmpty(values[4]) ? null : values[4],
        }).ToList();

    private static List<Transaction> LoadTransactions(string path) =>
        Csv.ReadRows(path, 8).Select(values => new Transaction
        {
            Id = long.Parse(values[0]),
            UserId = long.Parse(values[1]),
            Date = DateOnly.Parse(values[2]),
            Description = string.IsNullOrEmpty(values[4]) ? values[3] : values[4],
            Amount = decimal.Parse(values[5]),
            Currency = values[6],
            CategoryId = values[7],
        }).ToList();

    private static List<BudgetLimit> LoadBudgetLimits(string path) =>
        Csv.ReadRows(path, 4).Select(values => new BudgetLimit
        {
            CategoryId = values[0],
            UserId = long.Parse(values[1]),
            PeriodType = values[2],
            Amount = decimal.Parse(values[3]),
        }).ToList();
}
