import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = "https://madni-realstate.online";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const XML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (character) => XML_ENTITIES[character] ?? character);
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const staticEntries: SitemapEntry[] = [
          { path: "/", changefreq: "daily", priority: "1.0" },
          { path: "/properties", changefreq: "daily", priority: "0.9" },
          { path: "/projects", changefreq: "weekly", priority: "0.7" },
          { path: "/request", changefreq: "weekly", priority: "0.8" },
          { path: "/sell", changefreq: "weekly", priority: "0.8" },
          { path: "/about", changefreq: "monthly", priority: "0.6" },
          { path: "/contact", changefreq: "monthly", priority: "0.6" },
          { path: "/compare", changefreq: "monthly", priority: "0.4" },
          { path: "/locations/maghagha", changefreq: "weekly", priority: "0.9" },
          { path: "/locations/minya", changefreq: "weekly", priority: "0.9" },
        ];

        const propertyEntries: SitemapEntry[] = [];
        const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

        if (!url || !key) {
          throw new Error("Sitemap data source is unavailable");
        }

        const sb = createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const pageSize = 1000;
        let from = 0;
        let hasMore = true;

        while (hasMore) {
          const { data, error } = await sb
              .from("properties")
              .select("id,code,updated_at")
              .eq("review_status", "approved")
              .eq("published", true)
              .order("updated_at", { ascending: false })
              .range(from, from + pageSize - 1);

          if (error) {
            throw new Error(`Could not build property sitemap: ${error.message}`);
          }

          for (const row of data ?? []) {
            const slug = row.code ?? row.id;
            propertyEntries.push({
              path: `/properties/${encodeURIComponent(slug)}`,
              lastmod: row.updated_at ? new Date(row.updated_at).toISOString() : undefined,
              changefreq: "weekly",
              priority: "0.8",
            });
          }

          hasMore = (data?.length ?? 0) === pageSize;
          from += pageSize;
        }

        const entries = [...staticEntries, ...propertyEntries];
        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${escapeXml(`${BASE_URL}${e.path}`)}</loc>`,
            e.lastmod ? `    <lastmod>${escapeXml(e.lastmod)}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});