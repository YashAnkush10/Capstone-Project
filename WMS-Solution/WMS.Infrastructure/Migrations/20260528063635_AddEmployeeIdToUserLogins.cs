using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WMS.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddEmployeeIdToUserLogins : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "EmployeeId",
                table: "UserLogins",
                type: "int",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "UserLogins",
                keyColumn: "UserId",
                keyValue: 1,
                columns: new[] { "EmployeeId", "PasswordHash" },
                values: new object[] { null, "$2a$11$RjU295VeiYHh556.3n7yUuvrZ59NwKzVCJPOuLvUMKLt9gA7RcwzC" });

            migrationBuilder.CreateIndex(
                name: "IX_UserLogins_EmployeeId",
                table: "UserLogins",
                column: "EmployeeId");

            migrationBuilder.AddForeignKey(
                name: "FK_UserLogins_Employees_EmployeeId",
                table: "UserLogins",
                column: "EmployeeId",
                principalTable: "Employees",
                principalColumn: "EmployeeId",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_UserLogins_Employees_EmployeeId",
                table: "UserLogins");

            migrationBuilder.DropIndex(
                name: "IX_UserLogins_EmployeeId",
                table: "UserLogins");

            migrationBuilder.DropColumn(
                name: "EmployeeId",
                table: "UserLogins");

            migrationBuilder.UpdateData(
                table: "UserLogins",
                keyColumn: "UserId",
                keyValue: 1,
                column: "PasswordHash",
                value: "1234");
        }
    }
}
