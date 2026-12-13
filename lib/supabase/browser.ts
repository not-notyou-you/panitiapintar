"use client";
import { createBrowserClient } from "@supabase/ssr";
import { dbSchema, publicEnv } from "@/lib/env.public";

export function browserClient() {
  return createBrowserClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    db: { schema: dbSchema },
  });
}
