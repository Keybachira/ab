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
window.AB_SITE = 'https://keybachira.github.io/ab./';

window.AB_OWNER = { name: 'Keybachira', github: 'Keybachira' };

window.AB_PROJECTS = [
  { repo: 'https://github.com/Keybachira/ab.', image: 'assets/img/projects/ab.jpg' },
  // { repo: 'https://github.com/Keybachira/bachira-hub', image: 'assets/img/projects/bachira-hub.jpg' },
  // { repo: 'https://github.com/Keybachira/outro',       image: 'assets/img/projects/outro.jpg', desc: 'Descrição à mão' },
];
