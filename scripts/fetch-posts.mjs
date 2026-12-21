#!/usr/bin/env node
/**
 * Fetches recent Facebook Page posts and writes them to:
 *   src/data/posts.json            — consumed by Astro at build time
 *   public/data/posts.json         — emitted to the build output as the public fallback
 *
 * Fallback chain (ordered):
 *   1. Fresh Graph API fetch        — needs FB_PAGE_TOKEN and FB_PAGE_ID
 *   2. Last published posts.json    — https://nowewulpinskiewzgorze.org/data/posts.json
 *      (the images it references are re-downloaded from the live site too)
 *   3. content/posts.sample.json    — local dev ONLY. With FAIL_ON_FALLBACK=1 (CI) this
 *                                     step is never taken: the script writes nothing,
 *                                     reports source=none and exits 1, and the workflow
 *                                     skips the deploy so the live site keeps its posts.
 *
 * In CI (FAIL_ON_FALLBACK=1) any fallback exits 1 so GitHub emails the maintainers.
 * The source used (graph | public-json | sample | none) goes to $GITHUB_OUTPUT.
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
// Tried in order. The github.io URL keeps working while the custom domain has
// no TLS certificate yet (it redirects to the custom domain over plain HTTP).
const PUBLIC_FALLBACK_URLS = [
  "https://nowewulpinskiewzgorze.org/data/posts.json",
  "https://rod-nowe-wulpinskie-wzgorze.github.io/main-website/data/posts.json",
];
const FAIL_ON_FALLBACK = process.env.FAIL_ON_FALLBACK === "1";

// `attachments{media,subattachments,type}` gives the uncropped image URL
// (`media.image.src`) and, for multi-photo posts, each sub-image. Those are
// larger than the thumbnail that `full_picture` returns.
const FIELDS = [
  "id",
  "message",
  "created_time",
  "permalink_url",
  "full_picture",
  "attachments{media,subattachments,type}",
].join(",");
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

// Returns { posts, base } where base is the URL the JSON was actually served from
// (after redirects), used to resolve the relative image paths in it.
async function fetchPublicFallback() {
  const errors = [];
  for (const url of PUBLIC_FALLBACK_URLS) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status} ${r.statusText}`);
      const j = await r.json();
      if (!Array.isArray(j) || j.length === 0) throw new Error("not a non-empty array");
      // Real Graph posts always carry an id; sample posts never do. Refuse to
      // propagate sample data that may have been published by mistake.
      if (j.some((p) => !p.id)) throw new Error("contains sample posts (no id)");
      return { posts: j, base: new URL("..", r.url) };
    } catch (e) {
      errors.push(`${url}: ${e.cause?.message ?? e.message}`);
    }
  }
  throw new Error(errors.join("; "));
}

// The public JSON references images by relative path (data/posts/<name>.jpg).
// A fresh build does not have them, so download them again from the live site.
async function restorePublicImages(posts, base) {
  const outDir = path.join(ROOT, "public", "data", "posts");
  await fs.mkdir(outDir, { recursive: true });
  for (const p of posts) {
    const kept = [];
    for (const rel of p.local_pictures ?? (p.local_picture ? [p.local_picture] : [])) {
      const name = path.basename(rel);
      if (!/^[a-zA-Z0-9_.-]+$/.test(name)) continue;
      try {
        const r = await fetch(new URL(`data/posts/${name}`, base));
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        await fs.writeFile(path.join(outDir, name), Buffer.from(await r.arrayBuffer()));
        kept.push(`data/posts/${name}`);
      } catch (e) {
        console.warn(`[fetch-posts] image skipped for ${name}: ${e.message}`);
      }
    }
    if (kept.length) {
      p.local_pictures = kept;
      p.local_picture = kept[0];
    } else {
      delete p.local_pictures;
      delete p.local_picture;
    }
  }
}

async function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) {
    await fs.appendFile(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
  }
}

async function loadSample() {
  const buf = await fs.readFile(path.join(ROOT, "content", "posts.sample.json"), "utf8");
  return JSON.parse(buf);
}

// Collect every image attached to a post: the parent attachment and any
// subattachments (multi-photo posts). Falls back to `full_picture` when the
// attachments edge gave us nothing.
function collectImageSources(post) {
  const urls = [];
  const atts = post.attachments?.data ?? [];
  for (const a of atts) {
    const src = a?.media?.image?.src;
    if (src) urls.push(src);
    const subs = a?.subattachments?.data ?? [];
    for (const s of subs) {
      const ssrc = s?.media?.image?.src;
      if (ssrc) urls.push(ssrc);
    }
  }
  if (urls.length === 0 && post.full_picture) urls.push(post.full_picture);
  // Deduplicate while preserving order.
  return [...new Set(urls)];
}

async function downloadImages(posts) {
  const outDir = path.join(ROOT, "public", "data", "posts");
  await fs.mkdir(outDir, { recursive: true });
  for (const p of posts) {
    const sources = collectImageSources(p);
    const idSafe = String(p.id || p.created_time).replace(/[^a-zA-Z0-9_.-]/g, "_");
    const local = [];
    for (let i = 0; i < sources.length; i++) {
      const name = sources.length === 1 ? `${idSafe}.jpg` : `${idSafe}_${i + 1}.jpg`;
      const dest = path.join(outDir, name);
      try {
        const r = await fetch(sources[i]);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const buf = Buffer.from(await r.arrayBuffer());
        await fs.writeFile(dest, buf);
        // Relative path — resolved against <base href> in the HTML head.
        local.push(`data/posts/${name}`);
      } catch (e) {
        console.warn(`[fetch-posts] image skipped for ${name}: ${e.message}`);
      }
    }
    if (local.length) {
      p.local_pictures = local;
      p.local_picture = local[0]; // kept for backwards compatibility
    }
    delete p.full_picture;
    delete p.attachments;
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
      const fb = await fetchPublicFallback();
      posts = fb.posts;
      await restorePublicImages(posts, fb.base);
      source = "public-json";
      console.warn(`[fetch-posts] using last published posts.json from ${fb.base}`);
    } catch (e2) {
      console.warn(`[fetch-posts] public fallback failed: ${e2.message}`);
      if (FAIL_ON_FALLBACK) {
        // Never deploy sample posts to production. Write nothing; the workflow
        // skips the build and deploy so the live site stays as it is.
        await setOutput("source", "none");
        console.error("[fetch-posts] no real posts available, refusing to use sample data in CI. Deploy will be skipped.");
        process.exit(1);
      }
      posts = await loadSample();
      source = "sample";
      console.warn("[fetch-posts] using content/posts.sample.json (dev only)");
    }
  }

  await writeOutputs(posts);
  console.log(`[fetch-posts] source=${source}`);
  await setOutput("source", source);

  if (FAIL_ON_FALLBACK && fellBack) {
    console.error("[fetch-posts] FAIL_ON_FALLBACK: build artifacts written, now failing job so GitHub notifies the maintainers.");
    process.exit(1);
  }
}

main().catch((e) => {
  console.error("[fetch-posts] unexpected error:", e);
  process.exit(1);
});
