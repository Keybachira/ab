/* =========================================================
   ÚNICO FICHEIRO A EDITAR PARA ADICIONAR PROJECTOS
   ---------------------------------------------------------
   Por projecto basta:  repo  (URL do GitHub)  +  image  (capa).
   O resto vem do GitHub sozinho: nome, descrição, linguagens,
   tópicos, estrelas, forks, site, datas e estado (Activo,
   Pausado ou Arquivado, conforme o último commit).

   Campos opcionais, só se quiseres mudar o que o GitHub devolve:
     name, desc, status, year, live (site), logo, stack

   Depois de adicionar, corre `node scripts/sitemap.mjs`
   (ou deixa o GitHub Actions fazê-lo) para o Google descobrir
   a página nova.
   ========================================================= */

/* Endereço público do site, com "/" no fim. Se mudar (domínio próprio,
   outro nome de repositório), altera aqui e corre `node scripts/sitemap.mjs`. */
window.AB_SITE = "https://keybachira.github.io/ab./";

window.AB_OWNER = { name: "Keybachira", github: "Keybachira" };

window.AB_PROJECTS = [
  // ─── Produtos e aplicações ─────────────────────────
  {
    repo: "https://github.com/Keybachira/meu-kumbo",
    image: "assets/img/projects/meu-kumbo.jpg",
  },
  {
    repo: "https://github.com/Keybachira/AG-Studios",
    image: "assets/img/projects/ag-studios.jpg",
  },
  {
    repo: "https://github.com/Keybachira/Atende-Core",
    image: "assets/img/projects/atende-core.jpg",
  },
  {
    repo: "https://github.com/Keybachira/Deepsearch-comunicados",
    image: "assets/img/projects/deepsearch.jpg",
  },
  {
    repo: "https://github.com/Keybachira/ElementChat",
    image: "assets/img/projects/elementchat.jpg",
  },
  {
    repo: "https://github.com/Keybachira/VYRA-STUDIO",
    image: "assets/img/projects/vyra-studio.jpg",
  },

  // ─── Engenharia e ferramentas ───────────────────────
  {
    repo: "https://github.com/Keybachira/depsandbox",
    image: "assets/img/projects/depsandbox.jpg",
  },
  {
    repo: "https://github.com/Keybachira/Darb-Shell",
    image: "assets/img/projects/darb-shell.jpg",
  },
  {
    repo: "https://github.com/Keybachira/registro-endpoints",
    image: "assets/img/projects/registro-endpoints.jpg",
  },
  {
    repo: "https://github.com/Keybachira/ab-hub",
    image: "assets/img/projects/ab-hub.jpg",
  },
  {
    repo: "https://github.com/Keybachira/repo-radar",
    image: "assets/img/projects/repo-radar.jpg",
  },
  {
    repo: "https://github.com/Keybachira/ab-dev-cleaner",
    image: "assets/img/projects/ab-dev-cleaner.jpg",
  },
  {
    repo: "https://github.com/Keybachira/ab-commiter",
    image: "assets/img/projects/ab-commiter.jpg",
  },

  // ─── Experiências criativas e 3D ────────────────────
  {
    repo: "https://github.com/Keybachira/Guardions-Game-",
    image: "assets/img/projects/guardions-game.jpg",
  },
  {
    repo: "https://github.com/Keybachira/PSP-GO-3D",
    image: "assets/img/projects/psp-go-3d.jpg",
  },
  {
    repo: "https://github.com/Keybachira/Nebulosa",
    image: "assets/img/projects/nebulosa.jpg",
  },

  // ─── Projectos públicos e utilitários ───────────────
  {
    repo: "https://github.com/Keybachira/leis-digitais-angola",
    image: "assets/img/projects/leis-digitais.jpg",
  },
  {
    repo: "https://github.com/Keybachira/Packard",
    image: "assets/img/projects/packard.jpg",
  },
  {
    repo: "https://github.com/Keybachira/Ramen-Shop",
    image: "assets/img/projects/ramen-shop.jpg",
  },
  {
    repo: "https://github.com/Keybachira/-Cardapio-Digital-Inteligente",
    image: "assets/img/projects/cardapio-digital.jpg",
  },
  {
    repo: "https://github.com/Keybachira/qr-serve",
    image: "assets/img/projects/qr-serve.jpg",
  },
  {
    repo: "https://github.com/Keybachira/ab-tts",
    image: "assets/img/projects/ab-tts.jpg",
  },
];
