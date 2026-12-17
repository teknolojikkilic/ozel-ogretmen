// Geometri soruları için sade SVG çizimleri (renkler arayüzün değişkenlerinden gelir).
const sar = (g, y, ic) => `<svg viewBox="0 0 ${g} ${y}" role="img" aria-label="Soru şekli" class="sekil">${ic}</svg>`;
const yazi = (x, y, t, s = '') => `<text x="${x}" y="${y}" class="sekil-yazi ${s}" text-anchor="middle">${t}</text>`;
const nokta = (x, y) => `<circle cx="${x}" cy="${y}" r="3" class="sekil-nokta"/>`;

// İki paralel doğru ve bir kesen. konum: 'sagust' | 'solust' | 'sagalt' | 'solalt'
function paralel(teta, ust, alt) {
  const r = (teta * Math.PI) / 180, y1 = 55, y2 = 135, ox = 160;
  const dx = (dy) => dy / Math.tan(r);
  const x1 = ox + dx(40), x2 = ox - dx(40);
  const ucUst = [x1 + dx(42), y1 - 42], ucAlt = [x2 - dx(42), y2 + 42];
  const yer = (cx, cy, k, t) => {
    const orta = { sagust: teta / 2, solust: (teta + 180) / 2, solalt: 180 + teta / 2, sagalt: (teta + 540) / 2 }[k] * Math.PI / 180;
    const dar = k === 'sagust' || k === 'solalt';
    const u = dar ? 36 : 27;
    return yazi(cx + Math.cos(orta) * u, cy - Math.sin(orta) * u + 5, t, 'vurgu');
  };
  return sar(320, 190,
    `<line x1="20" y1="${y1}" x2="300" y2="${y1}" class="sekil-cizgi"/><line x1="20" y1="${y2}" x2="300" y2="${y2}" class="sekil-cizgi"/>` +
    `<line x1="${ucUst[0]}" y1="${ucUst[1]}" x2="${ucAlt[0]}" y2="${ucAlt[1]}" class="sekil-cizgi"/>` +
    yazi(308, y1 + 5, 'd') + yazi(308, y2 + 5, 'k') + nokta(x1, y1) + nokta(x2, y2) +
    yer(x1, y1, ust[0], ust[1]) + yer(x2, y2, alt[0], alt[1]));
}
function ucgenAci(a, b, c) {
  return sar(300, 180, `<polygon points="40,150 260,150 120,30" class="sekil-dolu"/>` + yazi(74, 143, a, 'vurgu') + yazi(222, 143, b, 'vurgu') + yazi(124, 66, c, 'vurgu'));
}
function disAci(a, c, dis) {
  return sar(320, 180, `<polygon points="40,150 210,150 110,30" class="sekil-dolu"/><line x1="210" y1="150" x2="305" y2="150" class="sekil-cizgi"/>` + yazi(72, 143, a, 'vurgu') + yazi(113, 66, c, 'vurgu') + yazi(240, 138, dis, 'vurgu'));
}
function paralelkenar(taban, yuk, yan) {
  return sar(320, 175, `<polygon points="40,130 220,130 280,35 100,35" class="sekil-dolu"/><line x1="100" y1="35" x2="100" y2="130" class="sekil-kesik"/><path d="M100 120h10v10" class="sekil-cizgi ince"/>` +
    yazi(130, 155, taban) + yazi(128, 88, yuk) + (yan ? yazi(272, 92, yan) : ''));
}
function ucgenAlan(taban, yuk, yan) {
  return sar(320, 175, `<polygon points="40,130 270,130 120,30" class="sekil-dolu"/><line x1="120" y1="30" x2="120" y2="130" class="sekil-kesik"/><path d="M120 120h10v10" class="sekil-cizgi ince"/>` +
    yazi(155, 155, taban) + yazi(148, 98, yuk) + (yan ? yazi(58, 78, yan) : ''));
}
function cember(etiket, tur) {
  const ic = tur === 'cap' ? `<line x1="40" y1="90" x2="180" y2="90" class="sekil-kesik"/>${yazi(110, 80, etiket)}` : `<line x1="110" y1="90" x2="180" y2="90" class="sekil-kesik"/>${yazi(145, 80, etiket)}`;
  return sar(220, 180, `<circle cx="110" cy="90" r="70" class="sekil-dolu"/>${ic}${nokta(110, 90)}${yazi(110, 112, 'O')}`);
}
function yay(aci, r) {
  const t = (aci * Math.PI) / 180, x = 110 + 70 * Math.cos(t), y = 95 - 70 * Math.sin(t), o = t / 2;
  return sar(240, 190, `<circle cx="110" cy="95" r="70" class="sekil-cizgi bos"/><path d="M180 95 A70 70 0 ${aci > 180 ? 1 : 0} 0 ${x} ${y}" class="sekil-yay"/>` +
    `<line x1="110" y1="95" x2="180" y2="95" class="sekil-cizgi"/><line x1="110" y1="95" x2="${x}" y2="${y}" class="sekil-cizgi"/>${nokta(110, 95)}` +
    yazi(110 + 30 * Math.cos(o), 100 - 30 * Math.sin(o), aci + '°', 'vurgu') + yazi(148, 114, r));
}
module.exports = { paralel, ucgenAci, disAci, paralelkenar, ucgenAlan, cember, yay };
