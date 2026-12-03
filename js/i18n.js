/* English / Filipino strings. Elements use data-i18n, data-i18n-html, data-i18n-ph, data-i18n-title. */
const I18N = {
  en: {
    sub: 'True-size ID copies, ready to print and laminate. Private: nothing leaves your browser.',
    s1: 'Your ID images', front: 'Front', back: 'Back',
    edit: '✂ Edit', edit_title: 'Crop, straighten and redact',
    rotate: '⟳ Rotate', reset: 'Reset', zoom: 'Zoom', lr: 'Left / right', ud: 'Up / down',
    oneSided: 'My ID has no back side', sample: 'Try a sample ID',
    s2: 'Card / document size',
    sz_cr80: 'Standard ID card (CR80) 85.6 × 54 mm', sz_90: 'Slightly larger, 90 × 60 mm',
    sz_1x1: '1×1 inch photo (25.4 × 25.4 mm)', sz_2x2: '2×2 inch photo (50.8 × 50.8 mm)',
    sz_pp: 'Passport-size photo (35 × 45 mm)', sz_ppage: 'Passport data page (125 × 88 mm)', sz_custom: 'Custom…',
    hintCr80: "CR80 fits PhilSys, UMID, driver's license, PRC and most plastic IDs. For photos, tick \"no back side\" and raise Sets to print many copies.",
    w: 'Width (mm)', h: 'Height (mm)', landscape: 'Landscape (wider than tall)',
    s3: 'Paper & layout', paperSize: 'Paper size',
    paperA4: 'A4 (210 × 297 mm)', paperLetter: 'Letter / Short bond (8.5 × 11 in)', paperLong: 'Long bond (8.5 × 13 in)',
    sets: 'Sets (front + back)', gap: 'Gap (mm)', arrangement: 'Arrangement', side: 'Side by side', stack: 'Front above back',
    position: 'Position', tl: 'Top-left', tc: 'Top-center', c: 'Center',
    spread: 'Spread cards evenly down the page', cut: 'Show cut guides',
    s4: 'Clarity', contrast: 'Contrast', bright: 'Brightness', gray: 'Black & white print',
    s5: 'Notes & protection', wmText: 'Note text', wmPh: 'For [purpose] only', wmDate: "Add today's date",
    wmMode: 'Where to print it', wm_off: "Don't print", wm_below: 'Below the cards', wm_across: 'Across each card', wm_both: 'Both',
    s6: 'Check your printer', calib: 'Show calibration (ruler) sheet',
    calibHint: 'Print it, then measure with a ruler. Each line should be exactly 100 mm. If not, print at 100% / Actual size.',
    print: '🖨 Print', pdf: '⬇ Download PDF', resetSettings: 'Reset saved settings',
    tipsTitle: 'Before you print & laminate',
    tip1: 'Scan at 300 DPI or higher, or photograph flat in bright light with no glare. All four corners should be visible.',
    tip2: 'In the print dialog choose <b>Scale: 100% / Actual size</b> and turn off "Fit to page".',
    tip3: "Use plain white paper. Laminate the sheet, then cut leaving 2–3 mm of sealed plastic around each card so it doesn't peel.",
    tip4: 'For a "photocopy of ID" submission, add a note with the purpose and date (step 5) so the copy can\'t be reused for something else.',
    note: 'A printed or laminated copy is a photocopy, not the ID itself. Agencies and banks often require the original card, so check what the receiver accepts. Only use this for your own ID.',
    pvLive: 'Live preview', pvActual: 'Actual size when printed',
    ph_front: 'Front of ID<br>(upload an image)', ph_back: 'Back of ID<br>(upload an image)',
    w_wide: 'One set is wider than the paper. Use "Front above back" or a larger paper.',
    w_many: 'Too many sets for this page. Reduce Sets or change the paper.',
    w_dpi: '{side} image is only ~{dpi} DPI at this size; the print may look blurry. Use a higher-resolution scan.',
    w_shape: '{side} image has a different shape than the card. Use Edit to crop it to the card edges.',
    ed_title: 'Edit image', ed_tab_crop: 'Crop & straighten', ed_tab_redact: 'Redact',
    ed_auto: '✨ Auto-detect card', ed_resetpts: 'Reset corners', ed_orig: 'Use original (no crop)',
    ed_undo: 'Undo', ed_clear: 'Clear all', ed_cancel: 'Cancel', ed_save: 'Save',
    ed_hint_crop: 'Drag the four green corners onto the corners of the card. It will be straightened to its real shape, even if the photo was taken at an angle.',
    ed_hint_red: "Drag on the image to black out numbers or details you don't want to show. The blackout is permanent in the printed copy. Only use it where the receiver accepts a redacted copy.",
    ed_nodetect: "Couldn't find the card automatically. Drag the corners by hand.",
    ed_detected: 'Card found. Check the corners and adjust if needed.',
    pdf_busy: 'Preparing PDF…',
    pdf_nofilter: "This browser can't apply contrast / brightness / black & white in the PDF. Use Chrome or Edge for those.",
    cal_title: 'Printer calibration sheet',
    cal_msg: 'Measure each 100 mm line with a ruler. They should be exactly 100 mm. The square should be 50 × 50 mm and the card outline 85.6 × 54 mm.',
    cal_ok: 'Print at 100% / Actual size with "Fit to page" turned off.',
    mob_settings: 'Settings', mob_preview: 'Preview', mob_print: 'Print', mob_pdf: 'PDF',
    confirmReset: 'Reset all saved settings?'
  },
  fil: {
    sub: 'Mga kopya ng ID na tamang laki, handa nang i-print at i-laminate. Pribado: walang lumalabas sa iyong browser.',
    s1: 'Mga larawan ng iyong ID', front: 'Harap', back: 'Likod',
    edit: '✂ I-edit', edit_title: 'I-crop, ituwid at takpan ang mga detalye',
    rotate: '⟳ Paikutin', reset: 'I-reset', zoom: 'Zoom', lr: 'Kaliwa / kanan', ud: 'Taas / baba',
    oneSided: 'Walang likod ang ID ko', sample: 'Subukan gamit ang sample na ID',
    s2: 'Laki ng card / dokumento',
    sz_cr80: 'Karaniwang ID card (CR80) 85.6 × 54 mm', sz_90: 'Medyo mas malaki, 90 × 60 mm',
    sz_1x1: '1×1 pulgadang larawan (25.4 × 25.4 mm)', sz_2x2: '2×2 pulgadang larawan (50.8 × 50.8 mm)',
    sz_pp: 'Larawang pang-pasaporte (35 × 45 mm)', sz_ppage: 'Data page ng pasaporte (125 × 88 mm)', sz_custom: 'Custom…',
    hintCr80: 'Kasya ang CR80 sa PhilSys, UMID, lisensya sa pagmamaneho, PRC at karamihan ng plastic na ID. Para sa mga larawan, lagyan ng tsek ang "walang likod" at dagdagan ang Sets para marami ang kopya.',
    w: 'Lapad (mm)', h: 'Taas (mm)', landscape: 'Pahiga (mas malapad kaysa mataas)',
    s3: 'Papel at ayos', paperSize: 'Laki ng papel',
    paperA4: 'A4 (210 × 297 mm)', paperLetter: 'Letter / Short bond (8.5 × 11 in)', paperLong: 'Long bond (8.5 × 13 in)',
    sets: 'Sets (harap + likod)', gap: 'Puwang (mm)', arrangement: 'Ayos', side: 'Magkatabi', stack: 'Harap sa itaas ng likod',
    position: 'Posisyon', tl: 'Kaliwang-itaas', tc: 'Gitna-itaas', c: 'Sa gitna',
    spread: 'Ipantay ang mga card sa buong pahina', cut: 'Ipakita ang gabay sa paggupit',
    s4: 'Linaw', contrast: 'Contrast', bright: 'Liwanag', gray: 'Itim at puti',
    s5: 'Tala at proteksyon', wmText: 'Teksto ng tala', wmPh: 'Para sa [layunin] lamang', wmDate: 'Idagdag ang petsa ngayon',
    wmMode: 'Saan ipi-print', wm_off: 'Huwag i-print', wm_below: 'Sa ilalim ng mga card', wm_across: 'Sa ibabaw ng bawat card', wm_both: 'Pareho',
    s6: 'Suriin ang printer', calib: 'Ipakita ang calibration (ruler) sheet',
    calibHint: 'I-print ito at sukatin gamit ang ruler. Dapat eksaktong 100 mm ang bawat linya. Kung hindi, mag-print sa 100% / Actual size.',
    print: '🖨 I-print', pdf: '⬇ I-download ang PDF', resetSettings: 'I-reset ang naka-save na settings',
    tipsTitle: 'Bago mag-print at mag-laminate',
    tip1: 'Mag-scan sa 300 DPI o mas mataas, o kunan nang patag sa maliwanag na lugar na walang glare. Dapat kita ang apat na sulok.',
    tip2: 'Sa print dialog, piliin ang <b>Scale: 100% / Actual size</b> at patayin ang "Fit to page".',
    tip3: 'Gumamit ng puting papel. I-laminate ang sheet, saka gupitin nang may 2–3 mm na plastic sa palibot ng bawat card para hindi matuklap.',
    tip4: 'Kung "photocopy ng ID" ang kailangan, magdagdag ng tala ng layunin at petsa (hakbang 5) para hindi magamit sa ibang bagay ang kopya.',
    note: 'Ang naka-print o na-laminate na kopya ay photocopy lamang, hindi ang mismong ID. Madalas hinihingi ng mga ahensya at bangko ang orihinal na card, kaya alamin muna kung ano ang tinatanggap. Para lamang sa sarili mong ID.',
    pvLive: 'Live na preview', pvActual: 'Tunay na laki kapag na-print',
    ph_front: 'Harap ng ID<br>(mag-upload ng larawan)', ph_back: 'Likod ng ID<br>(mag-upload ng larawan)',
    w_wide: 'Mas malapad ang isang set kaysa sa papel. Gamitin ang "Harap sa itaas ng likod" o mas malaking papel.',
    w_many: 'Sobrang dami ng sets para sa pahinang ito. Bawasan ang Sets o palitan ang papel.',
    w_dpi: 'Ang larawan ng {side} ay ~{dpi} DPI lang sa laking ito; maaaring malabo ang print. Gumamit ng mas mataas na resolusyon.',
    w_shape: 'Iba ang hugis ng larawan ng {side} kaysa sa card. Gamitin ang I-edit para i-crop sa gilid ng card.',
    ed_title: 'I-edit ang larawan', ed_tab_crop: 'I-crop at ituwid', ed_tab_redact: 'Takpan',
    ed_auto: '✨ Hanapin ang card', ed_resetpts: 'I-reset ang sulok', ed_orig: 'Gamitin ang orihinal (walang crop)',
    ed_undo: 'I-undo', ed_clear: 'Burahin lahat', ed_cancel: 'Kanselahin', ed_save: 'I-save',
    ed_hint_crop: 'I-drag ang apat na berdeng sulok sa mga sulok ng card. Itutuwid ito sa tunay na hugis, kahit nakatagilid ang kuha.',
    ed_hint_red: 'I-drag sa larawan para takpan ng itim ang mga numero o detalyeng ayaw ipakita. Permanente ang takip sa naka-print na kopya. Gamitin lang kung tinatanggap ito ng pagbibigyan.',
    ed_nodetect: 'Hindi awtomatikong nahanap ang card. I-drag ang mga sulok nang mano-mano.',
    ed_detected: 'Nahanap ang card. Suriin ang mga sulok at ayusin kung kailangan.',
    pdf_busy: 'Inihahanda ang PDF…',
    pdf_nofilter: 'Hindi kayang ilapat ng browser na ito ang contrast / liwanag / itim-at-puti sa PDF. Gamitin ang Chrome o Edge.',
    cal_title: 'Calibration sheet ng printer',
    cal_msg: 'Sukatin ang bawat 100 mm na linya gamit ang ruler. Dapat eksaktong 100 mm. Ang parisukat ay 50 × 50 mm at ang balangkas ng card ay 85.6 × 54 mm.',
    cal_ok: 'Mag-print sa 100% / Actual size at patayin ang "Fit to page".',
    mob_settings: 'Settings', mob_preview: 'Preview', mob_print: 'I-print', mob_pdf: 'PDF',
    confirmReset: 'I-reset ang lahat ng naka-save na settings?'
  }
};
let LANG = 'en';

function t(key, vars) {
  let s = (I18N[LANG] && I18N[LANG][key]) || I18N.en[key] || key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}

function applyLang() {
  document.documentElement.lang = LANG === 'fil' ? 'fil' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach(e => { e.innerHTML = t(e.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-title]').forEach(e => { e.title = t(e.dataset.i18nTitle); });
}
