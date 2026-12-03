const $ = id => document.getElementById(id);
const MARGIN = 10;      // page margin, mm
const MAX_PX = 3000;    // cap for loaded images
const SETTINGS_KEY = 'validIdOrganizer.v1';

function newSide() { return { src:null, nat:null, rot:0, orig:null, base:null, pts:null, redact:[] }; }
const S = { front: newSide(), back: newSide() };
let previewZoom = 1;
const Sel = { side: null };
const cap = side => side === 'front' ? 'Front' : 'Back';

/* ---------------- images ---------------- */
function canvasFromImage(img, maxD = MAX_PX) {
  const s = Math.min(1, maxD / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}

function loadFromURL(side, url) {
  const fx = true;
  const img = new Image();
  img.onload = () => {
    const st = S[side];
    st.orig = img; st.pts = null; st.redact = []; st.rot = 0;
    st.base = canvasFromImage(img);
    resetAdjust(side);
    rebuildOut(side, fx);
  };
  img.src = url;
}
function loadFile(side, file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) { toast(t('onlyImages')); return; }
  loadFromURL(side, URL.createObjectURL(file));
}

/* Compose base image + redaction boxes into the image used for preview/print. */
function rebuildOut(side, fx) {
  const st = S[side];
  if (!st.base) return;
  const c = document.createElement('canvas');
  c.width = st.base.width; c.height = st.base.height;
  const x = c.getContext('2d');
  x.drawImage(st.base, 0, 0);
  x.fillStyle = '#000';
  st.redact.forEach(r => x.fillRect(r.x * c.width, r.y * c.height, r.w * c.width, r.h * c.height));
  c.toBlob(b => {
    if (st.src) URL.revokeObjectURL(st.src);
    st.src = URL.createObjectURL(b);
    st.nat = { w: c.width, h: c.height };
    document.querySelector(`[data-edit="${side}"]`).disabled = false;
    if (fx) {
      st.fresh = true; Sel.side = side;
      setTimeout(() => { st.fresh = false; document.querySelectorAll('.stampfx').forEach(e => e.remove()); }, 1100);
    }
    render();
  }, 'image/jpeg', 0.95);
}

function resetAdjust(side) {
  const k = cap(side);
  $('zoom' + k).value = 100; $('x' + k).value = 0; $('y' + k).value = 0;
}

/* ---------------- geometry shared by preview and PDF ---------------- */
function cardDims() {
  let [w, h] = $('cardSize').value === 'custom'
    ? [+$('cw').value || 85.6, +$('ch').value || 54]
    : $('cardSize').value.split(',').map(Number);
  if (w < h) [w, h] = [h, w];
  if (!$('landscape').checked) [w, h] = [h, w];
  return [w, h];
}

function placement(side, w, h) {
  const st = S[side], k = cap(side);
  const rotated = st.rot % 180 !== 0;
  const iw = rotated ? st.nat.h : st.nat.w, ih = rotated ? st.nat.w : st.nat.h;
  const fit = Math.min(w / iw, h / ih) * ($('zoom' + k).value / 100); // mm per image px
  return { dw: st.nat.w * fit, dh: st.nat.h * fit, tx: $('x' + k).value / 100 * w, ty: $('y' + k).value / 100 * h, rot: st.rot };
}

function filterString() {
  return `contrast(${$('contrast').value}%) brightness(${$('bright').value}%)` + ($('gray').checked ? ' grayscale(1)' : '');
}

function noteText() {
  const parts = [];
  const txt = $('wmText').value.trim();
  if (txt) parts.push(txt);
  if ($('wmDate').checked) {
    parts.push(new Date().toLocaleDateString(LANG === 'fil' ? 'fil-PH' : 'en-PH', { year:'numeric', month:'long', day:'numeric' }));
  }
  return parts.join(' • ');
}
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function wmFontMm(text, w, h) { return Math.max(2, Math.min(h * 0.11, (w * 0.92) / (Math.max(1, text.length) * 0.58))); }

/* ---------------- rendering ---------------- */
const STAMP = '<div class="stampfx"><svg viewBox="0 0 64 64"><g transform="rotate(12 32 32)"><circle cx="32" cy="32" r="26" fill="none" stroke="#c8102e" stroke-width="4"/><circle cx="32" cy="32" r="19" fill="none" stroke="#c8102e" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M20 33l8 8 16-17" fill="none" stroke="#c8102e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg></div>';

/* Move/zoom the images without rebuilding the DOM (used while dragging). */
function updateTransforms() {
  const [w, h] = cardDims();
  document.querySelectorAll('#grid img[data-img]').forEach(img => {
    const p = placement(img.dataset.img, w, h);
    img.style.width = p.dw + 'mm'; img.style.height = p.dh + 'mm';
    img.style.transform = `translate(-50%,-50%) translate(${p.tx}mm,${p.ty}mm) rotate(${p.rot}deg)`;
  });
}

function cardHTML(side, w, h, note, across) {
  const st = S[side];
  let inner = `<div class="ph">${t(side === 'front' ? 'ph_front' : 'ph_back')}</div>`;
  if (st.src) {
    const p = placement(side, w, h);
    inner = `<img alt="" data-img="${side}" src="${st.src}" style="width:${p.dw}mm;height:${p.dh}mm;filter:${filterString()};transform:translate(-50%,-50%) translate(${p.tx}mm,${p.ty}mm) rotate(${p.rot}deg)">`;
  }
  if (st.fresh) inner += STAMP;
  if (across && note) inner += `<div class="wm" style="font-size:${wmFontMm(note, w, h)}mm">${esc(note)}</div>`;
  const cls = ['card', $('cut').checked ? 'cut' : '', st.src ? 'has' : '', Sel.side === side ? 'sel' : ''].join(' ');
  return `<div class="${cls}" data-side="${side}" style="width:${w}mm;height:${h}mm">${inner}</div>`;
}

function render() {
  const [pw, ph] = $('paper').value.split(',').map(Number);
  const [w, h] = cardDims();
  const gap = Math.max(4, +$('gap').value || 8);
  const sets = Math.max(1, Math.min(60, +$('sets').value || 1));
  const sheet = $('sheet'), grid = $('grid');
  $('customRow').style.display = $('cardSize').value === 'custom' ? 'flex' : 'none';
  $('cv').textContent = $('contrast').value; $('bv').textContent = $('bright').value;

  sheet.style.width = pw + 'mm'; sheet.style.height = ph + 'mm';
  buildRulers(pw, ph);
  $('pagecss').textContent = `@page { size:${pw}mm ${ph}mm; margin:0; }`;

  const calib = $('calib').checked;
  $('pdfBtn').disabled = calib; $('mnPdf').disabled = calib;
  $('backBox').style.opacity = $('oneSided').checked ? .45 : 1;

  if (calib) { renderCalibration(pw, ph); $('warn').style.display = 'none'; fitPreview(); return; }
  $('calibSheet').style.display = 'none';
  grid.style.display = 'flex';

  const two = !$('oneSided').checked;
  const side = $('arrange').value === 'side';
  const setW = side && two ? w*2 + gap : w;
  const setH = !side && two ? h*2 + gap : h;
  const spread = !side && $('spread').checked;
  $('spreadRow').style.display = side ? 'none' : 'flex';

  const note = noteText();
  const mode = $('wmMode').value;
  const showAcross = note && (mode === 'across' || mode === 'both');
  const showBelow = note && (mode === 'below' || mode === 'both');
  $('wmline').textContent = showBelow ? note : '';

  grid.style.gap = gap + 'mm';
  grid.style.width = (pw - 2*MARGIN) + 'mm';
  let html = '';
  for (let i = 0; i < sets; i++) {
    const setStyle = spread
      ? 'display:contents'
      : `display:flex;flex-direction:${side ? 'row' : 'column'};gap:${gap}mm;width:${setW}mm;height:${setH}mm`;
    html += `<div style="${setStyle}">` + cardHTML('front', w, h, note, showAcross)
          + (two ? cardHTML('back', w, h, note, showAcross) : '') + `</div>`;
  }
  grid.innerHTML = html;

  const pos = $('pos').value;
  grid.style.left = MARGIN + 'mm';
  grid.style.top = MARGIN + 'mm';
  grid.style.height = (ph - 2*MARGIN - (showBelow ? 6 : 0)) + 'mm';
  if (spread) {
    grid.style.flexWrap = 'nowrap'; grid.style.flexDirection = 'column';
    grid.style.alignItems = pos === 'tl' ? 'flex-start' : 'center';
    grid.style.justifyContent = 'space-evenly'; grid.style.alignContent = 'normal';
  } else {
    grid.style.flexWrap = 'wrap'; grid.style.flexDirection = 'row'; grid.style.alignItems = 'stretch';
    grid.style.justifyContent = pos === 'tl' ? 'flex-start' : 'center';
    grid.style.alignContent = pos === 'c' ? 'center' : 'flex-start';
  }

  // warnings
  const usableH = ph - 2*MARGIN - (showBelow ? 6 : 0);
  const perRow = Math.max(1, Math.floor((pw - 2*MARGIN + gap) / (setW + gap)));
  const rows = Math.ceil(sets / perRow);
  const needH = spread ? sets * (two ? 2 : 1) * h : rows * setH + (rows - 1) * gap;
  const warns = [];
  if (setW > pw - 2*MARGIN) warns.push(t('w_wide'));
  if (needH > usableH) warns.push(t('w_many'));
  ['front', 'back'].forEach(s => {
    const st = S[s]; if (!st.src || (s === 'back' && !two)) return;
    const rotated = st.rot % 180 !== 0;
    const iw = rotated ? st.nat.h : st.nat.w, ih = rotated ? st.nat.w : st.nat.h;
    const dpi = Math.min(iw / (w/25.4), ih / (h/25.4));
    const ratio = (iw/ih) / (w/h);
    if (dpi < 250) warns.push(t('w_dpi', { side: t(s), dpi: Math.round(dpi) }));
    if (ratio > 1.15 || ratio < 0.87) warns.push(t('w_shape', { side: t(s) }));
  });
  const wb = $('warn');
  wb.style.display = warns.length ? 'block' : 'none';
  wb.innerHTML = warns.join('<br>');
  updateChrome();
  fitPreview();
}

function buildRulers(pw, ph) {
  const rx = $('rulerX'), ry = $('rulerY');
  rx.style.width = pw + 'mm'; ry.style.height = ph + 'mm';
  let x = '', y = '';
  for (let i = 1; i <= Math.floor(pw / 10); i++) x += `<i style="left:${i * 10}mm">${i}</i>`;
  for (let i = 1; i <= Math.floor(ph / 10); i++) y += `<i style="top:${i * 10}mm">${i}</i>`;
  rx.innerHTML = x; ry.innerHTML = y;
}

function renderCalibration(pw, ph) {
  $('grid').style.display = 'none';
  $('wmline').textContent = '';
  const el = $('calibSheet');
  el.style.display = 'block';
  const line = (x, y, w, h) => `<div class="cl" style="left:${x}mm;top:${y}mm;width:${w}mm;height:${h}mm"></div>`;
  const txt = (x, y, s, size = 3.2, bold = false) =>
    `<div class="ct" style="left:${x}mm;top:${y}mm;font-size:${size}mm;${bold ? 'font-weight:700;' : ''}">${s}</div>`;
  const x0 = 20;
  let h = txt(x0, 10, t('cal_title'), 5, true)
        + `<div class="ct" style="left:${x0}mm;top:19mm;width:${pw - 2*x0}mm;font-size:3.2mm">${t('cal_msg')}<br>${t('cal_ok')}</div>`;
  // horizontal 100 mm ruler
  const hy = 50;
  h += line(x0, hy, 100, 0.3);
  for (let i = 0; i <= 10; i++) h += line(x0 + i*10 - 0.15, hy - 2, 0.3, 4);
  h += txt(x0 + 40, hy + 4, '100 mm');
  // vertical 100 mm ruler
  const vy = 70, vx = x0;
  h += line(vx, vy, 0.3, 100);
  for (let i = 0; i <= 10; i++) h += line(vx - 2, vy + i*10 - 0.15, 4, 0.3);
  h += txt(vx + 4, vy + 46, '100 mm');
  // 50 x 50 square and card outline
  h += `<div class="cl box" style="left:60mm;top:75mm;width:50mm;height:50mm"></div>` + txt(62, 77, '50 × 50 mm');
  h += `<div class="cl box" style="left:60mm;top:135mm;width:85.6mm;height:53.98mm"></div>` + txt(62, 137, '85.6 × 54 mm');
  el.innerHTML = h;
}

function fitPreview() {
  const stage = $('stage'), sheet = $('frame');
  if (!sheet.offsetWidth) return;                            // panel hidden on phones; refit when shown
  stage.style.transform = 'none';
  const main = document.querySelector('main'), cs = getComputedStyle(main);
  const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  const w = main.clientWidth || window.innerWidth;           // main is hidden on phones while editing settings
  const avail = Math.max(200, w - pad);
  const sw = sheet.offsetWidth, sh = sheet.offsetHeight;
  const scale = Math.min(1, avail / sw) * previewZoom;
  stage.style.transform = `scale(${scale})`;
  stage.style.width = sw * scale + 'px';
  stage.style.height = sh * scale + 'px';
  const zl = $('zLabel'); if (zl) zl.textContent = Math.round(previewZoom * 100) + '%';
}

/* ---------------- saved settings (never stores images) ---------------- */
const SKIP = new Set(['fileFront','fileBack','zoomFront','zoomBack','xFront','xBack','yFront','yBack','calib']);
const controls = () => [...document.querySelectorAll('aside input, aside select')].filter(e => e.id && !SKIP.has(e.id));
function saveSettings() {
  try {
    const o = {};
    controls().forEach(e => { o[e.id] = e.type === 'checkbox' ? e.checked : e.value; });
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(o));
  } catch (e) { /* storage unavailable */ }
}
function loadSettings() {
  try {
    const o = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    controls().forEach(e => {
      if (!(e.id in o)) return;
      if (e.type === 'checkbox') e.checked = !!o[e.id]; else e.value = o[e.id];
    });
  } catch (e) { /* ignore */ }
}

function toast(msg, ms = 4000) {
  const el = $('toast'); el.textContent = msg; el.style.display = 'block';
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.style.display = 'none'; }, ms);
}

/* ---------------- wiring ---------------- */
$('fileFront').onchange = e => loadFile('front', e.target.files[0]);
$('fileBack').onchange  = e => loadFile('back',  e.target.files[0]);
document.querySelectorAll('[data-rot]').forEach(b => b.onclick = () => { S[b.dataset.rot].rot = (S[b.dataset.rot].rot + 90) % 360; render(); });
document.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => { resetAdjust(b.dataset.reset); S[b.dataset.reset].rot = 0; render(); });
document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openEditor(b.dataset.edit));

controls().concat(['zoomFront','zoomBack','xFront','xBack','yFront','yBack','calib'].map($)).forEach(el => {
  el.addEventListener('input', () => { render(); saveSettings(); });
});
$('cardSize').addEventListener('change', () => {
  const o = $('cardSize').selectedOptions[0];
  if (o.dataset.land !== undefined) $('landscape').checked = o.dataset.land === '1';
  render(); saveSettings();
});
$('lang').addEventListener('change', () => { LANG = $('lang').value; applyLang(); render(); saveSettings(); });
$('resetSettings').onclick = () => {
  if (!confirm(t('confirmReset'))) return;
  try { localStorage.removeItem(SETTINGS_KEY); } catch (e) {}
  location.reload();
};
$('printBtn').onclick = () => window.print();
$('pdfBtn').onclick = () => exportPDF();
$('sampleBtn').onclick = () => { $('oneSided').checked = false; loadSample(); };
window.addEventListener('resize', fitPreview);
window.addEventListener('orientationchange', () => setTimeout(fitPreview, 200));

/* Phones/tablets: one panel at a time, switched from the bottom bar. */
function setView(v) {
  document.body.dataset.view = v;
  document.querySelectorAll('.mn[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  if (v === 'preview') fitPreview();
  window.scrollTo(0, 0);
}
document.querySelectorAll('.mn[data-view]').forEach(b => b.onclick = () => setView(b.dataset.view));
$('mnPrint').onclick = () => { setView('preview'); setTimeout(() => window.print(), 250); };
$('mnPdf').onclick = () => { setView('preview'); exportPDF(); };
setView(location.hash === '#preview' ? 'preview' : 'settings');

loadSettings();
LANG = $('lang').value || 'en';
applyLang();
render();

/* Little bits of UI that depend on state: the selection bar and the step-1 tick. */
function updateChrome() {
  const bar = $('selbar'), s = Sel.side;
  if (s && !S[s].src) Sel.side = null;
  bar.hidden = !Sel.side;
  if (Sel.side) {
    $('selName').textContent = t(Sel.side);
    $('sbEdit').disabled = !S[Sel.side].orig;
  }
  const two = !$('oneSided').checked;
  document.querySelector('.step').classList.toggle('done', !!S.front.src && (!two || !!S.back.src));
}
