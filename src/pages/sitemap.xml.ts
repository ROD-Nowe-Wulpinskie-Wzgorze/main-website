import type { APIRoute } from "astro";

const routes = ["/", "/ogloszenia/", "/dokumenty/", "/zarzad/", "/kontakt/", "/systemy/"];

export const GET: APIRoute = ({ site }) => {
  const base = (site?.toString() ?? "https://nowewulpinskiewzgorze.org").replace(/\/$/, "");
  const now = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map(
      (p) =>
        `<url><loc>${base}${p}</loc><lastmod>${now}</lastmod><changefreq>${
          p === "/ogloszenia/" ? "hourly" : "monthly"
        }</changefreq></url>`,
    )
    .join("");
  const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/sitemaps/0.9">${urls}</urlset>`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
