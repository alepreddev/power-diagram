import { describe, it, expect } from "vitest";
import {
  parseDbmlToGraph,
  appendTableToDbml,
  updateTableInDbml,
  removeTableFromDbml,
  appendRefToDbml,
  updateRefInDbml,
  removeRefFromDbml,
  appendEnumToDbml,
  removeEnumFromDbml,
  appendStickyNoteToDbml,
  removeStickyNoteFromDbml,
  appendTableGroupToDbml,
  removeTableGroupFromDbml,
} from "@/lib/dbmlParser";

describe("parseDbmlToGraph", () => {
  it("parses tables, enums, table groups, sticky notes, and relationships into React Flow graph", () => {
    const dbml = `
Enum role_enum {
  admin
  member
}

Table users [headercolor: #3b82f6] {
  id int [pk, increment]
  role role_enum [not null]
}

Table posts {
  id int [pk, increment]
  author_id int [not null]
}

TableGroup blog [color: #10b981] {
  users
  posts
}

Ref: posts.author_id > users.id [delete: cascade, update: no action]

Note rules {
  'Solo administradores pueden borrar usuarios'
}
`;

    const result = parseDbmlToGraph(dbml, [], {
      users: { x: 100, y: 100 },
      posts: { x: 500, y: 100 },
    });

    expect(result.error).toBeNull();
    expect(result.nodes.filter((n) => n.type === "table")).toHaveLength(2);
    expect(result.nodes.filter((n) => n.type === "enum")).toHaveLength(1);
    expect(result.nodes.filter((n) => n.type === "group")).toHaveLength(1);
    expect(result.nodes.filter((n) => n.type === "note")).toHaveLength(1);

    // Group node must be positioned first in z-order behind member tables
    expect(result.nodes[0].type).toBe("group");

    expect(result.edges).toHaveLength(1);
    expect(result.edges[0].data).toMatchObject({
      relationType: "n:1",
      sourceColumn: "author_id",
      targetColumn: "id",
      onDelete: "cascade",
      onUpdate: "no action",
    });
  });

  it("preserves existing nodes and edges when DBML has a syntax error", () => {
    const valid = parseDbmlToGraph("Table a {\n  id int [pk]\n}\n", []);
    const invalid = parseDbmlToGraph("Table a {\n  id int [pk\n", valid.nodes, {}, valid.edges);

    expect(invalid.error).not.toBeNull();
    expect(invalid.nodes).toEqual(valid.nodes);
    expect(invalid.edges).toEqual(valid.edges);
  });
});

describe("DBML surgical mutators", () => {
  it("appends, updates, and removes tables cleanly", () => {
    let dbml = appendTableToDbml("", "users", [
      { name: "id", type: "int", pk: true, unique: false, notNull: true, increment: true },
      { name: "email", type: "varchar", pk: false, unique: true, notNull: true, increment: false },
    ]);
    expect(parseDbmlToGraph(dbml, []).error).toBeNull();
    expect(dbml).toContain("Table users");

    dbml = updateTableInDbml(
      dbml,
      "users",
      "accounts",
      [
        { name: "id", type: "uuid", pk: true, unique: false, notNull: true, increment: false },
      ],
      "#6366f1",
      "Cuentas activas"
    );
    expect(dbml).toContain("Table accounts [headercolor: #6366f1, note: 'Cuentas activas']");
    expect(dbml).not.toContain("Table users");

    dbml = removeTableFromDbml(dbml, "accounts");
    expect(dbml.trim()).toBe("");
  });

  it("appends, updates, and removes relationships", () => {
    let dbml = `Table users {\n  id int [pk]\n}\n\nTable orders {\n  id int [pk]\n  user_id int\n}\n`;
    dbml = appendRefToDbml(dbml, "orders", "user_id", "users", "id", ">");
    expect(dbml).toContain("Ref: orders.user_id > users.id");

    dbml = updateRefInDbml(
      dbml,
      "orders",
      "user_id",
      "users",
      "id",
      "1:1",
      "cascade",
      "restrict"
    );
    expect(dbml).toContain("Ref: orders.user_id - users.id [delete: cascade, update: restrict]");

    dbml = removeRefFromDbml(dbml, "orders", "user_id", "users", "id");
    expect(dbml).not.toContain("Ref:");
  });

  it("appends and removes enums, sticky notes, and table groups", () => {
    let dbml = "Table users {\n  id int [pk]\n}\n";
    dbml = appendEnumToDbml(dbml, "status", ["open", "closed"]);
    dbml = appendStickyNoteToDbml(dbml, "memo", "Notas internas");
    dbml = appendTableGroupToDbml(dbml, "core", ["users"], "#3b82f6");

    const parsed = parseDbmlToGraph(dbml, []);
    expect(parsed.error).toBeNull();
    expect(parsed.nodes.filter((n) => n.type === "enum")).toHaveLength(1);
    expect(parsed.nodes.filter((n) => n.type === "note")).toHaveLength(1);
    expect(parsed.nodes.filter((n) => n.type === "group")).toHaveLength(1);

    dbml = removeEnumFromDbml(dbml, "status");
    dbml = removeStickyNoteFromDbml(dbml, "memo");
    dbml = removeTableGroupFromDbml(dbml, "core");

    const cleaned = parseDbmlToGraph(dbml, []);
    expect(cleaned.error).toBeNull();
    expect(cleaned.nodes.filter((n) => n.type === "table")).toHaveLength(1);
    expect(cleaned.nodes).toHaveLength(1);
  });
});
