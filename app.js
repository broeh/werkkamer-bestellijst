'use strict';
const data = window.SHOPPING;
const storageKey = 'werkkamer-fase1-v1';
let checked;
try { checked = JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch { checked = {}; }
const euro = n => n.toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function aisle(item) {
  if (item.store === 'IKEA') return 103;
  if (item.store === 'Elders') return 102;
  const match = item.location.match(/gang (\d+)/);
  return match ? Number(match[1]) : 101;
}
const headings = { 101: 'Nog kiezen in de winkel', 102: 'Elders kopen', 103: 'IKEA' };
function progress() {
  const done = data.items.filter(i => checked[i.id]).length;
  document.querySelector('#progress').textContent = `${done} van ${data.items.length} afgevinkt`;
  document.querySelector('#bar').max = data.items.length;
  document.querySelector('#bar').value = done;
}
function render() {
  const budget = data.items.filter(i => !i.opt).reduce((sum, i) => sum + i.q * i.pr, 0);
  document.querySelector('#budget').textContent = `Indicatie ${euro(budget)}`;
  progress();
  const query = document.querySelector('#search').value.trim().toLocaleLowerCase('nl');
  const remaining = document.querySelector('#remaining').checked;
  const filtered = data.items.filter(i => (!remaining || !checked[i.id]) && `${i.a} ${i.s} ${i.art || ''} ${i.location} ${i.store} ${i.w}`.toLocaleLowerCase('nl').includes(query)).sort((a, b) => aisle(a) - aisle(b));
  const groups = new Map();
  for (const i of filtered) {
    const key = aisle(i);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  }
  let html = '';
  for (const [key, items] of groups) {
    const heading = key < 100 ? `Gang ${key} · ${items[0].location.split(',')[0]}` : headings[key];
    html += `<section><h2 class="aisle"><span class="number">${key < 100 ? key : '·'}</span>${heading}<span class="count">${items.length} ${items.length === 1 ? 'artikel' : 'artikelen'}</span></h2><div class="cards">`;
    for (const i of items) {
      const price = i.pr ? `<span class="price"><strong>${euro(i.q * i.pr)}</strong> · ${euro(i.pr)}/${esc(i.u)}</span>` : '<span class="price">buiten totaal</span>';
      html += `<article class="product${checked[i.id] ? ' checked' : ''}"><div class="product-top"><img class="photo" src="${esc(i.image)}" alt="${esc(i.a)}" width="86" height="92"><div><h3>${esc(i.a)}</h3><p class="spec">${esc(i.s)}</p></div><label class="check"><span class="sr-only">${esc(i.a)} afvinken</span><input type="checkbox" data-id="${esc(i.id)}" ${checked[i.id] ? 'checked' : ''}></label></div><div class="product-meta"><span class="quantity">${i.q} ${esc(i.u)}</span>${price}</div><p class="use">${esc(i.w)}</p><p class="where${key >= 100 ? ' special' : ''}">${esc(i.location)}</p><div class="product-bottom"><span class="phase">${esc(i.store)}</span>${i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">Art. ${esc(i.art)} ↗</a>` : '<span>Uitvoering nog kiezen</span>'}</div>${i.warn ? `<p class="warn">${esc(i.warn)}</p>` : ''}${i.imageNote ? `<p class="image-note">${esc(i.imageNote)}</p>` : ''}${i.availability ? `<p class="stock">${esc(i.availability)}</p>` : ''}</article>`;
    }
    html += '</div></section>';
  }
  document.querySelector('#list').innerHTML = html;
  document.querySelector('#empty').hidden = filtered.length > 0;
}
document.querySelector('#search').addEventListener('input', render);
document.querySelector('#remaining').addEventListener('change', render);
document.querySelector('#list').addEventListener('change', e => {
  if (!e.target.matches('input[type=checkbox]')) return;
  const input = e.target;
  checked[input.dataset.id] = input.checked;
  try { localStorage.setItem(storageKey, JSON.stringify(checked)); } catch {
    document.querySelector('#offline').textContent = 'Deze browser kan je vinkjes niet bewaren.';
  }
  if (document.querySelector('#remaining').checked) render();
  else { input.closest('.product').classList.toggle('checked', input.checked); progress(); }
});
render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    const status = document.querySelector('#offline');
    status.textContent = 'Offline beschikbaar · vinkjes blijven op dit toestel';
    status.classList.add('ready');
  }).catch(() => { document.querySelector('#offline').textContent = 'Open de lijst met internet; offline opslaan is niet gelukt.'; });
} else document.querySelector('#offline').textContent = 'Open via een webadres om de lijst offline te bewaren.';
