using Budgie.API.Data;
using Microsoft.EntityFrameworkCore;

namespace Budgie.API.Models;

public class BudgetContext : DbContext
{
    public required DbSet<Transaction> Transactions { get; set; }
    public required DbSet<User> Users { get; set; }
    public required DbSet<IntegrationKey> IntegrationKeys { get; set; }
    public required DbSet<Category> Categories { get; set; }
    public required DbSet<TransactionType> TransactionTypes { get; set; }
    public required DbSet<BudgetLimit> BudgetLimits { get; set; }
    public required DbSet<BankCategory> BankCategories { get; set; }

    private readonly string _seedFolder;

    public BudgetContext(DbContextOptions<BudgetContext> options, IWebHostEnvironment env)
        : base(options)
    {
        _seedFolder = Path.Combine(env.ContentRootPath, "Data", "SeedData");
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        var entities = new[] { typeof(BudgetLimit), typeof(Category), typeof(Transaction), typeof(TransactionType), typeof(User), typeof(IntegrationKey) };

        foreach (var entity in entities)
        {
            modelBuilder.Entity(entity)
                .Property("CreatedAt")
                .ValueGeneratedOnAdd()
                .HasDefaultValueSql("NOW()");

            modelBuilder.Entity(entity)
                .Property("UpdatedAt")
                .ValueGeneratedOnAddOrUpdate()
                .HasDefaultValueSql("NOW()");
        }

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(u => u.Id);
            entity.HasIndex(u => u.Email).IsUnique();
        });

        modelBuilder.Entity<User>()
    .HasMany(u => u.IntegrationKeys)
    .WithOne(i => i.User)
    .HasForeignKey(i => i.UserId);

        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasKey(c => c.Id);
            entity.HasOne(c => c.TransactionType)
                  .WithMany(t => t.Categories)
                  .HasForeignKey(c => c.TransactionTypeId);
        });

        modelBuilder.Entity<Transaction>(entity =>
        {
            entity.HasKey(t => t.Id);
            entity.HasOne(t => t.Category)
                  .WithMany()
                  .HasForeignKey(t => t.CategoryId);
            entity.HasOne<User>()
                  .WithMany()
                  .HasForeignKey(t => t.UserId);
            entity.HasIndex(t => new { t.UserId, t.Date, t.Description, t.Amount }).IsUnique();
        });

        modelBuilder.Entity<BudgetLimit>(entity =>
        {
            entity.HasKey(bl => bl.Id);
            entity.HasOne(bl => bl.User)
                  .WithMany()
                  .HasForeignKey(bl => bl.UserId);
            entity.HasOne(bl => bl.Category)
                  .WithMany()
                  .HasForeignKey(bl => bl.CategoryId);
            entity.HasIndex(bl => new { bl.UserId, bl.CategoryId, bl.PeriodType }).IsUnique();
        });

        modelBuilder.Entity<TransactionType>().HasKey(tt => tt.Id);

        modelBuilder.Entity<IntegrationKey>(entity =>
        {
            entity.HasKey(ik => ik.Id);
            entity.HasIndex(ik => new { ik.UserId, ik.Source }).IsUnique();
        });

        modelBuilder.Entity<BankCategory>(entity =>
        {
            entity.HasKey(c => new { c.UserId, c.Source, c.TransactionId });
            entity.HasOne(c => c.User).WithMany().HasForeignKey(c => c.UserId);
            entity.HasOne(c => c.Category).WithMany().HasForeignKey(c => c.CategoryId);
        });

        SeedData(modelBuilder);
    }

    // Migrations compare this with the last one, so it must be the same every time: no dates from the clock.
    private void SeedData(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TransactionType>().HasData(
            Csv.ReadRows(Path.Combine(_seedFolder, "TransactionTypes.csv"), 2).Select(values => new TransactionType
            {
                Id = values[0],
                Name = values[1],
            }));

        modelBuilder.Entity<Category>().HasData(
            Csv.ReadRows(Path.Combine(_seedFolder, "Categories.csv"), 4).Select(values => new Category
            {
                Id = values[0],
                Name = values[1],
                ParentId = string.IsNullOrEmpty(values[2]) ? null : values[2],
                TransactionTypeId = values[3],
            }));
    }
}
