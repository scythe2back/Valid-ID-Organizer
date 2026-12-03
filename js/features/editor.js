/* Image editor: crop with draggable corners (perspective straighten), auto-detect card, and redaction boxes. */
const Ed = { side:null, tab:'crop', img:null, pts:[], dirty:false, base:null, red:[], resetToOriginal:false,
             committed:false, scale:1, drag:-1, drawing:null, cv:null, ctx:null };

/* ---------- small math helpers ---------- */
const COARSE = () => window.matchMedia('(pointer:coarse)').matches;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function defaultPts(img) {
  const w = img.naturalWidth, h = img.naturalHeight, mx = w * 0.1, my = h * 0.1;
  return [{x:mx,y:my},{x:w-mx,y:my},{x:w-mx,y:h-my},{x:mx,y:h-my}];
}

/* Solve A·x = b by Gaussian elimination (n×n). */
function solve(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / A[i][i];
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      b[r] -= f * b[i];
    }
  }
  const x = new Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c];
    x[i] = s / A[i][i];
  }
  return x;
}

/* Perspective-correct the quad (TL,TR,BR,BL in image px) into a W×H rectangle. */
function warpQuad(img, pts, W, H) {
  const sc = Math.min(1, 4500 / Math.max(img.naturalWidth, img.naturalHeight));
  const src = document.createElement('canvas');
  src.width = Math.round(img.naturalWidth * sc); src.height = Math.round(img.naturalHeight * sc);
  const sctx = src.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(img, 0, 0, src.width, src.height);
  const sd = sctx.getImageData(0, 0, src.width, src.height).data, sw = src.width, sh = src.height;

  let q = pts.map(p => ({ x: p.x * sc, y: p.y * sc }));
  // If the card is portrait in the photo but the target is landscape (or vice versa), turn the quad so nothing is stretched.
  const wq = (dist(q[0], q[1]) + dist(q[3], q[2])) / 2, hq = (dist(q[0], q[3]) + dist(q[1], q[2])) / 2;
  if ((wq >= hq) !== (W >= H)) q = [q[3], q[0], q[1], q[2]];

  const dst = [[0,0],[W,0],[W,H],[0,H]];
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [u, v] = dst[i], { x, y } = q[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); b.push(y);
  }
  const [a, bb, c, d, e, f, g, h] = solve(A, b);

  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const octx = out.getContext('2d');
  const od = octx.createImageData(W, H), o = od.data;
  for (let v = 0; v < H; v++) {
    for (let u = 0; u < W; u++) {
      const den = g * (u + .5) + h * (v + .5) + 1;
      let x = (a * (u + .5) + bb * (v + .5) + c) / den - .5;
      let y = (d * (u + .5) + e * (v + .5) + f) / den - .5;
      x = Math.min(sw - 1.001, Math.max(0, x)); y = Math.min(sh - 1.001, Math.max(0, y));
      const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0;
      const i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4;
      const k = (v * W + u) * 4;
      for (let ch = 0; ch < 3; ch++) {
        o[k + ch] = (sd[i00+ch]*(1-fx) + sd[i10+ch]*fx) * (1-fy) + (sd[i01+ch]*(1-fx) + sd[i11+ch]*fx) * fy;
      }
      o[k + 3] = 255;
    }
  }
  octx.putImageData(od, 0, 0);
  return out;
}

/* ---------- auto-detect the card ---------- */
function autoDetect(img) {
  const maxD = 360, s = Math.min(1, maxD / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0, w, h);
  const d = cx.getImageData(0, 0, w, h).data;
  let g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = (d[i*4]*299 + d[i*4+1]*587 + d[i*4+2]*114) / 1000;
  // 3×3 box blur
  const bl = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    let sum = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) sum += g[(y+j)*w + x+i];
    bl[y*w + x] = sum / 9;
  }
  g = bl;
  // Otsu threshold
  const hist = new Array(256).fill(0);
  for (let i = 0; i < w * h; i++) hist[g[i] | 0]++;
  let total = w * h, sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = 0, thr = 128;
  for (let i = 0; i < 256; i++) {
    wB += hist[i]; if (!wB) continue;
    const wF = total - wB; if (!wF) break;
    sB += i * hist[i];
    const between = wB * wF * Math.pow(sB / wB - (sum - sB) / wF, 2);
    if (between > best) { best = between; thr = i; }
  }

  const target = (() => { const [cw, ch] = cardDims(); return Math.max(cw, ch) / Math.min(cw, ch); })();
  let winner = null;
  for (const bright of [true, false]) {
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) mask[i] = (bright ? g[i] > thr : g[i] <= thr) ? 1 : 0;
    const seen = new Uint8Array(w * h), stack = new Int32Array(w * h);
    for (let st = 0; st < w * h; st++) {
      if (!mask[st] || seen[st]) continue;
      let sp = 0, area = 0, touches = false;
      let tl = null, br = null, tr = null, bL = null;
      let mTL = 1e9, mBR = -1e9, mTR = -1e9, mBL = 1e9;
      stack[sp++] = st; seen[st] = 1;
      while (sp) {
        const p = stack[--sp], x = p % w, y = (p / w) | 0;
        area++;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touches = true;
        const a = x + y, b = x - y;
        if (a < mTL) { mTL = a; tl = {x, y}; } if (a > mBR) { mBR = a; br = {x, y}; }
        if (b > mTR) { mTR = b; tr = {x, y}; } if (b < mBL) { mBL = b; bL = {x, y}; }
        if (x > 0     && mask[p-1] && !seen[p-1]) { seen[p-1] = 1; stack[sp++] = p-1; }
        if (x < w - 1 && mask[p+1] && !seen[p+1]) { seen[p+1] = 1; stack[sp++] = p+1; }
        if (y > 0     && mask[p-w] && !seen[p-w]) { seen[p-w] = 1; stack[sp++] = p-w; }
        if (y < h - 1 && mask[p+w] && !seen[p+w]) { seen[p+w] = 1; stack[sp++] = p+w; }
      }
      const frac = area / (w * h);
      if (touches || frac < 0.08 || frac > 0.92) continue;
      const q = [tl, tr, br, bL];
      let qa = 0; for (let i = 0; i < 4; i++) { const p = q[i], n = q[(i+1)%4]; qa += p.x * n.y - n.x * p.y; }
      qa = Math.abs(qa) / 2; if (qa < 1) continue;
      const rect = Math.min(1, area / qa);
      const wq = (dist(tl, tr) + dist(bL, br)) / 2, hq = (dist(tl, bL) + dist(tr, br)) / 2;
      const r = Math.max(wq, hq) / Math.max(1, Math.min(wq, hq));
      const score = area * rect * rect * (1 - Math.min(1, Math.abs(r - target) / 1.2) * 0.5);
      if (rect > 0.75 && (!winner || score > winner.score)) winner = { score, q };
    }
  }
  return winner ? winner.q.map(p => ({ x: p.x / s, y: p.y / s })) : null;
}

/* ---------- editor UI ---------- */
function setMsg(m) { $('edMsg').textContent = m || ''; }

function openEditor(side) {
  const st = S[side];
  if (!st.orig) return;
  Ed.side = side; Ed.img = st.orig; Ed.base = st.base; Ed.red = st.redact.map(r => ({ ...r }));
  Ed.dirty = false; Ed.resetToOriginal = false; Ed.drawing = null; Ed.committed = !!st.pts;
  Ed.pts = st.pts ? st.pts.map(p => ({ ...p })) : null;
  setMsg('');
  if (!Ed.pts) {
    const found = autoDetect(Ed.img);
    if (found) { Ed.pts = found; Ed.dirty = true; setMsg(t('ed_detected')); }
    else { Ed.pts = defaultPts(Ed.img); setMsg(t('ed_nodetect')); }
  }
  Ed.cv = $('edCanvas'); Ed.ctx = Ed.cv.getContext('2d');
  $('editor').showModal();
  setTab('crop');
}

function targetSize() {
  const [cw, ch] = cardDims();
  const M = 2000;
  return cw >= ch ? [M, Math.round(M * ch / cw)] : [Math.round(M * cw / ch), M];
}

function commitCrop() {
  const [W, H] = targetSize();
  Ed.base = warpQuad(Ed.img, Ed.pts, W, H);
  Ed.red = []; Ed.dirty = false; Ed.resetToOriginal = false; Ed.committed = true;
}

function setTab(tab) {
  if (Ed.tab === 'crop' && tab === 'redact' && Ed.dirty) commitCrop();
  Ed.tab = tab;
  $('tabCrop').classList.toggle('on', tab === 'crop');
  $('tabRed').classList.toggle('on', tab === 'redact');
  $('toolsCrop').hidden = tab !== 'crop';
  $('toolsRed').hidden = tab !== 'redact';
  $('edHint').textContent = t(tab === 'crop' ? 'ed_hint_crop' : 'ed_hint_red');
  sizeCanvas(); draw();
}

function sourceCanvasOrImg() { return Ed.tab === 'crop' ? Ed.img : Ed.base; }
function srcDims() {
  const s = sourceCanvasOrImg();
  return s instanceof HTMLImageElement ? [s.naturalWidth, s.naturalHeight] : [s.width, s.height];
}
function sizeCanvas() {
  const [iw, ih] = srcDims();
  const maxW = Math.min(window.innerWidth - 56, 880), maxH = Math.max(200, window.innerHeight * (window.innerWidth < 700 ? 0.42 : 0.55));
  Ed.scale = Math.min(maxW / iw, maxH / ih);
  Ed.cv.width = Math.round(iw * Ed.scale); Ed.cv.height = Math.round(ih * Ed.scale);
}

function draw() {
  const x = Ed.ctx, cw = Ed.cv.width, ch = Ed.cv.height;
  x.clearRect(0, 0, cw, ch);
  x.drawImage(sourceCanvasOrImg(), 0, 0, cw, ch);
  if (Ed.tab === 'crop') {
    const p = Ed.pts.map(q => ({ x: q.x * Ed.scale, y: q.y * Ed.scale }));
    x.fillStyle = 'rgba(0,0,0,.42)';
    x.beginPath(); x.rect(0, 0, cw, ch);
    x.moveTo(p[0].x, p[0].y); for (let i = 3; i >= 0; i--) x.lineTo(p[i].x, p[i].y); x.closePath();
    x.fill('evenodd');
    x.strokeStyle = '#f4c542'; x.lineWidth = 2;
    x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.closePath(); x.stroke();
    p.forEach(q => {
      x.beginPath(); x.arc(q.x, q.y, COARSE() ? 14 : 10, 0, 7); x.fillStyle = '#fff'; x.fill();
      x.lineWidth = 3; x.strokeStyle = '#f4c542'; x.stroke();
    });
  } else {
    x.fillStyle = 'rgba(0,0,0,.78)';
    Ed.red.forEach(r => x.fillRect(r.x * cw, r.y * ch, r.w * cw, r.h * ch));
    if (Ed.drawing) {
      const r = Ed.drawing;
      x.fillStyle = 'rgba(220,38,38,.35)'; x.strokeStyle = '#dc2626'; x.lineWidth = 2;
      x.fillRect(r.x, r.y, r.w, r.h); x.strokeRect(r.x, r.y, r.w, r.h);
    }
  }
}

function canvasXY(e) {
  const r = Ed.cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * Ed.cv.width / r.width, y: (e.clientY - r.top) * Ed.cv.height / r.height };
}

function wireEditor() {
  const cv = $('edCanvas');
  cv.addEventListener('pointerdown', e => {
    const m = canvasXY(e);
    cv.setPointerCapture(e.pointerId);
    if (Ed.tab === 'crop') {
      let best = -1, bd = COARSE() ? 44 : 28;
      Ed.pts.forEach((p, i) => { const d = Math.hypot(p.x * Ed.scale - m.x, p.y * Ed.scale - m.y); if (d < bd) { bd = d; best = i; } });
      Ed.drag = best;
    } else {
      Ed.drawing = { x: m.x, y: m.y, w: 0, h: 0, sx: m.x, sy: m.y };
    }
  });
  cv.addEventListener('pointermove', e => {
    const m = canvasXY(e);
    if (Ed.tab === 'crop') {
      if (Ed.drag < 0) return;
      const [iw, ih] = srcDims();
      Ed.pts[Ed.drag] = { x: Math.min(iw, Math.max(0, m.x / Ed.scale)), y: Math.min(ih, Math.max(0, m.y / Ed.scale)) };
      Ed.dirty = true; Ed.resetToOriginal = false; draw();
    } else if (Ed.drawing) {
      const d = Ed.drawing;
      d.x = Math.min(d.sx, m.x); d.y = Math.min(d.sy, m.y); d.w = Math.abs(m.x - d.sx); d.h = Math.abs(m.y - d.sy);
      draw();
    }
  });
  const end = () => {
    Ed.drag = -1;
    if (Ed.tab === 'redact' && Ed.drawing) {
      const d = Ed.drawing, cw = Ed.cv.width, ch = Ed.cv.height;
      if (d.w > 4 && d.h > 4) Ed.red.push({ x: d.x / cw, y: d.y / ch, w: d.w / cw, h: d.h / ch });
      Ed.drawing = null; draw();
    }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);

  $('tabCrop').onclick = () => setTab('crop');
  $('tabRed').onclick = () => setTab('redact');
  $('edAuto').onclick = () => {
    const f = autoDetect(Ed.img);
    if (f) { Ed.pts = f; Ed.dirty = true; Ed.resetToOriginal = false; setMsg(t('ed_detected')); }
    else setMsg(t('ed_nodetect'));
    draw();
  };
  $('edResetPts').onclick = () => { Ed.pts = defaultPts(Ed.img); Ed.dirty = true; Ed.resetToOriginal = false; setMsg(''); draw(); };
  $('edOrig').onclick = () => {
    Ed.base = canvasFromImage(Ed.img); Ed.red = []; Ed.pts = defaultPts(Ed.img);
    Ed.dirty = false; Ed.resetToOriginal = true; setMsg('OK'); draw();
  };
  $('edUndo').onclick = () => { Ed.red.pop(); draw(); };
  $('edClear').onclick = () => { Ed.red = []; draw(); };
  $('edCancel').onclick = () => $('editor').close();
  $('edSave').onclick = () => {
    if (Ed.tab === 'crop' && Ed.dirty) commitCrop();
    const st = S[Ed.side];
    st.base = Ed.base; st.redact = Ed.red;
    st.pts = (Ed.committed && !Ed.resetToOriginal) ? Ed.pts : null;
    st.rot = 0; resetAdjust(Ed.side);
    $('editor').close();
    rebuildOut(Ed.side);
  };
  window.addEventListener('resize', () => { if ($('editor').open) { sizeCanvas(); draw(); } });
}
wireEditor();
