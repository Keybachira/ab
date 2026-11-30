const $ = (s, r = document) => r.querySelector(s),
  pad = (n) => String(n).padStart(2, "0");
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const STATUS_COLOR = {
  Activo: "var(--accent)",
  Pausado: "var(--amber)",
  Arquivado: "var(--muted)",
};
const safeUrl = (u) => /^https?:\/\//i.test(u || "");
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function hues(p) {
  const h = hash(p.slug || p.name || "x");
  return [h % 360, (h >>> 9) % 360];
}
function monogram(p) {
  const w = String(p.name || "")
    .replace(/[^A-Za-zÀ-ÿ0-9\- ]/g, "")
    .split(/[\s\-]+/)
    .filter(Boolean);
  if (!w.length) return "?";
  if (w[0].length <= 2) return w[0].toUpperCase();
  return (w[0][0] + (w[1] ? w[1][0] : w[0][1] || "")).toUpperCase();
}
function coverStyle(p) {
  const [a, b] = hues(p);
  return (
    "background:radial-gradient(60% 80% at 20% 25%,hsl(" +
    a +
    " 75% 58%) 0,transparent 70%),radial-gradient(55% 75% at 80% 75%,hsl(" +
    b +
    " 80% 52%) 0,transparent 70%),linear-gradient(135deg,hsl(" +
    a +
    " 45% 16%),hsl(" +
    b +
    " 50% 10%))"
  );
}
(function theme() {
  const root = document.documentElement,
    l = $("#themeLight"),
    d = $("#themeDark"),
    m = $('meta[name="theme-color"]');
  function ap(t) {
    root.setAttribute("data-theme", t);
    l.setAttribute("aria-pressed", String(t === "light"));
    d.setAttribute("aria-pressed", String(t === "dark"));
    m.setAttribute("content", t === "light" ? "#F1EFE9" : "#1E1E1E");
    try {
      localStorage.setItem("ab-theme", t);
    } catch (e) {}
  }
  l.onclick = () => ap("light");
  d.onclick = () => ap("dark");
  ap(root.getAttribute("data-theme") === "light" ? "light" : "dark");
})();

(async function () {
  const list = await ABData.load(),
    slug = new URLSearchParams(location.search).get("slug");
  const i = list.findIndex((p) => p.slug === slug);
  if (i < 0) {
    if (window.ABSeo) ABSeo.noindex();
    $("#d").innerHTML =
      '<div class="dinfo"><h1 class="title">Projecto não encontrado</h1><p>Confirma o endereço ou volta à lista.</p><a class="view big" href="index.html">← Projectos</a></div>';
    return;
  }
  const p = list[i],
    N = list.length,
    prev = list[(i + N - 1) % N],
    next = list[(i + 1) % N];
  if (window.ABSeo) ABSeo.project(p);
  const color = STATUS_COLOR[p.status] || "var(--muted)";
  const fm = new Intl.DateTimeFormat("pt-PT", {
    month: "short",
    year: "numeric",
  });
  const art =
    '<span class="art">' +
    (safeUrl(p.cover) || (p.cover && !/^javascript:/i.test(p.cover))
      ? '<img alt="" src="' + esc(p.cover) + '" onerror="this.remove()">'
      : "") +
    "</span>";
  const base =
    '<span style="position:absolute;inset:0;' +
    coverStyle(p) +
    '"></span><i class="hatch"></i><b class="gl" style="font-size:96px">' +
    esc(monogram(p)) +
    "</b>";
  $("#d").innerHTML =
    '<div class="dcover">' +
    art.replace('<span class="art">', '<span class="art">' + base) +
    "</div>" +
    '<div class="dinfo">' +
    '<div class="lab">N°' +
    pad(i + 1) +
    " / " +
    pad(N) +
    "</div>" +
    '<h1 class="title">' +
    esc(p.name) +
    "</h1>" +
    '<div class="row"><span class="tag">Dono/' +
    esc(p.owner.name) +
    '</span><span class="tag">' +
    esc(p.year || "—") +
    "</span>" +
    (p.stack || [])
      .map((s) => '<span class="tag">' + esc(s) + "</span>")
      .join("") +
    "</div>" +
    (p.desc ? "<p>" + esc(p.desc) + "</p>" : "") +
    '<div class="facts"><div><span class="lab">Estado</span><b><span class="sdot" style="background:' +
    color +
    ';margin-right:8px"></span>' +
    esc(p.status) +
    '</b></div><div><span class="lab">Estrelas</span><b>' +
    p.stars +
    '</b></div><div><span class="lab">Forks</span><b>' +
    p.forks +
    '</b></div><div><span class="lab">Último commit</span><b>' +
    (p.pushed ? esc(fm.format(new Date(p.pushed))) : "—") +
    "</b></div></div>" +
    '<div id="langs"></div>' +
    '<div class="row" style="gap:8px">' +
    p.links
      .filter((l) => safeUrl(l.url))
      .map(
        (l, k) =>
          '<a class="view big' +
          (k ? "" : " pri") +
          '" href="' +
          esc(l.url) +
          '" target="_blank" rel="noopener">' +
          esc(l.label) +
          "</a>",
      )
      .join("") +
    "</div>" +
    '<div class="row" style="gap:8px;margin-top:8px"><a class="view big" href="index.html?p=' +
    encodeURIComponent(p.slug) +
    '">← Projectos</a><a class="view big" href="projecto.html?slug=' +
    encodeURIComponent(prev.slug) +
    '" aria-label="Anterior">←</a><a class="view big" href="projecto.html?slug=' +
    encodeURIComponent(next.slug) +
    '" aria-label="Seguinte">→</a></div>' +
    "</div>";
  const L = await ABData.languages(p);
  if (L) {
    const e = Object.entries(L),
      t = e.reduce((s, x) => s + x[1], 0);
    if (t) {
      const col = (n) => "hsl(" + (hash(n) % 360) + " 65% 58%)";
      $("#langs").innerHTML =
        '<div class="langs" role="img" aria-label="Linguagens">' +
        e
          .map(
            ([n, v]) =>
              '<i style="width:' +
              ((v / t) * 100).toFixed(1) +
              "%;background:" +
              col(n) +
              '"></i>',
          )
          .join("") +
        '</div><div class="leg">' +
        e
          .slice(0, 6)
          .map(
            ([n, v]) =>
              '<span><span class="sdot" style="background:' +
              col(n) +
              '"></span>' +
              esc(n) +
              " " +
              ((v / t) * 100).toFixed(0) +
              "%</span>",
          )
          .join("") +
        "</div>";
    }
  }
  addEventListener("keydown", (e) => {
    if (e.key === "Escape")
      location.href = "index.html?p=" + encodeURIComponent(p.slug);
    else if (e.key === "ArrowRight")
      location.href = "projecto.html?slug=" + encodeURIComponent(next.slug);
    else if (e.key === "ArrowLeft")
      location.href = "projecto.html?slug=" + encodeURIComponent(prev.slug);
  });
})();
