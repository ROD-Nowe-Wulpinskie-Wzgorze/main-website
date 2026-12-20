type RawPost = {
  created_time: string;
  message?: string;
  permalink_url?: string;
  full_picture?: string;
  local_picture?: string;
  id?: string;
};

export type Post = {
  id: string;
  date: Date;
  dateLabel: string;
  lead: string;
  body: string;
  message: string;
  permalink: string;
  picture?: string;
};

function formatDate(d: Date): string {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mm}.${d.getFullYear()}`;
}

export function normalisePost(raw: RawPost, i: number): Post | null {
  const message = (raw.message ?? "").trim();
  if (!message) return null;
  const lines = message.split(/\r?\n/);
  const lead = lines[0].trim();
  const body = lines.slice(1).join("\n").trim();
  const date = new Date(raw.created_time);
  return {
    id: raw.id ?? `post-${i}-${raw.created_time}`,
    date,
    dateLabel: formatDate(date),
    lead,
    body: body || message,
    message,
    permalink: raw.permalink_url ?? "https://www.facebook.com/profile.php?id=61567495885747",
    picture: raw.local_picture ?? raw.full_picture,
  };
}

export async function loadPosts(): Promise<Post[]> {
  let raw: RawPost[] = [];
  try {
    const mod = await import("../data/posts.json");
    raw = (mod.default ?? mod) as RawPost[];
  } catch {
    const mod = await import("../../content/posts.sample.json");
    raw = (mod.default ?? mod) as RawPost[];
  }
  return raw
    .map((r, i) => normalisePost(r, i))
    .filter((p): p is Post => p !== null)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}
