export type RawDoc = {
  title: string;
  driveUrl: string;
  updated: string;
};

export type Doc = {
  id: string;
  title: string;
  updated: string;
  updatedLabel: string;
  placeholder: boolean;
  preview?: string;
  open?: string;
  download?: string;
  driveUrl: string;
};

const ID_PATTERNS = [
  /\/file\/d\/([a-zA-Z0-9_-]{10,})/,
  /\/document\/d\/([a-zA-Z0-9_-]{10,})/,
  /[?&]id=([a-zA-Z0-9_-]{10,})/,
  /\/d\/([a-zA-Z0-9_-]{10,})/,
];

export function extractDriveId(url: string): string | null {
  if (!url || url.includes("[")) return null;
  for (const re of ID_PATTERNS) {
    const m = url.match(re);
    if (m) return m[1];
  }
  return null;
}

export function toDoc(raw: RawDoc, i: number): Doc {
  const id = extractDriveId(raw.driveUrl);
  const slug = raw.title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || `doc-${i}`;
  const placeholder = !id;
  const hasDate = !!raw.updated && !raw.updated.includes("[");
  return {
    id: slug,
    title: raw.title,
    updated: raw.updated,
    updatedLabel: placeholder ? "Wkrótce" : hasDate ? raw.updated : "",
    placeholder,
    driveUrl: raw.driveUrl,
    preview: id ? `https://drive.google.com/file/d/${id}/preview` : undefined,
    open:    id ? `https://drive.google.com/file/d/${id}/view`    : undefined,
    download:id ? `https://drive.google.com/uc?export=download&id=${id}` : undefined,
  };
}
