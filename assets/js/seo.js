/* SEO dinâmico por projecto. A fonte de dados é ABData.load(). */
(function () {
  const SITE = ((window.AB_SITE || "") + "").replace(/\/?$/, "/");
  const OWNER = window.AB_OWNER || {};
  const abs = (path) => {
    try {
      return new URL(path, SITE || location.href).href;
    } catch (e) {
      return path;
    }
  };
  const isOk = (url) => !!url && !/^\s*(javascript|data|vbscript):/i.test(url);

  function meta(key, value, property) {
    const selector =
      "meta[" + (property ? "property" : "name") + '="' + key + '"]';
    let element = document.head.querySelector(selector);
    if (!element) {
      element = document.createElement("meta");
      element.setAttribute(property ? "property" : "name", key);
      document.head.appendChild(element);
    }
    element.setAttribute("content", value);
  }
  function link(rel, href) {
    let element = document.head.querySelector('link[rel="' + rel + '"]');
    if (!element) {
      element = document.createElement("link");
      element.rel = rel;
      document.head.appendChild(element);
    }
    element.href = href;
  }
  function jsonld(id, object) {
    let element = document.getElementById(id);
    if (!element) {
      element = document.createElement("script");
      element.type = "application/ld+json";
      element.id = id;
      document.head.appendChild(element);
    }
    element.textContent = JSON.stringify(object);
  }
  function set(data) {
    document.title = data.title;
    meta("description", data.desc);
    link("canonical", data.url);
    meta("og:title", data.title, true);
    meta("og:description", data.desc, true);
    meta("og:url", data.url, true);
    meta("og:image", data.image, true);
    meta("twitter:title", data.title);
    meta("twitter:description", data.desc);
    meta("twitter:image", data.image);
    meta("robots", "index, follow, max-image-preview:large");
  }
  const projectUrl = (project) =>
    abs("projecto.html?slug=" + encodeURIComponent(project.slug));

  window.ABSeo = {
    abs,
    home(list) {
      const nav = document.createElement("nav");
      nav.className = "sr";
      nav.setAttribute("aria-label", "Todos os projectos");
      const ul = document.createElement("ul");
      list.forEach((project) => {
        const item = document.createElement("li");
        const anchor = document.createElement("a");
        anchor.href = "projecto.html?slug=" + encodeURIComponent(project.slug);
        anchor.textContent =
          project.name + (project.desc ? ": " + project.desc : "");
        item.appendChild(anchor);
        ul.appendChild(item);
      });
      nav.appendChild(ul);
      const heading = document.querySelector("h1.sr");
      if (heading) heading.after(nav);
      else document.body.prepend(nav);
      jsonld("ld-list", {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Projectos de " + (OWNER.name || ""),
        itemListElement: list.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: project.name,
          url: projectUrl(project),
        })),
      });
    },
    project(project) {
      const desc =
        project.desc ||
        "Projecto " +
          project.name +
          " de " +
          (OWNER.name || project.owner.name) +
          (project.stack && project.stack.length
            ? ", feito com " + project.stack.join(", ") + "."
            : ".");
      const image = isOk(project.cover)
        ? abs(project.cover)
        : abs("assets/img/og.jpg");
      const url = projectUrl(project);
      set({
        title: project.name + " · " + (OWNER.name || "ab") + " | ab",
        desc: desc.slice(0, 160),
        url,
        image,
      });
      const repository = (project.links || []).find((item) =>
        /github\.com/i.test(item.url),
      );
      jsonld("ld-project", {
        "@context": "https://schema.org",
        "@graph": [
          Object.assign(
            {
              "@type": "SoftwareSourceCode",
              name: project.name,
              description: desc,
              url,
              image,
              author: {
                "@type": "Person",
                name: OWNER.name || project.owner.name,
                url: OWNER.github
                  ? "https://github.com/" + OWNER.github
                  : undefined,
              },
            },
            repository ? { codeRepository: repository.url } : {},
            project.stack && project.stack[0]
              ? { programmingLanguage: project.stack[0] }
              : {},
            project.pushed ? { dateModified: project.pushed } : {},
            project.createdAt
              ? { dateCreated: project.createdAt }
              : project.year
                ? { dateCreated: project.year }
                : {},
          ),
        ],
      });
    },
    noindex() {
      meta("robots", "noindex, follow");
    },
  };
})();
