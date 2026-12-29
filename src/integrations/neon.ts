import { neon } from "@neondatabase/serverless";
import { readEnv } from "@/lib/env";

export function getSql() {
  const url = readEnv().DATABASE_URL;
  if (!url) return null;
  return neon(url);
}
