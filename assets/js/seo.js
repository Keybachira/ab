/* SEO dinâmico: título, descrição, canonical, Open Graph e dados estruturados
   (JSON-LD) por página e por projecto. Não precisas de editar este ficheiro. */
(function () {
  const SITE = ((window.AB_SITE || "") + "").replace(/\/?$/, "/");
  const OWNER = window.AB_OWNER || {};
  const abs = (p) => {
    try {
      return new URL(p, SITE || location.href).href;
    } catch (e) {
      return p;
    }
  };
  const isOk = (u) => !!u && !/^\s*(javascript|data|vbscript):/i.test(u);

  function meta(key, val, prop) {
    const sel = "meta[" + (prop ? "property" : "name") + '="' + key + '"]';
    let el = document.head.querySelector(sel);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(prop ? "property" : "name", key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", val);
  }
  function link(rel, href) {
    let el = document.head.querySelector('link[rel="' + rel + '"]');
    if (!el) {
      el = document.createElement("link");
      el.rel = rel;
      document.head.appendChild(el);
    }
    el.href = href;
  }
  function jsonld(id, obj) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("script");
      el.type = "application/ld+json";
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(obj);
  }
  function set(o) {
    document.title = o.title;
    meta("description", o.desc);
    link("canonical", o.url);
    meta("og:title", o.title, 1);
    meta("og:description", o.desc, 1);
    meta("og:url", o.url, 1);
    meta("og:image", o.image, 1);
    meta("twitter:title", o.title);
    meta("twitter:description", o.desc);
    meta("twitter:image", o.image);
    meta("robots", "index, follow, max-image-preview:large");
  }
  const projUrl = (p) =>
    abs("projecto.html?slug=" + encodeURIComponent(p.slug));

  window.ABSeo = {
    abs,
    /* Home: lista acessível de todos os projectos (lida por leitores de ecrã e motores de busca) + ItemList. */
    home(list) {
      const nav = document.createElement("nav");
      nav.className = "sr";
      nav.setAttribute("aria-label", "Todos os projectos");
      const ul = document.createElement("ul");
      list.forEach((p) => {
        const li = document.createElement("li"),
          a = document.createElement("a");
        a.href = "projecto.html?slug=" + encodeURIComponent(p.slug);
        a.textContent = p.name + (p.desc ? ": " + p.desc : "");
        li.appendChild(a);
        ul.appendChild(li);
      });
      nav.appendChild(ul);
      const h1 = document.querySelector("h1.sr");
      if (h1) h1.after(nav);
      else document.body.prepend(nav);
      jsonld("ld-list", {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Projectos de " + (OWNER.name || ""),
        itemListElement: list.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name,
          url: projUrl(p),
        })),
      });
    },
    /* Detalhe de um projecto. */
    project(p) {
      const desc =
        p.desc ||
        "Projecto " +
          p.name +
          " de " +
          (OWNER.name || p.owner.name) +
          (p.stack && p.stack.length
            ? ", feito com " + p.stack.join(", ")
            : "") +
          ".";
      const image = isOk(p.cover) ? abs(p.cover) : abs("assets/img/og.jpg");
      const url = projUrl(p);
      set({
        title: p.name + " · " + (OWNER.name || "ab") + " | ab",
        desc: desc.slice(0, 160),
        url,
        image,
      });
      const repo = (p.links || []).find((l) => /github\.com/i.test(l.url));
      jsonld("ld-project", {
        "@context": "https://schema.org",
        "@graph": [
          Object.assign(
            {
              "@type": "SoftwareSourceCode",
              name: p.name,
              description: desc,
              url,
              image,
              author: {
                "@type": "Person",
                name: OWNER.name || p.owner.name,
                url: OWNER.github
                  ? "https://github.com/" + OWNER.github
                  : undefined,
              },
            },
            repo ? { codeRepository: repo.url } : {},
            p.stack && p.stack[0] ? { programmingLanguage: p.stack[0] } : {},
            p.pushed ? { dateModified: p.pushed } : {},
            p.year ? { dateCreated: p.year } : {},
          ),
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Projectos",
                item: abs(""),
              },
              { "@type": "ListItem", position: 2, name: p.name, item: url },
            ],
          },
        ],
      });
    },
    /* Slug inexistente: não indexar. */
    noindex() {
      meta("robots", "noindex, follow");
    },
  };
})();
