# garectechnology.cz

Statický web Garec (klon supr.space/garec) na GitHub Pages. Je to zkušební verze, a proto má nastavený `noindex`.

## Struktura

```
index.html        hlavní stránka (logo, stěna kol s pruhy, patička, okno info)
css/style.css     všechny styly; barvy a písmo najdeš nahoře v :root
js/app.js         vykresluje stěnu kol a otevírá detaily (#g4-2, #info)
data/kola.js      obsah: kola, texty, fotky  ← tady se upravuje nejčastěji
g4-20/            podstránka G4.20 s 3D modelem (beta)
img/              fotky kol na hlavní stránce (g4-3.webp …)
CNAME             doména pro GitHub Pages
robots.txt        zatím zakazuje indexaci
```

## Časté úpravy

- **Nové kolo:** v `data/kola.js` zkopíruj jeden blok `{ ... }` a přepiš hodnoty, včetně `pruh` (barvy), `foto` (fotka do `img/`) a `vyrez` (výřez ve sbaleném sloupci). Na webu se kola zobrazují ve stejném pořadí jako v souboru.
- **Fotky:** zatím se načítají ze supr.space. Originály nahraj do `img/` se stejnými cestami a v `data/kola.js` změň `IMG` na `'img/'`.
- **3D model:** soubor `model.glb` dej do `g4-20/`. Pokud má kolo mít 3D model i v detailu, přidej do jeho bloku řádek `beta: 'g4-20/'`.
- **Další 3D kolo:** zkopíruj složku `g4-20/` pod novým názvem (např. `g4-3/`) a vlož do ní jiný `model.glb`.

## Před ostrým spuštěním

1. Smazat `<meta name="robots" ...>` v HTML souborech a obsah `robots.txt`.
2. Font Neue Haas Grotesk: autor přidá doménu do svého Adobe Fonts kitu, pak stačí v `index.html` odkomentovat řádek s Typekitem.
3. Logo a fotky přesunout do `img/`.

## Lokální náhled

Otevři `index.html` v prohlížeči. 3D model se z disku nenačte, ten funguje až online.
