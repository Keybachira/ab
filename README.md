<div align="center">

<img src="assets/img/og.jpg" alt="ab · projectos de Keybachira" width="100%">

# ab · armazém de projectos

**Todos os meus projectos num só sítio, lidos directamente do GitHub.**
Adiciona um projecto com duas linhas. O resto aparece sozinho.

[![Site](https://img.shields.io/badge/ver_o_site-keybachira.github.io%2Fab.-D4FF3F?style=for-the-badge&labelColor=1E1E1E)](https://keybachira.github.io/ab./)

![GitHub Pages](https://img.shields.io/badge/hospedado_em-GitHub_Pages-1E1E1E?style=flat-square&logo=github)
![Sem build](https://img.shields.io/badge/build-nenhum-1E1E1E?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-puro-1E1E1E?style=flat-square&logo=javascript&logoColor=D4FF3F)
![Licença](https://img.shields.io/badge/licença-MIT-1E1E1E?style=flat-square)

</div>

---

## ✦ O que é

Um site estático, sem frameworks e sem passo de build, que mostra os meus projectos numa **roleta** (scroll, setas ou arrastar no telemóvel) e, para cada um, uma página de detalhe com linguagens, estado, estrelas e ligações.

- 🧲 **Um só ficheiro para editar:** `projects.js`. Por projecto, o URL do repositório e o caminho da imagem.
- 🔌 **Dados automáticos:** nome, descrição, linguagens, tópicos, estrelas, forks, site, ano e último commit vêm da API do GitHub.
- 🟢 **Estado calculado:** *Activo* (commit há menos de 120 dias), *Pausado* (até um ano) ou *Arquivado*.
- 🌗 **Tema escuro e claro**, grão, relógio de Luanda e atalho `Ctrl/⌘ + K` para procurar.
- 🔎 **SEO a sério:** meta tags, Open Graph, JSON-LD, sitemap e canonical (ver [SEO](#-seo)).
- ⚡ **Leve:** nenhuma dependência. A resposta do GitHub fica 6 horas em cache no browser.

## ✦ Adicionar um projecto

Abre `projects.js` e acrescenta uma linha:

```js
window.AB_PROJECTS = [
  { repo: 'https://github.com/Keybachira/ab.',         image: 'assets/img/projects/ab.jpg' },
  { repo: 'https://github.com/Keybachira/bachira-hub', image: 'assets/img/projects/bachira-hub.jpg' },
];
```

1. Põe a capa em `assets/img/projects/` (recomendado **1280×800**, proporção 16:10).
2. Faz *commit*. O GitHub Actions actualiza o `sitemap.xml` sozinho.

Sem imagem, ou se o ficheiro não existir, o site gera uma capa com o monograma do projecto.

<details>
<summary><b>Campos opcionais</b> (só se quiseres mudar o que o GitHub devolve)</summary>

| Campo    | Para quê                                                   |
| -------- | ---------------------------------------------------------- |
| `name`   | Nome a mostrar em vez do nome do repositório               |
| `desc`   | Descrição escrita à mão                                    |
| `status` | `'Activo'`, `'Pausado'` ou `'Arquivado'`, a forçar         |
| `year`   | Ano a mostrar                                              |
| `live`   | URL do site em produção (por omissão, o *homepage* do repo)|
| `logo`   | Imagem do azulejo da direita (por omissão, o monograma)    |
| `stack`  | Lista de tecnologias, se o GitHub não tiver linguagem      |

```js
{ repo: 'https://github.com/Keybachira/outro', image: 'assets/img/projects/outro.jpg',
  name: 'Outro projecto', desc: 'Descrição à mão', status: 'Pausado', live: 'https://exemplo.com' }
```

</details>

> [!NOTE]
> Só funciona com **repositórios públicos**. Um repositório privado aparece apenas com o nome tirado do URL.

## ✦ Estrutura

```
ab/
├── index.html            Roleta de projectos (página inicial)
├── projecto.html         Detalhe de um projecto (?slug=nome-do-repo)
├── 404.html              Página de erro
├── projects.js           ← O ÚNICO FICHEIRO A EDITAR
├── manifest.webmanifest  Instalável como app
├── sitemap.xml           Gerado por scripts/sitemap.mjs
├── robots.txt            Gerado por scripts/sitemap.mjs
├── favicon.svg · favicon.ico
├── assets/
│   ├── css/
│   │   ├── main.css      Design system, roleta, HUD, paleta ⌘K
│   │   └── project.css   Página de detalhe
│   ├── js/
│   │   ├── data.js       Lê projects.js e completa com a API do GitHub
│   │   ├── seo.js        Meta tags e JSON-LD por página e por projecto
│   │   ├── home.js       Roleta, teclado, toque, paleta, presença
│   │   └── project.js    Página de detalhe
│   └── img/
│       ├── og.jpg        Imagem de partilha (1200×630)
│       ├── icon-*.png    Ícones da app
│       └── projects/     Capas dos projectos
├── scripts/sitemap.mjs   Gera sitemap e robots
├── docs/                 Plano e design system
└── .github/workflows/    Actualiza o sitemap quando projects.js muda
```

## ✦ Publicar no GitHub Pages

1. Envia o conteúdo para o repositório (ramo `main`).
2. Em **Settings → Pages**, escolhe *Deploy from a branch*, ramo `main`, pasta `/ (root)`.
3. Em **Settings → Actions → General → Workflow permissions**, activa *Read and write permissions* (para o sitemap se actualizar sozinho).
4. O site fica em `https://keybachira.github.io/ab./`.

Se o endereço for outro (domínio próprio, outro nome de repositório), muda `AB_SITE` em `projects.js` e corre:

```bash
node scripts/sitemap.mjs
```

O script actualiza o `canonical`, o Open Graph, o `sitemap.xml` e o `robots.txt` de uma vez.

## ✦ Correr localmente

Não há nada para instalar. Serve a pasta com qualquer servidor estático:

```bash
python -m http.server 8000
# ou
npx serve .
```

Abre <http://localhost:8000>. (Abrir o `index.html` com duplo clique não chega: o browser bloqueia alguns pedidos em `file://`.)

## ✦ SEO

| O quê | Onde |
| --- | --- |
| `title`, `description`, `canonical`, `robots`, `lang="pt-AO"` | `index.html`, `projecto.html` |
| Open Graph e Twitter Card (imagem 1200×630) | `index.html`, e por projecto via `seo.js` |
| Dados estruturados JSON-LD (`WebSite`, `Person`, `CollectionPage`, `ItemList`, `SoftwareSourceCode`, `BreadcrumbList`) | `index.html`, `seo.js` |
| Um `h1` por página e lista acessível de todos os projectos | `index.html`, `seo.js` |
| `sitemap.xml` com a home e cada projecto | `scripts/sitemap.mjs` |
| `404.html` com `noindex`; slug inexistente também fica `noindex` | `404.html`, `seo.js` |
| Favicon SVG e ICO, ícone Apple, manifesto | raiz e `assets/img/` |

**Depois de publicar**

1. Abre o [Google Search Console](https://search.google.com/search-console) e adiciona a propriedade **Prefixo do URL** `https://keybachira.github.io/ab./`.
2. Em *Sitemaps*, envia `sitemap.xml`.
3. Em *Inspecção de URL*, pede a indexação da página inicial.

> [!IMPORTANT]
> **Limites a conhecer.** O conteúdo é desenhado por JavaScript. O Google executa-o, mas as pré-visualizações do WhatsApp, LinkedIn e Facebook **não**: ao partilhar a página de um projecto aparece a imagem e o texto genéricos do site, não os desse projecto. Além disso, o `robots.txt` só é lido na raiz do domínio (`keybachira.github.io/robots.txt`); num site de projecto serve de referência, e o sitemap deve ser enviado pelo Search Console. Para ter uma página estática por projecto, com pré-visualização própria, é preciso gerá-las em *build* (por exemplo com um passo extra no Actions).

## ✦ Personalizar o design

As cores, a tipografia e as formas estão como variáveis CSS no topo de `assets/css/main.css`:

```css
:root       { --bg: #1E1E1E; --accent: #D4FF3F; /* … */ }
[data-theme="light"] { --bg: #F1EFE9; --accent: #44580A; /* … */ }
```

O guia completo (cores, tipos, movimento, componentes) está em [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md).

## ✦ Limites do GitHub

A API pública do GitHub permite **60 pedidos por hora por IP**. Cada projecto gasta 1 pedido (2 ao abrir o detalhe) e a resposta fica 6 horas em cache no browser, por isso uma lista normal nunca chega lá. Se falhar, o site usa a última resposta guardada.

## ✦ Roteiro

- [ ] Páginas estáticas por projecto (pré-visualizações próprias ao partilhar)
- [ ] Menu: Ideias, Notas, Ficheiros e Cofre (hoje desactivados, marcados *Em breve*)
- [ ] Versão com backend (Django + Neon) para notas e segredos encriptados, ver [`docs/PLANO.md`](docs/PLANO.md)

## ✦ Licença

[MIT](LICENSE) © 2026 Keybachira / Aquiles_bachira
