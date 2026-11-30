import { describe, it, expect } from "vitest";
import {
  detectSqlDialect,
  exportDbmlToSql,
  importSqlSchema,
} from "@/lib/sqlExportImport";
import { sanitizeSqlSchema } from "@/lib/sqlSanitizer";

describe("SQL sanitizer & dialect detection", () => {
  it("detects PostgreSQL, MySQL, MSSQL, and SQLite dialects", () => {
    expect(
      detectSqlDialect("CREATE TABLE public.users (id SERIAL PRIMARY KEY, meta JSONB);")
    ).toBe("postgres");
    expect(
      detectSqlDialect(
        "CREATE TABLE `users` (`id` INT AUTO_INCREMENT PRIMARY KEY) ENGINE=InnoDB;"
      )
    ).toBe("mysql");
    expect(
      detectSqlDialect(
        "CREATE TABLE [dbo].[Users] ([Id] INT IDENTITY(1,1) PRIMARY KEY, [Name] NVARCHAR(100));\nGO"
      )
    ).toBe("mssql");
    expect(
      detectSqlDialect(
        "PRAGMA foreign_keys = ON;\nCREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT);"
      )
    ).toBe("sqlite");
  });

  it("strips non-schema statements and extracts COMMENT ON hints", () => {
    const dump = `
      SET statement_timeout = 0;
      CREATE TABLE public.accounts (
        id serial PRIMARY KEY,
        email varchar(255) NOT NULL
      );
      CREATE UNIQUE INDEX idx_accounts_email ON public.accounts (email);
      COMMENT ON TABLE public.accounts IS 'Cuentas de clientes';
      COMMENT ON COLUMN public.accounts.email IS 'Correo principal';
      INSERT INTO public.accounts (email) VALUES ('a@b.com');
    `;

    const sanitized = sanitizeSqlSchema(dump, "postgres");
    expect(sanitized.statements).toHaveLength(1);
    expect(sanitized.hints.uniqueColumns.has("accounts.email")).toBe(true);
    expect(sanitized.hints.tableNotes.get("accounts")).toBe("Cuentas de clientes");
    expect(sanitized.hints.columnNotes.get("accounts.email")).toBe("Correo principal");
    expect(sanitized.ignored.size).toBeGreaterThan(0);
  });
});

describe("importSqlSchema & exportDbmlToSql", () => {
  const sampleSql = `
    CREATE TABLE customers (
      id SERIAL PRIMARY KEY,
      email VARCHAR(180) NOT NULL UNIQUE
    );
    CREATE TABLE invoices (
      id SERIAL PRIMARY KEY,
      customer_id INT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      total NUMERIC(10,2) NOT NULL
    );
  `;

  it("imports SQL schema in replace mode with accurate table and relation counts", () => {
    const result = importSqlSchema(sampleSql, "postgres", { mode: "replace" });
    expect(result.report.tablesImported).toBe(2);
    expect(result.report.relationshipsImported).toBe(1);
    expect(result.dbml).toContain("Table customers");
    expect(result.dbml).toContain("Table invoices");
  });

  it("skips duplicate tables in append mode", () => {
    const existing = `Table customers {\n  id int [pk]\n}\n`;
    const result = importSqlSchema(sampleSql, "postgres", {
      mode: "append",
      existingDbml: existing,
    });
    expect(result.report.tablesImported).toBe(1);
    expect(result.report.skippedDuplicateTables).toContain("customers");
    expect(result.dbml).toContain("Table invoices");
  });

  it("exports DBML to PostgreSQL, MySQL, SQLite, MSSQL, and JSON", () => {
    const dbml = `
Table users {
  id integer [pk, increment]
  name varchar(120) [not null]
}
`;
    expect(exportDbmlToSql(dbml, "postgres")).toContain('CREATE TABLE "users"');
    expect(exportDbmlToSql(dbml, "mysql")).toContain("CREATE TABLE `users`");
    expect(exportDbmlToSql(dbml, "sqlite")).toContain("INTEGER PRIMARY KEY AUTOINCREMENT");
    expect(exportDbmlToSql(dbml, "mssql")).toContain("CREATE TABLE [users]");
    expect(() => JSON.parse(exportDbmlToSql(dbml, "json"))).not.toThrow();
  });
});
