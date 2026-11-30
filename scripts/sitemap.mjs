#!/usr/bin/env node
/* Gera sitemap.xml e robots.txt a partir de projects.js.
   Uso:  node scripts/sitemap.mjs
   Também sincroniza o endereço do site (AB_SITE) nas tags canonical e Open Graph. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = (f) => path.join(root, f);

const win = {};
new Function("window", readFileSync(file("projects.js"), "utf8"))(win);
const site = String(win.AB_SITE || "").replace(/\/?$/, "/");
if (!/^https?:\/\//.test(site)) {
  console.error("AB_SITE inválido em projects.js");
  process.exit(1);
}
const projects = win.AB_PROJECTS || [];

/* Mesma regra de slug de assets/js/data.js */
const slug = (repoUrl, i) => {
  const m = String(repoUrl || "")
    .trim()
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "")
    .match(/github\.com\/[^/\s?#]+\/([^/\s?#]+)/i);
  const r = m ? m[1] : String(repoUrl || "");
  return (
    r
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "projecto-" + (i + 1)
  );
};

const today = new Date().toISOString().slice(0, 10);
const urls = [{ loc: site, pri: "1.0", freq: "weekly" }].concat(
  projects.map((p, i) => ({
    loc: site + "projecto.html?slug=" + slug(p.repo, i),
    pri: "0.8",
    freq: "monthly",
  })),
);

const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.pri}</priority>\n  </url>`,
    )
    .join("\n") +
  "\n</urlset>\n";
writeFileSync(file("sitemap.xml"), xml);
writeFileSync(
  file("robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`,
);

/* Sincroniza o endereço nas páginas estáticas, se tiver mudado. */
const idx = readFileSync(file("index.html"), "utf8");
const old = (idx.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
if (old && old !== site) {
  for (const f of ["index.html", "404.html"]) {
    if (!existsSync(file(f))) continue;
    writeFileSync(file(f), readFileSync(file(f), "utf8").split(old).join(site));
  }
  const pj = readFileSync(file("projecto.html"), "utf8");
  writeFileSync(file("projecto.html"), pj.split(old).join(site));
  console.log("Endereço actualizado:", old, "→", site);
}
console.log(
  `sitemap.xml: ${urls.length} páginas · robots.txt actualizado (${site})`,
);
