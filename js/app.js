// Vykreslí stěnu kol a otevírá detail / info podle adresy (#g4-2, #info).
// Obsah se upravuje v data/kola.js, tady není potřeba nic měnit.

const $ = (sel) => document.querySelector(sel);

// --- Stěna kol na hlavní stránce ---
// Jeden sloupec je vždy otevřený (barevná fotka + popisek), ostatní jsou sbalené pruhy.
let otevrene = 0; // index otevřeného kola po načtení (0 = první v data/kola.js)

function pruh(k) {
  return k.pruh.map(([barva, w]) => `<span style="flex:${w};background:${barva}"></span>`).join('');
}

function popisek(k) {
  const tym = k.text.slice(1).join(', ').replace(/<br>/g, ', ');
  const beta = k.beta ? ` · <a href="${k.beta}">3D (beta)</a>` : '';
  return `${k.text[0]} — ${tym} · <a href="#${k.id}">detail</a>${beta}`;
}

function renderWall() {
  $('#wall').innerHTML = KOLA.map((k, i) => {
    const open = i === otevrene;
    const [h, x, y] = k.vyrez;
    const vyrez = open ? '' : `style="--h:${h};transform:translate(-${x}%,-${y}%)"`;
    return `
    <article class="col${open ? ' open' : ''}" data-i="${i}">
      <a class="col-img" href="#${k.id}" aria-label="${open ? 'Detail' : 'Otevřít'} ${k.nazev}">
        <img src="${k.foto}" alt="${k.nazev}" ${vyrez}>
        <span class="pruh">${pruh(k)}</span>
      </a>
      <div class="cap">
        <h2>${k.nazev}</h2>
        ${open ? `<p>${popisek(k)}</p>` : ''}
      </div>
    </article>`;
  }).join('');
}

// Klik na sbalený sloupec ho otevře; klik na otevřenou fotku vede na detail (#id)
$('#wall').addEventListener('click', (e) => {
  const col = e.target.closest('.col');
  if (!col || !e.target.closest('.col-img')) return;
  const i = +col.dataset.i;
  if (i !== otevrene) { e.preventDefault(); otevrene = i; renderWall(); }
});
renderWall();

// --- Detail kola ---
function renderProject(k) {
  const odkazy = k.odkazy.map((o) => `<li><a href="${o.url}">${o.text}</a></li>`).join('');
  const text = k.text.map((t) => `<p>${t}</p>`).join('');
  const beta = k.beta ? `<p><a href="${k.beta}">3D (beta)</a></p>` : '';
  const galerie = k.galerie.map((g) =>
    `<div class="g-item w${g.w}${g.stred ? ' stred' : ''}"><img src="${g.src}" alt="" loading="lazy"></div>`).join('');

  const modal = $('#project');
  modal.className = `modal modal-project ${k.tema}`;
  modal.querySelector('.project-content').innerHTML = `
    <div class="header-bar"><span class="header-title">${k.nazev}</span></div>
    <div class="text-intro"><ul>${odkazy}</ul></div>
    <div class="text-intro">${text}${beta}</div>
    <div class="gallery">${galerie}</div>`;
  return modal;
}

// --- Otevírání a zavírání podle adresy ---
function route() {
  const id = location.hash.slice(1);
  $('#info').hidden = true;
  $('#project').hidden = true;
  let open = null;

  if (id === 'info') open = $('#info');
  else {
    const kolo = KOLA.find((k) => k.id === id);
    if (kolo) open = renderProject(kolo);
  }

  if (open) { open.hidden = false; open.scrollTop = 0; }
  document.body.classList.toggle('modal-opened', !!open);
}

// Zavření přes křížek nebo Esc vrátí čistou adresu bez #
function closeModal() { history.pushState('', '', location.pathname); route(); }
document.querySelectorAll('.modal-close').forEach((el) =>
  el.addEventListener('click', (e) => { e.preventDefault(); closeModal(); }));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && location.hash) closeModal(); });

window.addEventListener('hashchange', route);
route();
