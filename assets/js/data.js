/* Carrega os projectos de projects.js e completa-os com dados públicos do GitHub.
   Sem tokens: compatível com GitHub Pages. */
(function () {
  const TTL = 6 * 60 * 60 * 1000;
  const NEGATIVE_TTL = 15 * 60 * 1000;
  const DAY = 24 * 60 * 60 * 1000;
  const ACTIVE_DAYS = 120;
  const memory = new Map();
  const pending = new Map();
  let rateLimitUntil = 0;

  const norm = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const store = {
    get(key) {
      try {
        const value = JSON.parse(localStorage.getItem("ab:" + key));
        return value && Number.isFinite(value.t) && Object.hasOwn(value, "d")
          ? value
          : null;
      } catch (e) {
        return null;
      }
    },
    set(key, data) {
      const value = { t: Date.now(), d: data };
      memory.set(key, value);
      try {
        localStorage.setItem("ab:" + key, JSON.stringify(value));
      } catch (e) {
        /* Cache em memória continua disponível se o armazenamento estiver bloqueado. */
      }
    },
  };

  function cached(key) {
    return memory.get(key) || store.get(key);
  }

  async function gh(path) {
    const key = path.replace(/^\/+/, "");
    const cache = cached(key);
    if (
      cache &&
      Date.now() - cache.t < (cache.d === null ? NEGATIVE_TTL : TTL)
    ) {
      return cache.d;
    }
    if (pending.has(key)) return pending.get(key);
    if (Date.now() < rateLimitUntil) return cache ? cache.d : null;

    const request = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      try {
        const response = await fetch("https://api.github.com/" + key, {
          headers: { Accept: "application/vnd.github+json" },
          signal: controller.signal,
        });
        if (response.status === 403 || response.status === 429) {
          const retryAfter = Number(response.headers.get("Retry-After"));
          const reset =
            Number(response.headers.get("X-RateLimit-Reset")) * 1000;
          rateLimitUntil = Math.max(
            Date.now() + (retryAfter > 0 ? retryAfter * 1000 : 60 * 1000),
            Number.isFinite(reset) && reset > Date.now() ? reset : 0,
          );
          return cache ? cache.d : null;
        }
        if (response.status === 404) {
          store.set(key, null);
          return null;
        }
        if (!response.ok) return cache ? cache.d : null;
        const data = await response.json();
        store.set(key, data);
        return data;
      } catch (e) {
        return cache ? cache.d : null;
      } finally {
        clearTimeout(timeout);
        pending.delete(key);
      }
    })();
    pending.set(key, request);
    return request;
  }

  function parseRepo(value) {
    try {
      const url = new URL(String(value || "").trim());
      if (!/^(www\.)?github\.com$/i.test(url.hostname)) return null;
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length < 2) return null;
      const repo = parts[1].replace(/\.git$/i, "");
      if (!parts[0] || !repo) return null;
      return { owner: parts[0], repo };
    } catch (e) {
      return null;
    }
  }

  function status(cfg, github) {
    if (Object.prototype.hasOwnProperty.call(cfg, "status") && cfg.status)
      return cfg.status;
    if (!github) return "Indisponível";
    if (github.archived) return "Arquivado";
    const pushedAt = Date.parse(github.pushed_at || "");
    if (!Number.isFinite(pushedAt)) return "Indisponível";
    return Date.now() - pushedAt < ACTIVE_DAYS * DAY ? "Activo" : "Pausado";
  }

  function usableUrl(value) {
    return /^https?:\/\//i.test(String(value || ""));
  }

  function toProject(cfg, i, github) {
    cfg = cfg || {};
    const parsed = parseRepo(cfg.repo) || {
      owner: "",
      repo: String(cfg.repo || "?"),
    };
    const actualOwner =
      github && github.owner ? github.owner.login : parsed.owner;
    const actualRepo = github && github.name ? github.name : parsed.repo;
    const repoPath =
      (github && github.full_name) ||
      (actualOwner ? actualOwner + "/" + actualRepo : "");
    const repoUrl =
      (github && github.html_url) ||
      (actualOwner
        ? "https://github.com/" + actualOwner + "/" + actualRepo
        : "");
    const topics = Array.isArray(github && github.topics) ? github.topics : [];
    const automaticStack = [github && github.language, ...topics].filter(
      (value, index, all) => value && all.indexOf(value) === index,
    );
    const stack = Array.isArray(cfg.stack) ? cfg.stack.slice() : automaticStack;
    const live = cfg.live || (github && github.homepage) || "";
    const links = repoUrl ? [{ label: "Repositório", url: repoUrl }] : [];
    if (usableUrl(live)) links.push({ label: "Site", url: live });
    const repoSlug = norm(actualRepo)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    return {
      slug: repoSlug || "projecto-" + (i + 1),
      name:
        Object.prototype.hasOwnProperty.call(cfg, "name") && cfg.name
          ? cfg.name
          : (github && github.name) || actualRepo,
      desc: Object.prototype.hasOwnProperty.call(cfg, "desc")
        ? String(cfg.desc || "")
        : (github && github.description) || "",
      status: status(cfg, github),
      year:
        Object.prototype.hasOwnProperty.call(cfg, "year") && cfg.year
          ? cfg.year
          : github && github.created_at
            ? String(new Date(github.created_at).getFullYear())
            : "",
      createdAt: (github && github.created_at) || "",
      stack,
      topics,
      owner: { name: (window.AB_OWNER || {}).name || actualOwner },
      cover: String(cfg.image || ""),
      logo: cfg.logo || "",
      links,
      stars: Number((github && github.stargazers_count) || 0),
      forks: Number((github && github.forks_count) || 0),
      pushed: (github && github.pushed_at) || "",
      repoPath,
    };
  }

  window.ABData = {
    async load() {
      const list = Array.isArray(window.AB_PROJECTS) ? window.AB_PROJECTS : [];
      return Promise.all(
        list.map(async (config, index) => {
          const repo = parseRepo(config && config.repo);
          const github = repo
            ? await gh(
                "repos/" +
                  encodeURIComponent(repo.owner) +
                  "/" +
                  encodeURIComponent(repo.repo),
              )
            : null;
          return toProject(config, index, github);
        }),
      );
    },
    languages(project) {
      return project && project.repoPath
        ? gh(
            "repos/" +
              project.repoPath.split("/").map(encodeURIComponent).join("/") +
              "/languages",
          )
        : Promise.resolve(null);
    },
  };
})();
