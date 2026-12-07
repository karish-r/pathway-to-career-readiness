import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const DEFAULT_SUPABASE_URL = "https://vfmfbxfebzqqenoibofv.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KFyamIzTMKTOcthBCWfsYw_r7Z51Neh";

function readEnv(key: string): string | undefined {
  if (typeof process !== "undefined" && process.env?.[key]) {
    return process.env[key];
  }
  if (typeof import.meta !== "undefined") {
    const metaEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
    if (metaEnv?.[key]) return metaEnv[key];
  }
  return undefined;
}

export function getSupabaseServerConfig() {
  const url = readEnv("SUPABASE_URL") || readEnv("VITE_SUPABASE_URL") || DEFAULT_SUPABASE_URL;
  const key =
    readEnv("SUPABASE_PUBLISHABLE_KEY") ||
    readEnv("VITE_SUPABASE_PUBLISHABLE_KEY") ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY;
  return { url, key };
}

export function createUserSupabaseClient(accessToken?: string) {
  const { url, key } = getSupabaseServerConfig();
  return createClient<Database>(url, key, {
    global: accessToken
      ? {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      : undefined,
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function requireAuthenticatedUser(requestOrToken?: Request | string | null) {
  let token = "";

  if (typeof requestOrToken === "string") {
    token = requestOrToken.replace(/^Bearer\s+/i, "").trim();
  } else if (requestOrToken instanceof Request) {
    const authHeader = requestOrToken.headers.get("Authorization") ?? "";
    token = authHeader.replace(/^Bearer\s+/i, "").trim();
  }

  const client = createUserSupabaseClient(token || undefined);
  const { data, error } = token
    ? await client.auth.getUser(token)
    : await client.auth.getUser();

  if (error || !data.user) {
    throw new Error("Unauthorized: Invalid token");
  }

  return { user: data.user, supabase: client };
}