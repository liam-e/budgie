using Budgie.API.Database;
using Budgie.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;

namespace Budgie.Tests.IntegrationTests;

/// <summary>These change the whole database, so they have one of their own.</summary>
public class DatabaseTests(BudgieAPIFactory factory) : IClassFixture<BudgieAPIFactory>
{
    private static StringContent Json(object body) =>
        new(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");

    [Fact]
    public async Task Test_DeletingAnAccount_LeavesNothingOfIt()
    {
        const string password = "password1";
        var client = factory.CreateClient();
        var registered = await client.PostAsync("/api/Auth/register",
            Json(new { Email = "gone@example.com", Password = password, ConfirmPassword = password, FirstName = "Gone" }));
        registered.EnsureSuccessStatusCode();
        client.DefaultRequestHeaders.Add("Cookie", string.Join("; ", registered.Headers.GetValues("Set-Cookie")));

        foreach (var (path, body) in new (string, object)[]
        {
            ("Transactions", new { Date = "2026-12-01", Description = "Mine", Amount = -5, Currency = "NZD", CategoryId = "fuel" }),
            ("BudgetLimits", new { CategoryId = "fuel", PeriodType = "weekly", Amount = -50 }),
            ("IntegrationKeys", new { Source = "Akahu", Key = "a b", AccountIds = new[] { "acc_1" } }),
        })
        {
            (await client.PostAsync($"/api/{path}", Json(body))).EnsureSuccessStatusCode();
        }
        (await client.PutAsync("/api/BankCategories",
            Json(new { Source = "Akahu", TransactionId = "t", CategoryId = "fuel" }))).EnsureSuccessStatusCode();

        using var scope = factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<BudgetContext>();
        var id = (await context.Users.AsNoTracking().SingleAsync(u => u.Email == "gone@example.com")).Id;
        async Task<int[]> Count() =>
        [
            await context.Users.CountAsync(u => u.Id == id),
            await context.Transactions.CountAsync(t => t.UserId == id),
            await context.BudgetLimits.CountAsync(l => l.UserId == id),
            await context.IntegrationKeys.CountAsync(k => k.UserId == id),
            await context.BankCategories.CountAsync(c => c.UserId == id),
        ];
        Assert.Equal([1, 1, 1, 1, 1], await Count());
        var others = await context.Transactions.CountAsync() - 1;

        var refused = await client.PostAsync("/api/Auth/delete", Json(new { Password = "password2" }));
        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
        Assert.Equal([1, 1, 1, 1, 1], await Count());

        var deleted = await client.PostAsync("/api/Auth/delete", Json(new { Password = password }));
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        Assert.Equal([0, 0, 0, 0, 0], await Count());
        Assert.Equal(others, await context.Transactions.CountAsync());
        Assert.True(others > 0);
    }

    [Fact]
    public async Task Test_TablesFromBeforeMigrations_KeepTheirData()
    {
        using var scope = factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<BudgetContext>();
        var connection = context.Database.GetConnectionString()!.Replace("budgie_test", "budgie_old");
        var options = new DbContextOptionsBuilder<BudgetContext>().UseNpgsql(connection).Options;
        await using var old = ActivatorUtilities.CreateInstance<BudgetContext>(scope.ServiceProvider, options);

        // As they were: the first migration's tables, with no record of it.
        await old.GetService<IMigrator>().MigrateAsync(old.Database.GetMigrations().First());
        await old.Database.ExecuteSqlRawAsync("""
            DROP TABLE "__EFMigrationsHistory";
            INSERT INTO "Users" ("Email", "PasswordHash", "FirstName") VALUES ('old@example.com', 'x', 'Old');
            INSERT INTO "IntegrationKeys" ("UserId", "Source", "EncryptedKey", "AccountId") VALUES (1, 'Akahu', 'x', 'acc_1');
            INSERT INTO "Transactions" ("UserId", "Date", "Description", "Amount", "Currency", "CategoryId")
            VALUES (1, '2026-12-01', 'Kept', -5, 'NZD', 'fuel'), (99, '2026-12-01', 'Of a deleted user', -5, 'NZD', 'fuel');
            """);

        for (var start = 0; start < 2; start++) // it must also do no harm the second time
        {
            ExistingTables.MarkAsMigrated(old);
            await old.Database.MigrateAsync();
        }

        Assert.Equal(["acc_1"], (await old.IntegrationKeys.SingleAsync()).AccountIds);
        Assert.Equal("Kept", (await old.Transactions.SingleAsync()).Description);
        Assert.Empty(await old.Database.GetPendingMigrationsAsync());
        Assert.False(old.Database.HasPendingModelChanges());
    }
}
