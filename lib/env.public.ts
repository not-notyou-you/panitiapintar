import { z } from "zod";

// Only values that are safe to ship to the browser. Next inlines NEXT_PUBLIC_* at build time,
// so each one must be referenced literally.
export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(20),
  // Postgres schema holding the app's tables. "public" locally; a dedicated schema on a shared project.
  NEXT_PUBLIC_SUPABASE_DB_SCHEMA: z
    .string()
    .regex(/^[a-z_][a-z0-9_]{0,40}$/)
    .default("public"),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export const publicEnv: PublicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_SUPABASE_DB_SCHEMA: process.env.NEXT_PUBLIC_SUPABASE_DB_SCHEMA || undefined,
});

// supabase-js types a client by its schema literal and the app's code is written against the default
// ("public"). There are no generated DB types, so the name only selects which schema PostgREST serves;
// the cast keeps every client the same type whichever schema is configured.
export const dbSchema = publicEnv.NEXT_PUBLIC_SUPABASE_DB_SCHEMA as "public";
