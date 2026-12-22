// Vykreslí seznam kol a otevírá detail / info podle adresy (#g4-2, #info).
// Obsah se upravuje v data/kola.js, tady není potřeba nic měnit.

const $ = (sel) => document.querySelector(sel);

// --- Seznam kol na hlavní stránce ---
$('#projects').innerHTML = KOLA.map((k) => `
  <article class="item">
    <a href="#${k.id}" class="img"><img src="${k.cover}" alt="${k.nazev}" loading="lazy"></a>
    <h2><a href="#${k.id}">${k.nazev}</a></h2>
  </article>`).join('');

// --- Detail kola ---
function renderProject(k) {
  const odkazy = k.odkazy.map((o) => `<li><a href="${o.url}">${o.text}</a></li>`).join('');
  const text = k.text.map((t) => `<p>${t}</p>`).join('');
  const beta = k.beta ? `<div class="text-intro beta"><p><a href="${k.beta}">3D (beta)</a></p></div>` : '';
  const galerie = k.galerie.map((g) =>
    `<div class="g-item w${g.w}${g.stred ? ' stred' : ''}"><img src="${g.src}" alt="" loading="lazy"></div>`).join('');

  const modal = $('#project');
  modal.className = `modal modal-project ${k.tema}`;
  modal.querySelector('.project-content').innerHTML = `
    <div class="header-bar"><span class="header-title">${k.nazev}</span></div>
    <div class="text-intro"><ul>${odkazy}</ul></div>
    <div class="text-intro">${text}</div>
    <div class="gallery">${galerie}</div>
    ${beta}`;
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
