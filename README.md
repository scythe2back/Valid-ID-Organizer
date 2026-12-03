# Valid ID Print Organizer

Put your ID on a sheet at its real size, print it, laminate it, done.
Runs entirely in the browser: your photos never leave your device, and there is no build step, server or internet dependency (fonts are bundled).

> A printed or laminated copy is a photocopy, not the ID itself. Banks and agencies often require the original card. Use it for your own ID only.

## Run it

Double-click `index.html` (Chrome or Edge recommended). That's all.

## What it does

- True-size layout (CR80 85.6 × 54 mm, 1×1 / 2×2 photos, passport sizes, custom) on A4, Letter or Long bond
- Crop and straighten from a photo (draggable corners, perspective fix, auto-detect), plus redaction boxes
- Drag, scroll or pinch images right on the sheet; drop or paste files
- Cut guides, optional note / watermark with date, black-and-white, contrast and brightness
- Print, or save a 300 DPI one-page PDF
- Printer calibration sheet (two 100 mm lines to check your printer isn't scaling)
- English and Filipino

Shortcuts (with a card selected): arrows nudge, `+` / `-` zoom, `R` rotate, `E` edit, `Esc` deselect, `0` fit preview, `Ctrl+V` paste an image.

## Project layout

```
index.html              page markup (all text uses data-i18n keys)
assets/
  logo.svg              logo and favicon
  fonts/                bundled woff2 fonts (Fraunces, DM Sans, IBM Plex Mono, Caveat)
css/                    load order matters; responsive.css stays last
  fonts.css             @font-face rules
  base.css              design tokens, reset, page shell, brand
  components.css        form steps, ID slots, buttons, notes, editor dialog, drop overlay
  sheet.css             preview mat, rulers, the sheet and cards, stamp animation, print rules
  responsive.css        breakpoints, touch and motion preferences
js/                     plain scripts, no modules (so it works from file://)
  core/
    i18n.js             English / Filipino strings and t()
    app.js              state, layout and rendering, saved settings, wiring
  features/
    pdf.js              PDF export (canvas to a minimal one-page PDF)
    editor.js           crop / straighten / auto-detect / redact dialog
    sample.js           fake sample ID for previewing the layout
    interact.js         drag, pinch, drop, paste, keyboard, preview zoom
```

Script order in `index.html` matters: `i18n` → `pdf` → `editor` → `sample` → `app` → `interact`.

## Notes for hacking on it

- Settings (paper, sizes, layout) are saved in `localStorage`. Images are never stored.
- The layout is plain DOM in millimetres; the PDF reads card positions from the DOM and redraws them on a canvas.
- Auto-detect is a simple threshold-and-corners heuristic: best on a card against a plain contrasting background. The corners are always adjustable by hand.
