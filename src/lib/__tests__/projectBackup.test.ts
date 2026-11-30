import { describe, it, expect } from "vitest";
import { countTablesInDbml } from "@/db/database";
import {
  serializePortableDiagram,
  parseImportedDiagramFile,
} from "@/lib/projectBackup";

const SAMPLE_DBML = `
Project tienda_online {
  database_type: 'MySQL'
}

Table users {
  id int [pk, increment]
  email varchar(180) [unique, not null]
}

Table orders {
  id int [pk, increment]
  user_id int [not null]
}

TableGroup ventas {
  users
  orders
}

Ref: orders.user_id > users.id [delete: cascade]
`;

describe("countTablesInDbml", () => {
  it("counts tables accurately for valid DBML", () => {
    expect(countTablesInDbml(SAMPLE_DBML)).toBe(2);
    expect(countTablesInDbml("")).toBe(0);
  });

  it("falls back cleanly when DBML has a temporary syntax error", () => {
    const broken = `${SAMPLE_DBML}\n// Table commented {\nTable broken_table {\n  id int [pk\n`;
    expect(countTablesInDbml(broken)).toBe(3);
  });
});

describe("projectBackup (.pdiag.json & .dbml)", () => {
  it("round-trips a .pdiag.json backup preserving metadata, DBML, and rounded positions", async () => {
    const serialized = serializePortableDiagram(
      { name: "E-Commerce", db_engine: "mysql" },
      SAMPLE_DBML,
      { users: { x: 100.6, y: 40.2 }, orders: { x: 460, y: 40 } }
    );

    const imported = await parseImportedDiagramFile("ecommerce.pdiag.json", serialized);
    expect(imported.name).toBe("E-Commerce");
    expect(imported.dbEngine).toBe("mysql");
    expect(imported.dbmlCode).toBe(SAMPLE_DBML);
    expect(imported.canvasPositions).toEqual({
      users: { x: 101, y: 40 },
      orders: { x: 460, y: 40 },
    });
  });

  it("imports plain .dbml files, detects project name/engine, and runs ELK layout", async () => {
    const imported = await parseImportedDiagramFile("schema.dbml", SAMPLE_DBML);
    expect(imported.name).toBe("tienda_online");
    expect(imported.dbEngine).toBe("mysql");
    expect(imported.canvasPositions.users).toBeDefined();
    expect(imported.canvasPositions.orders).toBeDefined();
  });

  it("rejects empty, malformed JSON, and non-backup JSON files", async () => {
    await expect(parseImportedDiagramFile("empty.dbml", "  \n ")).rejects.toThrow("EMPTY_FILE");
    await expect(parseImportedDiagramFile("broken.json", "{nope")).rejects.toThrow("INVALID_JSON");
    await expect(
      parseImportedDiagramFile("other.json", '{"foo":"bar"}')
    ).rejects.toThrow("INVALID_BACKUP_SCHEMA");
  });
});
