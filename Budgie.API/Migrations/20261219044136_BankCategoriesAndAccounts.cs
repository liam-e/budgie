using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Budgie.API.Migrations
{
    /// <inheritdoc />
    public partial class BankCategoriesAndAccounts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string[]>(
                name: "AccountIds",
                table: "IntegrationKeys",
                type: "text[]",
                nullable: false,
                defaultValue: new string[0]);

            // Written by hand: keep the account that was chosen.
            migrationBuilder.Sql("""UPDATE "IntegrationKeys" SET "AccountIds" = ARRAY["AccountId"]""");

            migrationBuilder.DropColumn(
                name: "AccountId",
                table: "IntegrationKeys");

            migrationBuilder.CreateTable(
                name: "BankCategories",
                columns: table => new
                {
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    Source = table.Column<string>(type: "text", nullable: false),
                    TransactionId = table.Column<string>(type: "text", nullable: false),
                    CategoryId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BankCategories", x => new { x.UserId, x.Source, x.TransactionId });
                    table.ForeignKey(
                        name: "FK_BankCategories_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_BankCategories_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_BankCategories_CategoryId",
                table: "BankCategories",
                column: "CategoryId");

            // Nobody can open these, as their user has gone, and they would break the new link.
            migrationBuilder.Sql("""DELETE FROM "Transactions" WHERE "UserId" NOT IN (SELECT "Id" FROM "Users")""");

            migrationBuilder.AddForeignKey(
                name: "FK_Transactions_Users_UserId",
                table: "Transactions",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Transactions_Users_UserId",
                table: "Transactions");

            migrationBuilder.DropTable(
                name: "BankCategories");

            migrationBuilder.AddColumn<string>(
                name: "AccountId",
                table: "IntegrationKeys",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.Sql("""UPDATE "IntegrationKeys" SET "AccountId" = "AccountIds"[1]""");

            migrationBuilder.DropColumn(
                name: "AccountIds",
                table: "IntegrationKeys");
        }
    }
}
