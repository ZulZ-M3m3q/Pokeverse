import TCGdex from '@tcgdex/sdk';
// Indonesian-language card database only
const api = new TCGdex('id');
let all = null, q = '', shown = 60;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st = document.createElement('style');
st.textContent = '.cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}.cc{text-align:center;font-size:12px;cursor:pointer}.cc img,.cc .ph{width:100%;aspect-ratio:63/88;border-radius:6px;background:var(--bg);object-fit:cover;display:block}.cc .ph{display:flex;align-items:center;justify-content:center;color:var(--mu)}';
document.head.append(st);

function list() {
  const el = document.getElementById('cl'); if (!el || !all) return;
  const k = q.trim().toLowerCase();
  const rows = all.filter(c => !k || (c.name + ' ' + c.id).toLowerCase().includes(k));
  el.className = '';
  el.innerHTML = `<p class="mu">${rows.length} of ${all.length} Indonesian cards</p><div class="cg">` +
    rows.slice(0, shown).map(c => `<div class="cc" data-id="${esc(c.id)}">${c.image ? `<img loading="lazy" src="${esc(c.image)}/low.webp" alt="${esc(c.name)}">` : '<div class="ph">No image</div>'}<div>${esc(c.name)}</div><div class="mu">${esc(c.id)}</div></div>`).join('') +
    '</div>' + (rows.length > shown ? '<div class="row" style="margin-top:10px"><button id="more">Show more</button></div>' : '');
  el.querySelectorAll('.cc').forEach(n => n.onclick = () => detail(n.dataset.id));
  const m = document.getElementById('more'); if (m) m.onclick = () => { shown += 60; list(); };
}

async function detail(id) {
  const d = document.getElementById('cd'); d.innerHTML = '<p class="mu">Loading…</p>'; d.scrollIntoView({behavior:'smooth'});
  try {
    const c = await api.card.get(id);
    d.innerHTML = `<div class="card"><h3>${esc(c.name)} <span class="mu">${esc(c.id)}</span></h3>
      <div class="row">${c.image ? `<img src="${esc(c.image)}/low.webp" alt="" style="width:140px;border-radius:8px">` : ''}
      <div>${[['Set', c.set?.name], ['Category', c.category], ['Rarity', c.rarity], ['HP', c.hp], ['Type', (c.types || []).join(', ')], ['Illustrator', c.illustrator]]
        .filter(x => x[1]).map(x => `<div><span class="mu">${x[0]}:</span> ${esc(x[1])}</div>`).join('')}</div></div></div>`;
  } catch (e) { d.innerHTML = '<p class="mu">Could not load card details.</p>'; }
}

window.initCards = async () => {
  const el = document.getElementById('cards'); if (!el) return;
  el.innerHTML = `<div class="card"><h2>Pokémon TCG cards (Indonesia)</h2>
    <input id="cq" placeholder="Search name or card ID…" value="${esc(q)}" style="width:100%;box-sizing:border-box;margin-bottom:8px">
    <div id="cd"></div><div id="cl" class="mu">Loading cards…</div></div>`;
  document.getElementById('cq').oninput = e => { q = e.target.value; shown = 60; list(); };
  if (!all) {
    try { all = (await api.card.list()) || []; }
    catch (e) { const l = document.getElementById('cl'); if (l) l.textContent = 'Could not reach TCGdex. Check your connection.'; return; }
  }
  list();
};
if (location.hash === '#cards') window.initCards();
