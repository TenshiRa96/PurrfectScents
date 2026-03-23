"use client";

import { type SupabaseClient } from "@supabase/supabase-js";

import { hasSupabasePublicConfig } from "@/utils/supabase/config";
import { createClient } from "@/utils/supabase/client";

let browserClient: SupabaseClient | null = null;

export function getBrowserSupabaseClient() {
  if (!hasSupabasePublicConfig()) {
    return null;
  }

  if (!browserClient) {
    browserClient = createClient();
  }

  return browserClient;
}
