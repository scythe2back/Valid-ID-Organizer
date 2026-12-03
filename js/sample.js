/* Generates an obviously fake sample card so the layout can be previewed before uploading anything real. */
function loadSample() {
  const W = 1011, H = 638; // CR80 at ~300 DPI
  const mk = draw => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#dbeafe'); g.addColorStop(1, '#e9d5ff');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#6366f1'; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8);
    draw(x);
    // diagonal SAMPLE stamp
    x.save(); x.translate(W / 2, H / 2); x.rotate(-0.35);
    x.font = '700 150px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = 'rgba(220,38,38,.16)'; x.fillText('SAMPLE', 0, 0);
    x.restore();
    return c.toDataURL('image/png');
  };

  const front = mk(x => {
    x.fillStyle = '#312e81'; x.font = '700 40px Arial'; x.textBaseline = 'alphabetic';
    x.fillText('SAMPLE ID CARD', 50, 80);
    x.font = '24px Arial'; x.fillStyle = '#4338ca'; x.fillText('For layout preview only. Not a valid ID.', 50, 115);
    // photo placeholder
    x.fillStyle = '#c7d2fe'; x.fillRect(50, 160, 260, 340);
    x.fillStyle = '#6366f1'; x.beginPath(); x.arc(180, 270, 62, 0, 7); x.fill();
    x.beginPath(); x.ellipse(180, 440, 110, 85, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#1e1b4b';
    [['LAST NAME', 'DELA CRUZ'], ['GIVEN NAME', 'JUAN'], ['BIRTH DATE', 'JANUARY 01, 2000'], ['ID NO.', '0000-0000-0000']]
      .forEach(([l, v], i) => {
        x.font = '20px Arial'; x.fillStyle = '#6b7280'; x.fillText(l, 350, 180 + i * 85);
        x.font = '700 34px Arial'; x.fillStyle = '#1e1b4b'; x.fillText(v, 350, 218 + i * 85);
      });
  });

  const back = mk(x => {
    x.fillStyle = '#312e81'; x.fillRect(0, 70, W, 110);
    x.fillStyle = '#1e1b4b'; x.font = '700 34px Arial'; x.textBaseline = 'alphabetic';
    x.fillText('SAMPLE – BACK OF CARD', 50, 260);
    x.font = '24px Arial'; x.fillStyle = '#4338ca';
    x.fillText('Address: 123 Sample Street, Sample City', 50, 320);
    x.fillText('Signature: ______________________', 50, 400);
    x.fillStyle = '#1e1b4b';
    for (let i = 0; i < 70; i++) x.fillRect(50 + i * 13, 470, (i % 3) + 3, 110);
  });

  loadFromURL('front', front);
  loadFromURL('back', back);
}
