// ============================================================
//  KOLA — jediné místo, kde se upravuje obsah webu.
//  Nové kolo = zkopíruj jeden blok { ... } a přepiš hodnoty.
//  Pořadí v seznamu = pořadí na webu (nahoře nejnovější).
// ============================================================

// Odkud se berou fotky. Až budou originály ve složce img/,
// změň na: const IMG = 'img/';
const IMG = 'https://supr.space/wp-content/uploads/';

// Často opakované odkazy
const RADIM  = '<a href="https://supr.space/radim-horacek/" target="_blank" rel="noopener">Radim Horáček</a>';
const ONDRA  = '<a href="https://www.michalondracek.cz/" target="_blank" rel="noopener">Michal Ondráček</a>';
const FILKO  = '<a href="https://vojtechfilko.com/" target="_blank" rel="noopener">Vojtěch Filko</a>';
const ZEMLA  = '<a href="https://www.zem.la/cs" target="_blank" rel="noopener">Petr Žemla</a>';
const TYM    = `framebuilder: Michal Boda<br>design and geometry: ${RADIM}<br>graphics: ${ONDRA}`;

// Odkazy v hlavičce detailu
const L_GAREC = { text: 'Garec', url: './' };
const L_RADIM = { text: 'Radim Horáček', url: 'https://supr.space/radim-horacek/' };
const L_ONDRA = { text: 'Michal Ondráček', url: 'https://www.michalondracek.cz/' };
const L_VANTA = { text: 'Vanta lab', url: 'https://www.vantalab.cz/' };

// tema: 'tmave' (černé pozadí, bílý text) | 'svetle' (bílé pozadí, černý text)
// galerie: w = šířka 12 (celá) | 6 (polovina) | 4 (třetina); stred: true = na střed, užší
// pruh: barvy pruhu nahoře [barva, poměr šířky]
// foto: fotka ve sloupci na hlavní stránce
// vyrez: sbalený sloupec — [výška fotky v % sloupce, X a Y středového složení v % fotky];
//        díky tomu jsou všechna kola ve stejném měřítku a sbalený pruh ukazuje stejné místo
// beta: odkaz na podstránku s 3D modelem, zobrazí se v popisku a v detailu jako „3D (beta)“ (nepovinné)

window.KOLA = [
  {
    id: 'g4-3', nazev: 'G4.3', tema: 'tmave',
    pruh: [['#061735', 35], ['#f22627', 33], ['#06ffd2', 32]],
    foto: 'img/g4-3.webp', vyrez: [175.6, 46.3, 73.5],
    cover: IMG + '2026/11/g43cover-scaled-960x1200-fit.webp',
    odkazy: [L_GAREC, L_RADIM],
    text: ['G 4.3 Gravel 202 MO', TYM, `foto: ${FILKO}`],
    galerie: [
      { src: IMG + '2026/11/garec-028-edit-2-2880x1200-fit.webp', w: 12 },
      { src: IMG + '2026/11/dsc1455-2880x1200-fit.webp', w: 12 },
      { src: IMG + '2026/11/dsc1448-1920x1200-fit.webp', w: 6 },
      { src: IMG + '2026/11/dsc1450-1920x1200-fit.webp', w: 6 },
      { src: IMG + '2026/11/dsc1452-2880x1200-fit.webp', w: 12 },
      { src: IMG + '2026/11/dsc1451-scaled-960x1200-fit.webp', w: 4 },
      { src: IMG + '2026/11/dsc1453-scaled-960x1200-fit.webp', w: 4 },
      { src: IMG + '2026/11/dsc1456-scaled-960x1200-fit.webp', w: 4 },
      { src: IMG + '2026/11/dsc1447-2880x1200-fit.webp', w: 12 },
    ],
  },
  {
    id: 'g4-2', nazev: 'G4.2', tema: 'tmave',
    pruh: [['#e6d7b6', 1]],
    foto: 'img/g4-2.webp', vyrez: [178.2, 46.4, 72.2],
    cover: IMG + '2026/11/g42cover-scaled-960x1200-fit.webp',
    odkazy: [L_GAREC, L_RADIM],
    text: ['G 4.2 Gravel 2026 MD', TYM, `foto: ${FILKO}`],
    beta: 'g4-20/',
    galerie: [
      { src: IMG + '2026/11/garec-050-edit-2880x1200-fit.webp', w: 12 },
    ],
  },
  {
    id: 'g4-1', nazev: 'G4.1', tema: 'tmave',
    pruh: [['#d0fd42', 85], ['#f51418', 15]],
    foto: 'img/g4-1.webp', vyrez: [175.2, 47.8, 72.2],
    cover: IMG + '2026/11/g41cover-scaled-960x1200-fit.webp',
    odkazy: [L_GAREC, L_RADIM],
    text: ['G4.1 Gravel 2026 LN', TYM, `foto: ${FILKO}`],
    galerie: [
      { src: IMG + '2026/11/garec-031-edit-2880x1200-fit.webp', w: 12 },
    ],
  },
  {
    id: 'g3', nazev: 'G3', tema: 'svetle',
    pruh: [['#966bbd', 1]],
    foto: 'img/g3.webp', vyrez: [154.8, 45.0, 70.4],
    cover: IMG + '2025/11/g3_zemla_01-02_studio0517-copy_3200px-pruh-neu-scaled-960x1200-fit.jpg',
    odkazy: [L_GAREC, L_ONDRA, L_RADIM],
    text: ['G3 Gravel 2025 MK', TYM, `foto: ${ZEMLA}`],
    galerie: [
      { src: IMG + '2025/11/g3_zemla_01-02_studio0517-copy_3200px-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/11/g3_zemla_01-02_studio0529-copy_3200px-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/11/g3_zemla_01-02_studio0534-copy_3200px-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/11/g3_zemla_01-02_studio0536-copy-2_3200px-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/11/g3_zemla_01-02_studio0528-copy_3200px-scaled-2880x1200-fit.jpg', w: 12 },
    ],
  },
  {
    id: 'g2', nazev: 'G2', tema: 'svetle',
    pruh: [['#6938df', 1]],
    foto: 'img/g2.webp', vyrez: [164.8, 45.8, 69.1],
    cover: IMG + '2025/11/g2__zemla_01-02_studio0483-pruh-neu-scaled-960x1200-fit.jpg',
    odkazy: [L_GAREC, L_RADIM, L_ONDRA, L_VANTA],
    text: ['G2 Gravel 2025', TYM, `foto: ${ZEMLA}`],
    galerie: [
      { src: IMG + '2025/08/g2__zemla_01-02_studio0483-copy-3-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/08/g2_framezemla__dsf9003-1-scaled-1920x1200-fit.jpg', w: 6 },
      { src: IMG + '2025/08/g2_zemla__dsf9552-scaled-1920x1200-fit.jpg', w: 6 },
      { src: IMG + '2025/08/g2_zemla__dsf9493-scaled-1920x1200-fit.jpg', w: 6 },
      { src: IMG + '2025/08/g2_zemla__dsf9490-scaled-1920x1200-fit.jpg', w: 6 },
      { src: IMG + '2025/08/g2-graf.svg', w: 12 },
      { src: IMG + '2025/08/g2-graf-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/08/g2_framezemla__dsf9098-scaled-1920x1200-fit.jpg', w: 6 },
      { src: IMG + '2025/08/g2_framezemla__dsf9158-scaled-1920x1200-fit.jpg', w: 6 },
      { src: IMG + '2025/08/g2_zemla__dsf9495-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/08/g2_framezemla__dsf9077-1-scaled-2880x1200-fit.jpg', w: 12 },
    ],
  },
  {
    id: 'g1', nazev: 'G1', tema: 'svetle',
    pruh: [['#8a8a8e', 1]],
    foto: 'img/g1.webp', vyrez: [161.8, 44.3, 67.4],
    cover: IMG + '2025/08/g1__zemla_01-02_studio0474-pruh-scaled-960x1200-fit.jpg',
    odkazy: [L_GAREC, L_RADIM, L_ONDRA, L_VANTA],
    text: ['Girona 1 Gravel 2024', TYM],
    galerie: [
      { src: IMG + '2025/08/g1__zemla_01-02_studio0474-copy-3-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/08/g1_zemla__dsf9669-scaled-1920x1200-fit.jpg', w: 6 },
      { src: IMG + '2025/08/g1_zemla__dsf9594-scaled-1920x1200-fit.jpg', w: 6 },
      { src: IMG + '2025/08/g1-graf.svg', w: 12, stred: true },
      { src: IMG + '2025/08/g1-graf-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/08/g1_zemla__dsf9653-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/08/g1_zemla__dsf9665-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/08/g1_zemla__dsf9617-scaled-2880x1200-fit.jpg', w: 12 },
      { src: IMG + '2025/08/g1_zemla__dsf9638-scaled-1920x1200-fit.jpg', w: 12, stred: true },
    ],
  },
];
