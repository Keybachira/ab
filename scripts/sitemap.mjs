#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = (name) => path.join(root, name);
const win = {};
new Function("window", readFileSync(file("projects.js"), "utf8"))(win);
const site = String(win.AB_SITE || "").replace(/\/?$/, "/");
if (!/^https?:\/\//i.test(site))
  throw new Error("AB_SITE inválido em projects.js");
const projects = Array.isArray(win.AB_PROJECTS) ? win.AB_PROJECTS : [];

function projectSlug(repoUrl) {
  try {
    const url = new URL(String(repoUrl || "").trim());
    if (!/^(www\.)?github\.com$/i.test(url.hostname)) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return (
      parts[1]
        .replace(/\.git$/i, "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || null
    );
  } catch (e) {
    return null;
  }
}

const escapeXml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c],
  );
const today = new Date().toISOString().slice(0, 10);
const locations = new Set([site]);
for (const [index, project] of projects.entries()) {
  const slug = projectSlug(project && project.repo);
  if (!slug) {
    console.warn(
      `URL GitHub inválido ignorado no sitemap (posição ${index + 1})`,
    );
    continue;
  }
  locations.add(site + "projecto.html?slug=" + encodeURIComponent(slug));
}
const urls = [...locations].map((loc) => ({
  loc,
  priority: loc === site ? "1.0" : "0.8",
  frequency: loc === site ? "weekly" : "monthly",
}));
const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.frequency}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
    )
    .join("\n") +
  "\n</urlset>\n";
writeFileSync(file("sitemap.xml"), xml);
writeFileSync(
  file("robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`,
);

const index = readFileSync(file("index.html"), "utf8");
const oldSite = (index.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
if (oldSite && oldSite !== site) {
  for (const name of ["index.html", "404.html", "projecto.html"]) {
    if (existsSync(file(name))) {
      writeFileSync(
        file(name),
        readFileSync(file(name), "utf8").split(oldSite).join(site),
      );
    }
  }
  console.log("Endereço actualizado:", oldSite, "→", site);
}
console.log(
  `sitemap.xml: ${urls.length} páginas · robots.txt actualizado (${site})`,
);
