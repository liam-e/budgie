using Budgie.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Storage;

namespace Budgie.API.Database;

/// <summary>Until December 2026, Budgie made its tables without migrations. Those tables are what the first migration
/// makes, so note that it's done, or it would fail because they exist.</summary>
public static class ExistingTables
{
    public static void MarkAsMigrated(BudgetContext context)
    {
        var database = context.GetService<IRelationalDatabaseCreator>();
        if (!database.Exists() || !database.HasTables() || context.Database.GetAppliedMigrations().Any()) return;

        var history = context.GetService<IHistoryRepository>();
        var first = context.Database.GetMigrations().First();
        context.Database.ExecuteSqlRaw(history.GetCreateIfNotExistsScript());
        context.Database.ExecuteSqlRaw(history.GetInsertScript(new HistoryRow(first, ProductInfo.GetVersion())));
    }
}
