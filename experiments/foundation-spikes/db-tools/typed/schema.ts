// Typed schema for the Kysely + pg type-safety check (hand-written here; a product would generate it from the database
// catalog and check it in CI). Money columns (numeric) are strings: pg returns numeric as text, and no number type is
// offered, so a float can never be read or written by accident.
import type { ColumnType, Generated, Insertable, Selectable } from "kysely";

/** numeric: read as string; written only as string (never number). */
export type Numeric = ColumnType<string, string, string>;
/** uuid as string. */
export type Uuid = string;

export interface BusinessTable {
  id: Uuid;
  name: string;
}

export interface BusinessOrderTable {
  business_id: Uuid;
  id: Uuid;
  order_number: string;
  total: Numeric;
  currency: string;
  note: string | null;
}

export interface SchemaMigrationsTable {
  version: string;
}

export interface Database {
  "core.business": BusinessTable;
  "ledger.business_order": BusinessOrderTable;
}

export type BusinessOrder = Selectable<BusinessOrderTable>;
export type NewBusinessOrder = Insertable<BusinessOrderTable>;
// (Generated is imported to show the pattern for identity columns; this schema has none.)
export type _Unused = Generated<number>;
