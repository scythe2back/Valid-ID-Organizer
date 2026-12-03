/* Hands-on bits: drag/pinch images on the sheet, drop & paste files, keyboard nudging,
   preview zoom, mm cursor readout, collapsible steps. Loaded after app.js. */
(function () {
  const grid = $('grid'), main = document.querySelector('main');
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const typing = el => el && (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && el.type !== 'range' && el.type !== 'checkbox');

  /* ---------- selection ---------- */
  function select(side) {
    Sel.side = side;
    document.querySelectorAll('#grid .card').forEach(c => c.classList.toggle('sel', c.dataset.side === side));
    updateChrome();
  }
  const sideOf = e => { const c = e.target.closest && e.target.closest('.card[data-side]'); return c ? c.dataset.side : null; };
  const mmPerPx = () => parseFloat($('paper').value.split(',')[0]) / $('sheet').getBoundingClientRect().width;

  /* ---------- drag to move, pinch to zoom ---------- */
  const ptrs = new Map();
  let g = null;

  function startGesture(side) {
    const k = cap(side), pts = [...ptrs.values()];
    g = { side, k, x0: +$('x' + k).value, y0: +$('y' + k).value, z0: +$('zoom' + k).value,
          p0: pts.map(p => ({ ...p })), dims: cardDims(), mm: mmPerPx() };
  }
  const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  grid.addEventListener('pointerdown', e => {
    const side = sideOf(e);
    if (!side) return;
    select(side);
    if (!S[side].src) return;                    // empty slot: the click handler opens the file picker
    if (ptrs.size === 0 || (g && g.side === side)) {
      grid.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      startGesture(side);
      grid.classList.add('dragging');
      e.preventDefault();
    }
  });

  grid.addEventListener('pointermove', e => {
    if (!g || !ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const cur = [...ptrs.values()], [w, h] = g.dims;
    let mid0 = g.p0[0], mid = cur[0], zoom = g.z0;
    if (cur.length >= 2 && g.p0.length >= 2) {
      mid0 = { x: (g.p0[0].x + g.p0[1].x) / 2, y: (g.p0[0].y + g.p0[1].y) / 2 };
      mid = { x: (cur[0].x + cur[1].x) / 2, y: (cur[0].y + cur[1].y) / 2 };
      zoom = g.z0 * dist2(cur[0], cur[1]) / Math.max(1, dist2(g.p0[0], g.p0[1]));
    }
    const dx = (mid.x - mid0.x) * g.mm, dy = (mid.y - mid0.y) * g.mm;
    $('x' + g.k).value = clamp(g.x0 + dx / w * 100, -50, 50);
    $('y' + g.k).value = clamp(g.y0 + dy / h * 100, -50, 50);
    $('zoom' + g.k).value = clamp(zoom, 50, 200);
    updateTransforms();
  });

  const endPtr = e => {
    if (!ptrs.delete(e.pointerId)) return;
    if (ptrs.size && g) startGesture(g.side); else { g = null; grid.classList.remove('dragging'); }
  };
  grid.addEventListener('pointerup', endPtr);
  grid.addEventListener('pointercancel', endPtr);

  /* scroll over a card to zoom its image */
  grid.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) return;          // ctrl+wheel zooms the whole preview instead
    const side = sideOf(e);
    if (!side || !S[side].src) return;
    e.preventDefault(); select(side);
    nudge(side, 0, 0, Math.exp(-e.deltaY * 0.0015));
  }, { passive: false });

  function nudge(side, dxPct, dyPct, zoomMul) {
    const k = cap(side);
    $('x' + k).value = clamp(+$('x' + k).value + dxPct, -50, 50);
    $('y' + k).value = clamp(+$('y' + k).value + dyPct, -50, 50);
    $('zoom' + k).value = clamp(+$('zoom' + k).value * (zoomMul || 1), 50, 200);
    updateTransforms();
  }

  /* click empty slot = choose a file; double-click a filled card = edit */
  grid.addEventListener('click', e => {
    const side = sideOf(e);
    if (side && !S[side].src) $('file' + cap(side)).click();
  });
  grid.addEventListener('dblclick', e => {
    const side = sideOf(e);
    if (side && S[side].orig) openEditor(side);
  });

  /* click the bare mat to let go of the selection */
  main.addEventListener('pointerdown', e => {
    if (e.target.closest('.card, .selbar, .pvbar')) return;
    if (Sel.side) select(null);
  });

  /* ---------- selection bar ---------- */
  $('sbReplace').onclick = () => $('file' + cap(Sel.side)).click();
  $('sbRotate').onclick = () => { S[Sel.side].rot = (S[Sel.side].rot + 90) % 360; render(); };
  $('sbEdit').onclick = () => openEditor(Sel.side);
  $('sbReset').onclick = () => { resetAdjust(Sel.side); S[Sel.side].rot = 0; render(); };

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', e => {
    if (typing(e.target) || $('editor').open || e.ctrlKey || e.metaKey || e.altKey) return;
    const s = Sel.side;
    if (e.key === '0') { setPreviewZoom(1); return; }
    if (!s || !S[s].src) return;
    const step = e.shiftKey ? 2 : 0.4;
    const map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (map[e.key]) { e.preventDefault(); nudge(s, map[e.key][0], map[e.key][1]); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); nudge(s, 0, 0, 1.05); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); nudge(s, 0, 0, 1 / 1.05); }
    else if (e.key === 'r' || e.key === 'R') { S[s].rot = (S[s].rot + 90) % 360; render(); }
    else if ((e.key === 'e' || e.key === 'E') && S[s].orig) { e.preventDefault(); openEditor(s); }
    else if (e.key === 'Escape') select(null);
  });

  /* ---------- preview zoom + live mm readout ---------- */
  function setPreviewZoom(z) { previewZoom = clamp(z, 0.4, 3); fitPreview(); }
  $('zIn').onclick = () => setPreviewZoom(previewZoom * 1.2);
  $('zOut').onclick = () => setPreviewZoom(previewZoom / 1.2);
  $('zFit').onclick = () => setPreviewZoom(1);
  main.addEventListener('wheel', e => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    setPreviewZoom(previewZoom * Math.exp(-e.deltaY * 0.0025));
  }, { passive: false });

  const frame = $('frame'), sheet = $('sheet'), coord = $('coord');
  sheet.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = sheet.getBoundingClientRect(), k = parseFloat($('paper').value.split(',')[0]) / r.width;
    const x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    frame.style.setProperty('--mx', x + 'mm'); frame.style.setProperty('--my', y + 'mm');
    coord.textContent = `x ${x.toFixed(1)} mm   y ${y.toFixed(1)} mm`;
  });
  sheet.addEventListener('pointerleave', () => {
    frame.style.removeProperty('--mx'); frame.style.removeProperty('--my'); coord.textContent = '';
  });

  /* ---------- drag files in from anywhere / paste ---------- */
  const overlay = $('dropOverlay');
  let depth = 0;
  const hasFiles = e => e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files');
  window.addEventListener('dragenter', e => { if (hasFiles(e)) { depth++; overlay.hidden = false; } });
  window.addEventListener('dragleave', e => { if (hasFiles(e) && --depth <= 0) { depth = 0; overlay.hidden = true; } });
  window.addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
  window.addEventListener('drop', e => { e.preventDefault(); depth = 0; overlay.hidden = true; });
  overlay.querySelectorAll('.dz').forEach(z => {
    z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('over'); });
    z.addEventListener('dragleave', () => z.classList.remove('over'));
    z.addEventListener('drop', e => {
      e.preventDefault(); z.classList.remove('over');
      const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
      if (!files.length) { toast(t('onlyImages')); return; }
      const side = z.dataset.side, other = side === 'front' ? 'back' : 'front';
      loadFile(side, files[0]);
      if (files[1]) { loadFile(other, files[1]); if (other === 'back') $('oneSided').checked = false; }
    });
  });

  window.addEventListener('paste', e => {
    if (typing(e.target)) return;
    const f = [...(e.clipboardData ? e.clipboardData.files : [])].find(f => f.type.startsWith('image/'));
    if (!f) return;
    e.preventDefault();
    const side = (Sel.side && !S[Sel.side].src) ? Sel.side : !S.front.src ? 'front' : !S.back.src ? 'back' : (Sel.side || 'front');
    if (side === 'back') $('oneSided').checked = false;
    loadFile(side, f);
    toast(t('pasted', { side: t(side) }));
  });

  /* ---------- collapsible steps ---------- */
  document.querySelectorAll('.step > h2').forEach(h => {
    h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', 'true');
    const flip = () => {
      const step = h.parentElement, closed = step.classList.toggle('closed');
      h.setAttribute('aria-expanded', String(!closed));
    };
    h.addEventListener('click', flip);
    h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });

  updateChrome();
})();
