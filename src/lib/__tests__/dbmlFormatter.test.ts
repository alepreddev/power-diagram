import { describe, it, expect } from "vitest";
import { formatDbmlCode } from "@/lib/dbmlFormatter";
import { parseDbmlToGraph } from "@/lib/dbmlParser";

describe("formatDbmlCode", () => {
  it("normalizes indentation, keywords, brackets, and Ref spacing idempotently", () => {
    const messy = `// Comentario inicial
/* Bloque
   multilínea */
enum order_status{
pending
paid [note:'Pagado']
}
table users [headercolor:#3b82f6]{
id uuid [pk,not null,note:'ID único']
tags text[] [not null] // Comentario en línea
Note: '''
Descripción de usuarios
  con indentación interna preservada
'''
indexes{
(id) [pk]
}
}
table orders{
id serial [pk,increment]
user_id uuid [not null]
}
tablegroup core [color:#10b981]{
users
orders
}
ref:orders.user_id>users.id [delete:cascade,update:no action]
`;

    const formatted = formatDbmlCode(messy);

    // Idempotencia
    expect(formatDbmlCode(formatted)).toBe(formatted);

    // Comentarios y cadenas multilínea preservados
    expect(formatted).toContain("// Comentario inicial");
    expect(formatted).toContain("/* Bloque\n   multilínea */");
    expect(formatted).toContain("// Comentario en línea");
    expect(formatted).toContain("  con indentación interna preservada");

    // Normalización sintáctica
    expect(formatted).toContain("Enum order_status {");
    expect(formatted).toContain("Table users [headercolor: #3b82f6] {");
    expect(formatted).toContain("  id uuid [pk, not null, note: 'ID único']");
    expect(formatted).toContain("  tags text[] [not null] // Comentario en línea");
    expect(formatted).toContain("  Indexes {");
    expect(formatted).toContain("TableGroup core [color: #10b981] {");
    expect(formatted).toContain(
      "Ref: orders.user_id > users.id [delete: cascade, update: no action]"
    );

    // Debe compilar sin errores en dbmlv2
    const parsed = parseDbmlToGraph(formatted, []);
    expect(parsed.error).toBeNull();
    expect(parsed.nodes.filter((n) => n.type === "table")).toHaveLength(2);
    expect(parsed.edges).toHaveLength(1);
  });

  it("returns empty string for blank input", () => {
    expect(formatDbmlCode("   \n\t  ")).toBe("");
  });
});
