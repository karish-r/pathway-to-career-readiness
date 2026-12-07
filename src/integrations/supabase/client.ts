import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const DEFAULT_SUPABASE_URL = "https://vfmfbxfebzqqenoibofv.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KFyamIzTMKTOcthBCWfsYw_r7Z51Neh";

const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const processEnv =
  typeof process !== "undefined" ? (process.env as Record<string, string | undefined>) : undefined;

const supabaseUrl =
  metaEnv?.["VITE_SUPABASE_URL"] ||
  metaEnv?.["SUPABASE_URL"] ||
  processEnv?.["VITE_SUPABASE_URL"] ||
  processEnv?.["SUPABASE_URL"] ||
  DEFAULT_SUPABASE_URL;

const supabasePublishableKey =
  metaEnv?.["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
  metaEnv?.["SUPABASE_PUBLISHABLE_KEY"] ||
  processEnv?.["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
  processEnv?.["SUPABASE_PUBLISHABLE_KEY"] ||
  DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient<Database>(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});