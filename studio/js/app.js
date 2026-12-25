// Sezione "Crea contenuti": tiene lo stato, costruisce i comandi e ridisegna l'anteprima.

import { theme } from './theme.js';
import { formats, renderFormat } from './formats.js';
import { loadPhoto, cutOut, dominantHsl } from './image.js';
import { writeCaption } from './copy.js';
import { font } from './util.js';

const $ = (id) => document.getElementById(id);
const STORE = 'contesto-studio-v1';
const DETAILS = ['ricamato a mano', 'cianotipia', 'upcycling', 'pezzo unico'];

// Stato del contenuto. Gli esempi iniziali vengono da un post già pubblicato dal brand.
const S = {
  format: 'prodotto',
  nome: 'Over thinking',
  frase: 'ma dove hai la testa?',
  data: '10.01.27',
  dettagli: ['ricamato a mano'],
  palette: 'auto',
  doodles: 'auto',
  firma: true,
  scontorno: true,
  tolleranza: 40,
  seed: 1,
  captionSeed: 1,
};
const shared = { photo: null, cutout: null, tone: null }; // la foto non viene mai salvata

function restore(data) {
  if (!data || typeof data !== 'object') return;
  for (const k of Object.keys(S)) if (typeof data[k] === typeof S[k]) S[k] = data[k];
  if (!formats.some((f) => f.id === S.format)) S.format = formats[0].id;
}
try { restore(JSON.parse(localStorage.getItem(STORE))); } catch { /* si parte dagli esempi */ }
const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch { /* facoltativo */ } };

const current = () => formats.find((f) => f.id === S.format);

// ---------- comandi ----------

function chip(label, { pressed, role, onClick, dot }) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  if (role === 'radio') { b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', pressed); }
  else b.setAttribute('aria-pressed', pressed);
  if (dot) {
    const d = document.createElement('span');
    d.className = 'dot';
    d.style.background = dot;
    b.append(d);
  }
  b.append(label);
  b.addEventListener('click', onClick);
  return b;
}

function buildChoices() {
  $('formats').replaceChildren(...formats.map((f) =>
    chip(f.name, { role: 'radio', pressed: f.id === S.format, onClick: () => { S.format = f.id; refresh(); } })));
  $('dettagli').replaceChildren(...DETAILS.map((d) =>
    chip(d, { pressed: S.dettagli.includes(d), onClick: () => {
      S.dettagli = S.dettagli.includes(d) ? S.dettagli.filter((x) => x !== d) : DETAILS.filter((x) => x === d || S.dettagli.includes(x));
      refresh();
    } })));
  const one = (key, value, label, dot) =>
    chip(label, { role: 'radio', pressed: S[key] === value, dot, onClick: () => { S[key] = value; refresh(); } });
  $('palette').replaceChildren(one('palette', 'auto', 'Automatici'), ...theme.palettes.map((p) => one('palette', p.id, p.name, p.bg)));
  $('doodles').replaceChildren(one('doodles', 'auto', 'Automatici'), ...Object.entries(theme.doodleSets).map(([id, s]) => one('doodles', id, s.name)));
}

function syncFields() {
  const f = current();
  for (const el of document.querySelectorAll('[data-use]')) el.hidden = !f.uses.includes(el.dataset.use);
  $('format-hint').textContent = f.hint;
  $('photo-label').textContent = f.photoLabel ?? 'Foto';
  for (const id of ['nome', 'frase', 'data']) if ($(id).value !== S[id]) $(id).value = S[id];
  $('firma').checked = S.firma;
  $('scontorno').checked = S.scontorno;
  $('tolleranza').value = S.tolleranza;
  $('tolleranza').disabled = !S.scontorno;
  $('photo-clear').hidden = !shared.photo;
  $('photo-note').textContent = !shared.photo
    ? "Senza foto vedi un cappellino d'esempio. La foto resta sul tuo dispositivo."
    : f.uses.includes('scontorno') && S.scontorno && !shared.cutout
      ? 'Non riesco a scontornare questa foto: il fondo non è uniforme. La uso in cornice. Prova a spostare il cursore qui sotto o a fotografare su un fondo a tinta unita.'
      : 'La foto resta sul tuo dispositivo.';
}

// ---------- disegno ----------

function prepareCutout() {
  shared.cutout = shared.photo && S.scontorno ? cutOut(shared.photo, S.tolleranza) : null;
  shared.tone = shared.photo ? dominantHsl(shared.cutout ?? shared.photo) : null;
}

let queued = 0;
function draw() {
  cancelAnimationFrame(queued);
  queued = requestAnimationFrame(() => {
    const f = current();
    renderFormat($('preview'), f, S, shared, S.seed);
    const base = S.seed - ((S.seed - 1) % 4);
    $('variants').replaceChildren(...[0, 1, 2, 3].map((i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Variante ${i + 1}`);
      b.setAttribute('aria-pressed', base + i === S.seed);
      b.append(renderFormat(document.createElement('canvas'), f, S, shared, base + i, 0.25));
      b.addEventListener('click', () => { S.seed = base + i; refresh(); });
      return b;
    }));
    $('caption').value = writeCaption(f.id, S, S.captionSeed);
  });
}

function refresh() {
  buildChoices();
  syncFields();
  persist();
  draw();
}

// ---------- salvataggio ----------

let downloads = null; // disponibile quando la pagina è pubblicata come artifact
window.claude?.use?.('downloads').then((d) => { downloads = d; }).catch(() => {});

const say = (text) => { $('status').textContent = text; };

async function saveImage() {
  const f = current();
  const name = `contesto-${f.id}-${S.seed}.png`;
  const blob = await new Promise((res) => $('preview').toBlob(res, 'image/png'));
  if (!blob) return say('Non sono riuscito a creare l’immagine. Riprova.');
  if (downloads) {
    try { await downloads.save({ filename: name, data: blob }); return say('Immagine salvata.'); }
    catch (e) { if (e?.code === 'declined') return say('Salvataggio annullato.'); }
  }
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return say(''); }
    catch (e) { if (e?.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  if (!window.claude && !/iPhone|iPad/.test(navigator.userAgent)) {
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return say('Immagine scaricata.');
  }
  $('sheet-img').src = url; // ultima risorsa: l'immagine si salva tenendola premuta
  $('sheet').hidden = false;
}

// ---------- eventi ----------

for (const id of ['nome', 'frase', 'data']) {
  $(id).addEventListener('input', (e) => { S[id] = e.target.value; persist(); draw(); });
}
$('firma').addEventListener('change', (e) => { S.firma = e.target.checked; refresh(); });
$('scontorno').addEventListener('change', (e) => { S.scontorno = e.target.checked; prepareCutout(); refresh(); });
$('tolleranza').addEventListener('change', (e) => { S.tolleranza = Number(e.target.value); prepareCutout(); refresh(); });
$('photo').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    shared.photo = await loadPhoto(file);
    prepareCutout();
    say('');
  } catch {
    say('Non riesco ad aprire questa foto. Prova con un JPG o un PNG.');
  }
  e.target.value = '';
  refresh();
});
$('photo-clear').addEventListener('click', () => { shared.photo = null; prepareCutout(); refresh(); });
$('regen').addEventListener('click', () => { S.seed = S.seed - ((S.seed - 1) % 4) + 4; refresh(); });
$('save').addEventListener('click', saveImage);
$('caption-new').addEventListener('click', () => { S.captionSeed++; refresh(); });
$('caption-copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('caption').value); say('Testo copiato.'); }
  catch { $('caption').select(); say('Seleziona il testo e copialo.'); }
});
$('sheet-close').addEventListener('click', () => { $('sheet').hidden = true; URL.revokeObjectURL($('sheet-img').src); });

// ---------- avvio ----------

function start(saved) {
  restore(saved);
  refresh();
  // Il canvas può usare i font solo dopo che sono stati caricati.
  Promise.all(Object.values(theme.fonts).map((fam) => document.fonts.load(font(fam, 40, { weight: 700 }))
    .then(() => document.fonts.load(font(fam, 40, { weight: 600 })))
    .then(() => document.fonts.load(font(fam, 40, { weight: 700, italic: true })))))
    .catch(() => {}).then(draw);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ ...S }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
