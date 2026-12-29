// A sheet of paper made of three things: letters, lines and boxes. The same sheet is drawn on the page (SVG) and in the file (PDF). Points of 1/72 inch, from the top left corner.
(() => {
  'use strict';
  const L = window.LETRA, ALTO = { 8364: 128, 8218: 130, 402: 131, 8222: 132, 8230: 133, 8224: 134, 8225: 135, 710: 136, 8240: 137, 352: 138, 8249: 139, 338: 140, 381: 142, 8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8211: 150, 8212: 151, 732: 152, 8482: 153, 353: 154, 8250: 155, 339: 156, 382: 158, 376: 159 };
  const RARAS = { 'ł': 'l', 'Ł': 'L', 'đ': 'd', 'Đ': 'D', 'ı': 'i', '−': '-', 'ħ': 'h' };
  const uno = (ch) => { const c = ch.codePointAt(0); return c >= 32 && c < 127 || c > 160 && c < 256 ? c : c === 160 || c === 9 ? 32 : ALTO[c] || 0; };
  // the letters that these fonts have; the others lose their accent, and what is left over is not written
  const bytes = (s) => { const o = []; for (const ch of String(s).normalize('NFC')) { const c = uno(ch); if (c) { o.push(c); continue; } for (const x of (RARAS[ch] || ch).normalize('NFD')) { const d = uno(x); if (d) { o.push(d); } } } return o; };
  const ATRAS = {}; for (const k in ALTO) { ATRAS[ALTO[k]] = +k; }
  const limpio = (s) => bytes(s).map((b) => String.fromCodePoint(ATRAS[b] || b)).join('');
  const ancho = (s, f, z) => bytes(s).reduce((a, b) => a + L[f].w[b - 32], 0) * z / 1000;
  const r2 = (v) => +v.toFixed(2);
  class Hoja {
    constructor(w, h) { this.w = w; this.h = h; this.o = []; this.c = []; }
    t(x, y, s, f = 'm', z = 10, al = 'l', g = 0) { s = limpio(s); if (s.trim()) { this.o.push(['t', x, y, s, f, z, al, g]); } return x + ancho(s, f, z); }
    // letters that get smaller until they fit in w; past the smallest size they are cut
    q(x, y, s, f, z, w, al, g, min = 6) { s = limpio(s); while (z > min && ancho(s, f, z) > w) { z -= .25; } if (ancho(s, f, z) > w) { while (s && ancho(s + '…', f, z) > w) { s = s.slice(0, -1); } s = s.trimEnd() + '…'; } return this.t(x, y, s, f, z, al, g); }
    l(x, y, x2, y2, w = .5, g = .45) { this.o.push(['l', x, y, x2, y2, w, g]); }
    r(x, y, w, h, g) { this.o.push(['r', x, y, w, h, g]); }
    // the same sheet k times bigger (A3 is A4 by the square root of 2)
    escala(k) { this.w = r2(this.w * k); this.h = r2(this.h * k); const N = { t: [1, 2, 5], l: [1, 2, 3, 4, 5], r: [1, 2, 3, 4] }; this.o.forEach((a) => N[a[0]].forEach((i) => { a[i] = +(a[i] * k).toFixed(3); })); this.c.forEach((a) => [1, 2, 3, 4, 7].forEach((i) => { a[i] = +(a[i] * k).toFixed(2); })); return this; }
    // a place to type in the PDF
    f(n, x, y, w, h, v = '', al = 'c', z = 9, m = 0) { this.c.push([n, x, y, w, h, v, al, z, m]); }
  }
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), gris = (g) => { const [a, b, c] = (Array.isArray(g) ? g : [g, g, g]).map((x) => Math.round(x * 255)); return `rgb(${a},${b},${c})`; };
  const PESO = { b: 700, s: 600, m: 500 }, ANCLA = { l: 'start', c: 'middle', r: 'end' };
  function svg(p, nombre) {
    let s = '';
    for (const a of p.o) {
      if (a[0] === 'r') { s += `<rect x="${r2(a[1])}" y="${r2(a[2])}" width="${r2(a[3])}" height="${r2(a[4])}" fill="${gris(a[5])}"/>`; }
      else if (a[0] === 'l') { s += `<path d="M${r2(a[1])} ${r2(a[2])}L${r2(a[3])} ${r2(a[4])}" stroke="${gris(a[6])}" stroke-width="${a[5]}"/>`; }
      else { s += `<text x="${r2(a[1])}" y="${r2(a[2])}" font-weight="${PESO[a[4]]}" font-size="${r2(a[5])}"${a[6] === 'l' ? '' : ` text-anchor="${ANCLA[a[6]]}"`}${a[7] ? ` fill="${gris(a[7])}"` : ''}>${esc(a[3])}</text>`; }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.w} ${p.h}" font-family="Barlow Condensed" role="img" aria-label="${esc(nombre)}">${s}</svg>`;
  }
  // ---- the file
  const tinta = (g, op) => Array.isArray(g) ? g.map(r2).join(' ') + (op === 'g' ? ' rg' : ' RG') : `${r2(g)} ${op}`;
  const ltn = (s) => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) { u[i] = s.charCodeAt(i); } return u; };
  const cad = (s) => '(' + bytes(s).map((b) => b === 40 || b === 41 || b === 92 ? '\\' + String.fromCharCode(b) : String.fromCharCode(b)).join('') + ')';
  const u16 = (s) => { let o = '<FEFF'; for (let i = 0; i < s.length; i++) { o += s.charCodeAt(i).toString(16).padStart(4, '0'); } return o + '>'; };
  async function chico(u) { if (!window.CompressionStream) { return null; } try { return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); } catch (e) { return null; } }
  let LETRAS;
  async function pdf(hojas, titulo, base) {
    LETRAS = LETRAS || Promise.all(['b', 's', 'm'].map((k) => fetch(base + k + '.ttf').then((r) => { if (!r.ok) { throw new Error('font'); } return r.arrayBuffer(); }).then((b) => new Uint8Array(b)))); let F; try { F = await LETRAS; } catch (e) { LETRAS = null; throw e; }
    const O = [], pon = (x) => O.push(x), hueco = () => O.push(null);   // object n is O[n - 1]
    const flujo = async (u, mas = '') => { const z = await chico(u), d = z || u; return pon([ltn(`<<${mas}/Length ${d.length}${z ? '/Filter/FlateDecode' : ''}>>stream\n`), d, ltn('\nendstream')]); };
    const cat = hueco(), pags = hueco(), fon = {};
    for (const [i, k] of ['b', 's', 'm'].entries()) {
      const m = L[k], ff = await flujo(F[i], `/Length1 ${F[i].length}`), n = 'HOJAS' + 'ABC'[i] + '+' + m.name;
      const d = pon(`<</Type/FontDescriptor/FontName/${n}/Flags 32/FontBBox[${m.box.join(' ')}]/ItalicAngle 0/Ascent ${m.up}/Descent ${m.dn}/CapHeight ${m.cap}/StemV ${[140, 115, 90][i]}/FontFile2 ${ff} 0 R>>`);
      fon[k] = pon(`<</Type/Font/Subtype/TrueType/BaseFont/${n}/FirstChar 32/LastChar 255/Widths[${m.w.join(' ')}]/Encoding/WinAnsiEncoding/FontDescriptor ${d} 0 R>>`);
    }
    const helv = pon('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'), KID = [], CAMPOS = [], GRUPO = new Map();
    for (const [i, p] of hojas.entries()) {
      let s = ''; const y = (v) => r2(p.h - v);
      for (const a of p.o) {
        if (a[0] === 'r') { s += `${tinta(a[5], 'g')} ${r2(a[1])} ${y(a[2] + a[4])} ${r2(a[3])} ${r2(a[4])} re f\n`; }
        else if (a[0] === 'l') { s += `${tinta(a[6], 'G')} ${a[5]} w ${r2(a[1])} ${y(a[2])} m ${r2(a[3])} ${y(a[4])} l S\n`; }
        else { const w = a[6] === 'l' ? 0 : ancho(a[3], a[4], a[5]) * (a[6] === 'c' ? .5 : 1); s += `${tinta(a[7], 'g')} BT /${a[4]} ${r2(a[5])} Tf ${r2(a[1] - w)} ${y(a[2])} Td ${cad(a[3])} Tj ET\n`; }
      }
      const con = await flujo(ltn(s)), pg = hueco(), an = p.c.map(([n, x, yy, w, h, v, al, z, m]) => {
        const id = `${p.par === undefined ? i + 1 : 'par ' + p.par} ${n}`.replace(/\./g, ''), k = pon(''), g = GRUPO.get(id) || GRUPO.set(id, { k: [], tx: `/FT/Tx/T${cad(id)}/DA(/Helv ${z} Tf 0 g)/Q ${{ l: 0, c: 1, r: 2 }[al]}${m ? '/Ff 4096' : ''}${v ? `/V${u16(v)}` : ''}` }).get(id);
        g.k.push([k, `/Type/Annot/Subtype/Widget/F 4/P ${pg} 0 R/Rect[${r2(x + .6)} ${y(yy + h - .6)} ${r2(x + w - .6)} ${y(yy + .6)}]/MK<<>>`]); return k;
      });
      KID.push(pg);
      O[pg - 1] = `<</Type/Page/Parent ${pags} 0 R/MediaBox[0 0 ${p.w} ${p.h}]/Contents ${con} 0 R/Resources<</Font<<${['b', 's', 'm'].map((k) => `/${k} ${fon[k]} 0 R`).join('')}>>>>${an.length ? `/Annots[${an.map((n) => n + ' 0 R').join(' ')}]` : ''}>>`;
    }
    // the same box on the two copies of one sheet is one field: what is written in one appears in the other
    for (const g of GRUPO.values()) { if (g.k.length === 1) { O[g.k[0][0] - 1] = `<<${g.k[0][1]}${g.tx}>>`; CAMPOS.push(g.k[0][0]); } else { const f = pon(`<<${g.tx}/Kids[${g.k.map((q) => q[0] + ' 0 R').join(' ')}]>>`); g.k.forEach(([n, t]) => { O[n - 1] = `<<${t}/Parent ${f} 0 R>>`; }); CAMPOS.push(f); } }
    O[pags - 1] = `<</Type/Pages/Count ${KID.length}/Kids[${KID.map((n) => n + ' 0 R').join(' ')}]>>`;
    const ac = pon(`<</Fields[${CAMPOS.map((n) => n + ' 0 R').join(' ')}]/NeedAppearances true/DR<</Font<</Helv ${helv} 0 R>>>>/DA(/Helv 9 Tf 0 g)>>`), inf = pon(`<</Title${u16(titulo)}>>`);
    O[cat - 1] = `<</Type/Catalog/Pages ${pags} 0 R/AcroForm ${ac} 0 R/Lang(es-ES)/ViewerPreferences<</DisplayDocTitle true>>>>`;
    const T = [ltn('%PDF-1.7\n%\xe2\xe3\xcf\xd3\n')], pos = []; let n = T[0].length; const suma = (u) => { T.push(u); n += u.length; };
    O.forEach((o, i) => { pos.push(n); suma(ltn(`${i + 1} 0 obj\n`)); (Array.isArray(o) ? o : [ltn(o)]).forEach(suma); suma(ltn('\nendobj\n')); });
    const x = n; suma(ltn(`xref\n0 ${O.length + 1}\n0000000000 65535 f \n${pos.map((v) => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${O.length + 1}/Root ${cat} 0 R/Info ${inf} 0 R>>\nstartxref\n${x}\n%%EOF\n`));
    return new Blob(T, { type: 'application/pdf' });
  }
  window.PAPEL = { Hoja, svg, pdf, ancho };
})();
