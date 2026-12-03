/* PDF export: draws the sheet to a 300 DPI canvas and wraps it in a minimal one-page PDF (no libraries). */

function loadImg(url) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
}

async function exportPDF() {
  if ($('calib').checked) return;
  toast(t('pdf_busy'), 15000);
  await new Promise(r => setTimeout(r, 30)); // let the toast paint

  const DPI = 300;
  const [pw, ph] = $('paper').value.split(',').map(Number);
  const mm = v => v * DPI / 25.4;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(mm(pw)); canvas.height = Math.round(mm(ph));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);

  const canFilter = 'filter' in ctx;
  const imgs = {};
  for (const s of ['front', 'back']) if (S[s].src) imgs[s] = await loadImg(S[s].src);

  const note = noteText(), mode = $('wmMode').value;
  const across = note && (mode === 'across' || mode === 'both');
  const below = note && (mode === 'below' || mode === 'both');

  // Card positions come straight from the on-screen layout.
  const sr = $('sheet').getBoundingClientRect();
  const k = pw / sr.width; // mm per displayed px
  document.querySelectorAll('#grid .card').forEach(el => {
    const r = el.getBoundingClientRect();
    const x = (r.left - sr.left) * k, y = (r.top - sr.top) * k, w = r.width * k, h = r.height * k;
    const side = el.dataset.side;

    ctx.save();
    ctx.beginPath(); ctx.rect(mm(x), mm(y), mm(w), mm(h)); ctx.clip();
    if (imgs[side]) {
      const p = placement(side, w, h);
      ctx.translate(mm(x + w/2 + p.tx), mm(y + h/2 + p.ty));
      ctx.rotate(p.rot * Math.PI / 180);
      if (canFilter) ctx.filter = filterString();
      ctx.drawImage(imgs[side], -mm(p.dw)/2, -mm(p.dh)/2, mm(p.dw), mm(p.dh));
    }
    ctx.restore();

    if (across) {
      ctx.save();
      ctx.beginPath(); ctx.rect(mm(x), mm(y), mm(w), mm(h)); ctx.clip();
      ctx.translate(mm(x + w/2), mm(y + h/2));
      ctx.rotate(-18 * Math.PI / 180);
      ctx.font = `700 ${mm(wmFontMm(note, w, h))}px "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(200,30,30,0.38)';
      ctx.fillText(note, 0, 0);
      ctx.restore();
    }
    if ($('cut').checked) {
      ctx.save();
      ctx.strokeStyle = '#8a8fa0'; ctx.lineWidth = mm(0.25); ctx.setLineDash([mm(1.2), mm(0.8)]);
      ctx.strokeRect(mm(x) - mm(0.125), mm(y) - mm(0.125), mm(w) + mm(0.25), mm(h) + mm(0.25));
      ctx.restore();
    }
  });

  if (below) {
    ctx.fillStyle = '#444'; ctx.font = `${mm(3.2)}px "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(note, mm(pw / 2), mm(ph - 5));
  }

  const b64 = canvas.toDataURL('image/jpeg', 0.92).split(',')[1];
  const bin = atob(b64), jpeg = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) jpeg[i] = bin.charCodeAt(i);

  const pdf = makePDF(jpeg, canvas.width, canvas.height, pw * 72 / 25.4, ph * 72 / 25.4);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
  a.download = 'id-print-sheet.pdf';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  toast(canFilter || (filterString() === 'contrast(100%) brightness(100%)') ? 'PDF saved' : t('pdf_nofilter'), 6000);
}

/* One page, one full-page JPEG. Units are PDF points. */
function makePDF(jpeg, wPx, hPx, wPt, hPt) {
  const enc = new TextEncoder();
  const parts = []; let len = 0; const off = [];
  const push = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
  const f = n => n.toFixed(2);

  push('%PDF-1.4\n');
  off[1] = len; push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  off[2] = len; push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  off[3] = len; push(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(wPt)} ${f(hPt)}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`);
  const content = `q ${f(wPt)} 0 0 ${f(hPt)} 0 0 cm /Im0 Do Q`;
  off[4] = len; push(`4 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);
  off[5] = len;
  push(`5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
  push(jpeg); push('\nendstream\nendobj\n');
  const xref = len;
  let x = 'xref\n0 6\n0000000000 65535 f \n';
  for (let i = 1; i <= 5; i++) x += String(off[i]).padStart(10, '0') + ' 00000 n \n';
  push(x + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);

  const out = new Uint8Array(len); let p = 0;
  parts.forEach(b => { out.set(b, p); p += b.length; });
  return out;
}
