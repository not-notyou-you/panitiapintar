export interface Migration {
  name: string;
  sql: string;
}
export const SCHEMA_RE: RegExp;
export function buildRemoteSql(migrations: Migration[], schema: string): string;
export function readMigrations(dir?: string): Migration[];
