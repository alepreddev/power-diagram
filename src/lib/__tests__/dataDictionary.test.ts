import { describe, it, expect } from "vitest";
import {
  extractDataDictionary,
  generateDataDictionaryMarkdown,
  generateDataDictionaryHtml,
} from "@/lib/dataDictionary";

const DICT_DBML = `
Enum status_type {
  active [note: 'Usuario habilitado']
  suspended
}

Table users [headercolor: #2563eb] {
  id uuid [pk, note: 'Identificador | clave']
  email varchar(255) [unique, not null]
  status status_type [default: 'active']
  Note: 'Tabla <script>alert(1)</script> principal'
  Indexes {
    (email) [unique, name: 'idx_users_email']
  }
}

Table orders {
  id serial [pk, increment]
  user_id uuid [not null]
}

TableGroup core {
  users
  orders
}

Ref: orders.user_id > users.id [delete: cascade, update: no action]
`;

describe("dataDictionary generator", () => {
  it("extracts tables, groups, PK/FK/defaults, indexes, enums, and relationships", () => {
    const model = extractDataDictionary("ERP Core", "postgres", DICT_DBML);

    expect(model.parseError).toBeUndefined();
    expect(model.stats).toEqual({
      tableCount: 2,
      columnCount: 5,
      relationCount: 1,
      enumCount: 1,
    });

    const users = model.tables.find((t) => t.name === "users");
    const orders = model.tables.find((t) => t.name === "orders");
    expect(users?.groupName).toBe("core");
    expect(users?.indexes).toHaveLength(1);
    expect(users?.columns.find((c) => c.name === "status")?.defaultValue).toBe("'active'");
    expect(orders?.columns.find((c) => c.name === "user_id")?.fkTarget).toBe("users.id");
    expect(model.relationships[0]).toMatchObject({
      sourceTable: "orders",
      targetTable: "users",
      cardinality: "n:1",
      onDelete: "cascade",
    });
  });

  it("generates Markdown in Spanish and English with escaped pipes", () => {
    const model = extractDataDictionary("ERP Core", "postgres", DICT_DBML);
    const mdEs = generateDataDictionaryMarkdown(model, "es");
    const mdEn = generateDataDictionaryMarkdown(model, "en");

    expect(mdEs).toContain("# Diccionario de Datos: ERP Core");
    expect(mdEs).toContain("Identificador \\| clave");
    expect(mdEs).toContain("`→ users.id`");
    expect(mdEs).toContain("ON DELETE CASCADE");

    expect(mdEn).toContain("# Data Dictionary: ERP Core");
    expect(mdEn).toContain("## Schema Relationships");
  });

  it("generates standalone HTML with XSS escaping and print styles", () => {
    const model = extractDataDictionary("ERP Core", "postgres", DICT_DBML);
    const html = generateDataDictionaryHtml(model, "es");

    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain("@media print");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
});
