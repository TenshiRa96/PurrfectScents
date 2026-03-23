import "server-only";

import { createClient } from "@supabase/supabase-js";

function getServiceSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return null;
  }

  return { url, key };
}

export function hasServiceSupabaseConfig() {
  return Boolean(getServiceSupabaseConfig());
}

export function createServiceSupabaseClient() {
  const config = getServiceSupabaseConfig();

  if (!config) {
    throw new Error("Missing Supabase service configuration.");
  }

  return createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}
