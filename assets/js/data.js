/* Carrega os projectos de projects.js e completa-os com os dados do GitHub.
   Não precisas de editar este ficheiro. */
(function () {
  const TTL = 6 * 3600e3,
    DAY = 864e5;
  const norm = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const store = {
    get(k) {
      try {
        const v = JSON.parse(localStorage.getItem("ab:" + k));
        return v && v.d ? v : null;
      } catch (e) {
        return null;
      }
    },
    set(k, d) {
      try {
        localStorage.setItem("ab:" + k, JSON.stringify({ t: Date.now(), d }));
      } catch (e) {}
    },
  };
  async function gh(path) {
    const c = store.get(path);
    if (c && Date.now() - c.t < TTL) return c.d;
    try {
      const ctl = new AbortController(),
        to = setTimeout(() => ctl.abort(), 5000);
      const r = await fetch("https://api.github.com/" + path, {
        headers: { Accept: "application/vnd.github+json" },
        signal: ctl.signal,
      });
      clearTimeout(to);
      if (!r.ok) throw r.status;
      const d = await r.json();
      store.set(path, d);
      return d;
    } catch (e) {
      return c ? c.d : null;
    }
  }
  function parseRepo(u) {
    const m = String(u || "")
      .trim()
      .replace(/\.git$/i, "")
      .replace(/\/+$/, "")
      .match(/github\.com\/([^\/\s?#]+)\/([^\/\s?#]+)/i);
    return m ? { owner: m[1], repo: m[2] } : null;
  }
  function status(cfg, g) {
    if (cfg.status) return cfg.status;
    if (!g || !g.pushed_at) return "Activo";
    if (g.archived) return "Arquivado";
    const d = (Date.now() - new Date(g.pushed_at)) / DAY;
    return d < 120 ? "Activo" : d < 365 ? "Pausado" : "Arquivado";
  }
  /* Devolve o mesmo formato que o MOCK do design. */
  function toProject(cfg, i, g) {
    const r = parseRepo(cfg.repo) || {
      owner: "",
      repo: String(cfg.repo || "?"),
    };
    g = g || {};
    const url = "https://github.com/" + r.owner + "/" + r.repo;
    const live = cfg.live || g.homepage || "";
    const stack = [g.language]
      .concat(g.topics || [])
      .filter(Boolean)
      .filter((v, k, a) => a.indexOf(v) === k)
      .slice(0, 4);
    const links = [{ label: "Repositório", url }];
    if (/^https?:\/\//i.test(live)) links.push({ label: "Site", url: live });
    return {
      slug:
        norm(r.repo)
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "projecto-" + (i + 1),
      name: cfg.name || g.name || r.repo,
      desc: cfg.desc || g.description || "",
      status: status(cfg, g),
      year:
        cfg.year ||
        (g.created_at ? String(new Date(g.created_at).getFullYear()) : ""),
      stack: stack.length ? stack : cfg.stack || [],
      owner: { name: (window.AB_OWNER || {}).name || r.owner },
      cover: cfg.image,
      logo: cfg.logo,
      links,
      stars: g.stargazers_count || 0,
      forks: g.forks_count || 0,
      pushed: g.pushed_at || "",
      repoPath: r.owner ? r.owner + "/" + r.repo : "",
    };
  }
  window.ABData = {
    async load() {
      const list = window.AB_PROJECTS || [];
      return Promise.all(
        list.map(async (cfg, i) => {
          const r = parseRepo(cfg.repo);
          return toProject(
            cfg,
            i,
            r ? await gh("repos/" + r.owner + "/" + r.repo) : null,
          );
        }),
      );
    },
    languages(p) {
      return p.repoPath
        ? gh("repos/" + p.repoPath + "/languages")
        : Promise.resolve(null);
    },
  };
})();
