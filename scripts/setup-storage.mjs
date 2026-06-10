/**
 * One-time script to create Supabase storage buckets.
 * Usage: node scripts/setup-storage.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "../.env.local");

function loadEnv() {
  if (!existsSync(envPath)) {
    console.error("Missing .env.local");
    process.exit(1);
  }
  const env = {};
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    env[trimmed.slice(0, eq)] = trimmed.slice(eq + 1);
  }
  return env;
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const buckets = [
  { id: "products", public: true },
  { id: "invoices", public: false },
  { id: "imports", public: false },
  { id: "backups", public: false },
];

const { data: existing } = await supabase.storage.listBuckets();
const existingIds = new Set((existing ?? []).map((b) => b.id));

for (const bucket of buckets) {
  if (existingIds.has(bucket.id)) {
    console.log(`✓ Bucket "${bucket.id}" already exists`);
    continue;
  }

  const { error } = await supabase.storage.createBucket(bucket.id, {
    public: bucket.public,
  });

  if (error) {
    console.error(`✗ Failed to create "${bucket.id}":`, error.message);
  } else {
    console.log(`✓ Created bucket "${bucket.id}" (public: ${bucket.public})`);
  }
}

console.log("\nDone. If any bucket failed, run supabase/migrations/003_storage_buckets.sql in SQL Editor.");
