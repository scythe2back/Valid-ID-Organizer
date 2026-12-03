const $ = id => document.getElementById(id);
const S = {
  front: { src:null, rot:0, nat:null },
  back:  { src:null, rot:0, nat:null }
};

function load(side, file) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => { S[side].src = url; S[side].nat = {w:img.naturalWidth, h:img.naturalHeight}; S[side].rot = 0; render(); };
  img.src = url;
}
$('fileFront').onchange = e => load('front', e.target.files[0]);
$('fileBack').onchange  = e => load('back',  e.target.files[0]);
document.querySelectorAll('[data-rot]').forEach(b => b.onclick = () => { S[b.dataset.rot].rot = (S[b.dataset.rot].rot + 90) % 360; render(); });
document.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => {
  const k = b.dataset.reset === 'front' ? 'Front' : 'Back';
  $('zoom'+k).value = 100; $('x'+k).value = 0; $('y'+k).value = 0; S[b.dataset.reset].rot = 0; render();
});

document.querySelectorAll('input,select').forEach(el => { if (el.type !== 'file') el.addEventListener('input', render); });
window.addEventListener('resize', fitPreview);

function cardDims() {
  let [w, h] = $('cardSize').value === 'custom' ? [+$('cw').value, +$('ch').value] : $('cardSize').value.split(',').map(Number);
  if (w < h) [w, h] = [h, w];
  if (!$('landscape').checked) [w, h] = [h, w];
  return [w, h];
}

function cardHTML(side, w, h) {
  const k = side === 'front' ? 'Front' : 'Back';
  const st = S[side];
  const filt = `contrast(${$('contrast').value}%) brightness(${$('bright').value}%)` + ($('gray').checked ? ' grayscale(1)' : '');
  let inner = `<div class="ph">${k} of ID<br>(upload image)</div>`;
  if (st.src) {
    const rotated = st.rot % 180 !== 0;
    const iw = rotated ? st.nat.h : st.nat.w, ih = rotated ? st.nat.w : st.nat.h;
    const fit = Math.min(w / iw, h / ih) * ($('zoom'+k).value / 100);  // mm per px (contain)
    const dw = st.nat.w * fit, dh = st.nat.h * fit;
    const tx = $('x'+k).value / 100 * w, ty = $('y'+k).value / 100 * h;
    inner = `<img src="${st.src}" style="width:${dw}mm;height:${dh}mm;filter:${filt};transform:translate(-50%,-50%) translate(${tx}mm,${ty}mm) rotate(${st.rot}deg)">`;
  }
  return `<div class="card ${$('cut').checked ? 'cut' : ''}" style="width:${w}mm;height:${h}mm">${inner}</div>`;
}

function render() {
  const [pw, ph] = $('paper').value.split(',').map(Number);
  const [w, h] = cardDims();
  const gap = Math.max(4, +$('gap').value || 8);
  const sets = Math.max(1, Math.min(12, +$('sets').value || 1));
  const sheet = $('sheet'), grid = $('grid');
  $('customRow').style.display = $('cardSize').value === 'custom' ? 'flex' : 'none';
  $('cv').textContent = $('contrast').value; $('bv').textContent = $('bright').value;

  sheet.style.width = pw + 'mm'; sheet.style.height = ph + 'mm';
  $('pagecss').textContent = `@page { size:${pw}mm ${ph}mm; margin:0; }`;

  const margin = 10;
  const two = !$('oneSided').checked;
  const side = $('arrange').value === 'side';
  const setW = side && two ? w*2 + gap : w;
  const setH = !side && two ? h*2 + gap : h;

  // Spread: stacked cards distributed evenly down the whole page
  const spread = !side && $('spread').checked;
  $('spreadRow').style.display = side ? 'none' : 'flex';

  grid.style.gap = gap + 'mm';
  grid.style.width = (pw - 2*margin) + 'mm';
  let html = '';
  for (let i = 0; i < sets; i++) {
    const setStyle = spread
      ? 'display:contents'
      : `display:flex;flex-direction:${side ? 'row' : 'column'};gap:${gap}mm;width:${setW}mm;height:${setH}mm`;
    html += `<div style="${setStyle}">`
          + cardHTML('front', w, h) + (two ? cardHTML('back', w, h) : '') + `</div>`;
  }
  grid.innerHTML = html;

  const pos = $('pos').value;
  grid.style.left = margin + 'mm';
  grid.style.top = margin + 'mm';
  grid.style.height = (ph - 2*margin) + 'mm';
  if (spread) {
    grid.style.flexWrap = 'nowrap';
    grid.style.flexDirection = 'column';
    grid.style.alignItems = pos === 'tl' ? 'flex-start' : 'center';
    grid.style.justifyContent = 'space-evenly';
    grid.style.alignContent = 'normal';
  } else {
    grid.style.flexWrap = 'wrap';
    grid.style.flexDirection = 'row';
    grid.style.alignItems = 'stretch';
    grid.style.justifyContent = pos === 'tl' ? 'flex-start' : 'center';
    grid.style.alignContent = pos === 'c' ? 'center' : 'flex-start';
  }

  // overflow check
  const perRow = Math.max(1, Math.floor((pw - 2*margin + gap) / (setW + gap)));
  const rows = Math.ceil(sets / perRow);
  const needH = spread ? sets * (two ? 2 : 1) * h : rows * setH + (rows - 1) * gap;
  const warns = [];
  if (setW > pw - 2*margin) warns.push('One set is wider than the paper. Use "Front above back" or a larger paper.');
  if (needH > ph - 2*margin) warns.push('Too many sets for this page; reduce Sets or change the paper.');
  ['front','back'].forEach(s => {
    const st = S[s]; if (!st.src || (s==='back' && !two)) return;
    const rotated = st.rot % 180 !== 0;
    const iw = rotated ? st.nat.h : st.nat.w, ih = rotated ? st.nat.w : st.nat.h;
    const dpi = Math.min(iw / (w/25.4), ih / (h/25.4));
    const ratio = (iw/ih) / (w/h);
    if (dpi < 250) warns.push(`${s[0].toUpperCase()+s.slice(1)} image is only ~${Math.round(dpi)} DPI at card size; the print may look blurry. Use a higher-resolution scan.`);
    if (ratio > 1.15 || ratio < 0.87) warns.push(`${s[0].toUpperCase()+s.slice(1)} image has a different shape than the card. Crop it closer to the card edges or adjust zoom/position.`);
  });
  const wb = $('warn');
  wb.style.display = warns.length ? 'block' : 'none';
  wb.innerHTML = warns.join('<br>');
  fitPreview();
}

function fitPreview() {
  const stage = $('stage'), sheet = $('sheet');
  stage.style.transform = 'none';
  const avail = Math.max(280, document.querySelector('main').clientWidth - 40);
  const sw = sheet.offsetWidth, sh = sheet.offsetHeight;
  const scale = Math.min(1, avail / sw);
  stage.style.transform = `scale(${scale})`;
  stage.style.width = sw + 'px';
  stage.style.height = sh * scale + 'px';
}

$('printBtn').onclick = () => window.print();
render();
