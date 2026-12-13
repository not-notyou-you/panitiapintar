import { describe, expect, it } from "vitest";
import { buildRemoteSql, readMigrations } from "@/scripts/remote-sql.mjs";
import { publicEnvSchema } from "@/lib/env.public";

const base = { NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co", NEXT_PUBLIC_SUPABASE_ANON_KEY: "a".repeat(40) };

describe("remote schema SQL", () => {
  const sql = buildRemoteSql(readMigrations(), "panitiapintar");

  it("pins every function to the dedicated schema, never public", () => {
    expect(sql).not.toMatch(/search_path\s*=\s*public/);
    expect(sql).not.toMatch(/\bpublic\.[a-z_]+/);
    expect(sql).toContain("set search_path = panitiapintar, auth");
  });

  it("refuses to install over an existing schema or bucket", () => {
    expect(sql).toMatch(/schema panitiapintar already exists/);
    expect(sql).toMatch(/bucket documents-raw already exists/);
    expect(sql).not.toMatch(/^create schema if not exists/m);
  });

  it("prefixes objects that live outside the schema", () => {
    expect(sql).toContain("create trigger panitiapintar_on_auth_user_created");
    expect(sql).not.toMatch(/create trigger on_auth_user_created/);
    expect(sql).toMatch(/create policy panitiapintar_documents_raw_admin_select on storage\.objects/);
  });

  it("keeps the hardening revokes and public_context grant", () => {
    expect(sql).toContain("revoke select on committees from anon;");
    expect(sql).toContain("revoke execute on function rate_limit_hit(text, int, int) from anon, authenticated;");
    expect(sql).toContain("grant execute on function public_context(text) to anon, authenticated;");
  });

  it.each(["public", "auth", "storage", "Panitia", "x; drop schema public", "", "1abc"])("rejects schema %j", (s) => {
    expect(() => buildRemoteSql(readMigrations(), s)).toThrow(/invalid schema/);
  });

  it("fails loudly when a migration changes what the rewrite expects", () => {
    const extra = [...readMigrations(), { name: "9999_x.sql", sql: "create or replace function f() returns int language sql set search_path = public as $$ select 1 $$;" }];
    expect(() => buildRemoteSql(extra, "panitiapintar")).toThrow(/expected 19/);
  });
});

describe("NEXT_PUBLIC_SUPABASE_DB_SCHEMA", () => {
  it("defaults to public", () => {
    expect(publicEnvSchema.parse(base).NEXT_PUBLIC_SUPABASE_DB_SCHEMA).toBe("public");
  });

  it.each(["Panitia", "a-b", "x;drop", "a b"])("rejects %j", (v) => {
    expect(publicEnvSchema.safeParse({ ...base, NEXT_PUBLIC_SUPABASE_DB_SCHEMA: v }).success).toBe(false);
  });
});
