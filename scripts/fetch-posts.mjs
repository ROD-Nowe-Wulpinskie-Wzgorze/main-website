#!/usr/bin/env node
/**
 * Fetches recent Facebook Page posts and writes them to:
 *   src/data/posts.json            — consumed by Astro at build time
 *   public/data/posts.json         — emitted to the build output as the public fallback
 *
 * Fallback chain (ordered):
 *   1. Fresh Graph API fetch        — needs FB_PAGE_TOKEN and FB_PAGE_ID
 *   2. Last published posts.json    — https://nowewulpinskiewzgorze.org/data/posts.json
 *   3. content/posts.sample.json    — local-dev only, logged loudly, exit 0 locally but
 *                                     the CI step sets FAIL_ON_FALLBACK=1 and exits 1
 *                                     AFTER the files are written, so the build still
 *                                     proceeds with the fallback and GitHub emails us.
 *
 * Images: if a post has `full_picture`, we download it at build time into
 *   public/data/posts/<post-id>.jpg and rewrite the reference to `local_picture`
 *   (served from our own origin — Meta's CDN is never hot-linked from visitors' browsers).
 *
 * The token is never logged or written to disk.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const GRAPH_VERSION = "v21.0";
const TOKEN = process.env.FB_PAGE_TOKEN;
const PAGE_ID = process.env.FB_PAGE_ID;
const PUBLIC_FALLBACK_URL = "https://nowewulpinskiewzgorze.org/data/posts.json";
const FAIL_ON_FALLBACK = process.env.FAIL_ON_FALLBACK === "1";

const FIELDS = ["id", "message", "created_time", "permalink_url", "full_picture"].join(",");
const LIMIT = 50;

async function fetchJson(url, init) {
  const r = await fetch(url, init);
  if (!r.ok) {
    const body = await r.text().catch(() => "");
    throw new Error(`HTTP ${r.status} ${r.statusText} — ${body.slice(0, 200)}`);
  }
  return r.json();
}

async function fetchFromGraph() {
  if (!TOKEN || !PAGE_ID) {
    throw new Error("Missing FB_PAGE_TOKEN or FB_PAGE_ID — skipping Graph fetch");
  }
  const url = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${PAGE_ID}/posts`);
  url.searchParams.set("fields", FIELDS);
  url.searchParams.set("limit", String(LIMIT));
  url.searchParams.set("access_token", TOKEN);
  const j = await fetchJson(url.toString());
  if (!Array.isArray(j.data)) throw new Error("Graph response missing `data` array");
  return j.data;
}

async function fetchPublicFallback() {
  const j = await fetchJson(PUBLIC_FALLBACK_URL);
  if (!Array.isArray(j)) throw new Error("Public fallback is not an array");
  return j;
}

async function loadSample() {
  const buf = await fs.readFile(path.join(ROOT, "content", "posts.sample.json"), "utf8");
  return JSON.parse(buf);
}

async function downloadImages(posts) {
  const outDir = path.join(ROOT, "public", "data", "posts");
  await fs.mkdir(outDir, { recursive: true });
  for (const p of posts) {
    if (!p.full_picture) continue;
    const idSafe = String(p.id || p.created_time).replace(/[^a-zA-Z0-9_.-]/g, "_");
    const dest = path.join(outDir, `${idSafe}.jpg`);
    try {
      const r = await fetch(p.full_picture);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      await fs.writeFile(dest, buf);
      p.local_picture = `/data/posts/${idSafe}.jpg`;
      delete p.full_picture;
    } catch (e) {
      console.warn(`[fetch-posts] image skipped for ${idSafe}: ${e.message}`);
    }
  }
}

async function writeOutputs(posts) {
  const data = posts.filter((p) => (p.message ?? "").trim().length > 0);
  const target1 = path.join(ROOT, "src", "data", "posts.json");
  const target2 = path.join(ROOT, "public", "data", "posts.json");
  await fs.mkdir(path.dirname(target1), { recursive: true });
  await fs.mkdir(path.dirname(target2), { recursive: true });
  const serialised = JSON.stringify(data, null, 2);
  await fs.writeFile(target1, serialised);
  await fs.writeFile(target2, serialised);
  console.log(`[fetch-posts] wrote ${data.length} posts`);
}

async function main() {
  let posts;
  let source = "graph";
  let fellBack = false;

  try {
    posts = await fetchFromGraph();
    await downloadImages(posts);
  } catch (e) {
    fellBack = true;
    console.warn(`[fetch-posts] Graph fetch failed: ${e.message}`);
    try {
      posts = await fetchPublicFallback();
      source = "public-json";
      console.warn("[fetch-posts] using last published public posts.json");
    } catch (e2) {
      console.warn(`[fetch-posts] public fallback failed: ${e2.message}`);
      posts = await loadSample();
      source = "sample";
      console.warn("[fetch-posts] using content/posts.sample.json (dev only)");
    }
  }

  await writeOutputs(posts);
  console.log(`[fetch-posts] source=${source}`);

  if (FAIL_ON_FALLBACK && fellBack) {
    console.error("[fetch-posts] FAIL_ON_FALLBACK: build artifacts written, now failing job so GitHub notifies the maintainers.");
    process.exit(1);
  }
}

main().catch((e) => {
  console.error("[fetch-posts] unexpected error:", e);
  process.exit(1);
});
