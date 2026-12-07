import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const DEFAULT_SUPABASE_URL = "https://vfmfbxfebzqqenoibofv.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_KFyamIzTMKTOcthBCWfsYw_r7Z51Neh";

function readEnv(key: string): string | undefined {
  const processEnv =
    typeof process !== "undefined"
      ? (process.env as Record<string, string | undefined>)
      : undefined;
  if (processEnv?.[key]) return processEnv[key];

  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (metaEnv?.[key]) return metaEnv[key];

  return undefined;
}

export function getSupabaseServerConfig() {
  const url =
    readEnv("CUSTOM_SUPABASE_URL") ||
    readEnv("SUPABASE_URL") ||
    readEnv("VITE_SUPABASE_URL") ||
    DEFAULT_SUPABASE_URL;

  const key =
    readEnv("CUSTOM_SUPABASE_PUBLISHABLE_KEY") ||
    readEnv("SUPABASE_PUBLISHABLE_KEY") ||
    readEnv("VITE_SUPABASE_PUBLISHABLE_KEY") ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY;

  return { url, key };
}

function extractTokenFromCookieHeader(cookieHeader: string | null): string {
  if (!cookieHeader) return "";
  const parts = cookieHeader.split(";").map((p) => p.trim());
  const sbCookie = parts.find((p) => p.startsWith("sb-") && p.includes("-auth-token="));
  if (!sbCookie) return "";

  const eqIndex = sbCookie.indexOf("=");
  if (eqIndex === -1) return "";
  const rawVal = decodeURIComponent(sbCookie.slice(eqIndex + 1));

  try {
    const parsed: unknown = JSON.parse(rawVal);
    if (Array.isArray(parsed) && typeof parsed[0] === "string") {
      return parsed[0];
    }
    if (parsed && typeof parsed === "object" && "access_token" in parsed) {
      const token = (parsed as { access_token?: unknown }).access_token;
      if (typeof token === "string") return token;
    }
  } catch {
    // Fallback if stored as plain token string
  }

  return rawVal.replace(/^"|"$/g, "");
}

export function createUserSupabaseClient(accessToken?: string) {
  const { url, key } = getSupabaseServerConfig();
  return createClient<Database>(url, key, {
    ...(accessToken
      ? {
          global: {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        }
      : {}),
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function requireAuthenticatedUser(
  requestOrToken?: Request | string | null,
  explicitToken?: string,
) {
  let token = (explicitToken ?? "").replace(/^Bearer\s+/i, "").trim();

  if (!token) {
    if (typeof requestOrToken === "string") {
      token = requestOrToken.replace(/^Bearer\s+/i, "").trim();
    } else if (requestOrToken instanceof Request) {
      const authHeader = requestOrToken.headers.get("Authorization") ?? "";
      token = authHeader.replace(/^Bearer\s+/i, "").trim();
      if (!token) {
        token = extractTokenFromCookieHeader(requestOrToken.headers.get("cookie"));
      }
    }
  }

  if (!token) {
    throw new Error("Unauthorized: Invalid token");
  }

  const client = createUserSupabaseClient(token);
  const { data, error } = await client.auth.getUser(token);

  if (error || !data.user) {
    throw new Error("Unauthorized: Invalid token");
  }

  return { user: data.user, supabase: client };
}