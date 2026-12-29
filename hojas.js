// The sheets. Each one: what is asked (campos) and how it is drawn from the answers (hacer), always on A4.
(() => {
  'use strict';
  const { Hoja, ancho } = window.PAPEL, AW = 595.28, AH = 841.89, X0 = 42, X1 = 567;
  const MES = 'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' '), DIA = 'dom lun mar mié jue vie sáb'.split(' ');
  const dias = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate(), semana = (a, m, d) => new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  const fiestas = (a, m, com) => (window.FIESTAS || []).filter((f) => f[0].startsWith(`${a}-${String(m).padStart(2, '0')}-`) && (f[2] === '*' || com && f[2].split(' ').includes(com))).map((f) => [+f[0].slice(8), f[1]]);
  const dato = (p, x, x2, y, nombre, valor, n) => { const a = p.t(x, y, nombre, 'm', 9.6, 'l', .25) + 5; p.l(a, y + 2.5, x2, y + 2.5, .5, .35); if (valor) { p.q(a + 2, y - .5, valor, 's', 12.5, x2 - a - 4); } else { p.f(n || nombre, a, y - 10, x2 - a, 13, '', 'l', 10); } };
  // a table: head, n empty rows. cols = [name with | for the second line, width, class]; class: '' to write, '-' nothing to type there, 'l' type from the left
  function tabla(p, x, y, cols, n, rh, hh, o = {}) {
    const W = cols.reduce((a, c) => a + c[1], 0), xs = [x]; cols.forEach((c) => xs.push(xs[xs.length - 1] + c[1])); p.r(x, y, W, hh, .9);
    cols.forEach((c, i) => { const L = c[0].split('|'), z = o.hz || 9; L.forEach((s, k) => p.q(xs[i] + c[1] / 2, y + hh / 2 + z * .34 + (k - (L.length - 1) / 2) * z * 1.05, s, 's', z, c[1] - 3, 'c')); });
    const y0 = y + hh, y1 = y0 + rh * n; if (o.fondo) { o.fondo(xs, y0); }
    for (let i = 1; i < n; i++) { p.l(x, y0 + rh * i, x + W, y0 + rh * i, .4, .55); } for (let i = 1; i < xs.length - 1; i++) { p.l(xs[i], y, xs[i], y1, o.gordas && o.gordas.includes(i) ? 1 : .4, o.gordas && o.gordas.includes(i) ? .1 : .55); }
    p.l(x, y, x + W, y, 1.1, 0); p.l(x, y0, x + W, y0, .8, 0); p.l(x, y1, x + W, y1, 1.1, 0);
    for (let r = 0; r < n; r++) { cols.forEach((c, i) => { if (c[2] !== '-') { p.f(`${o.n || ''}${c[0].replace(/[|-]+/g, ' ')} ${i} ${r + 1}`, xs[i], y0 + rh * r, c[1], rh, '', c[2] === 'l' ? 'l' : 'c', Math.min(9, rh * .55)); } }); }
    return { xs, y0, y1, W };
  }
  // the first column: day, day of the week, grey on Saturday and Sunday, darker on a holiday
  function columnaDias(p, t, a, m, desde, n, rh, F, o = {}) {
    for (let i = 0; i < n; i++) { const d = desde + i, s = semana(a, m, d), f = F.some((q) => q[0] === d), y = t.y0 + rh * i, z = o.z || 11.5, w = t.xs[1] - t.xs[0]; if (o.gris !== false && (f || s === 0 || s === 6)) { p.r(t.xs[0] + .3, y + .3, (o.toda ? t.W : w) - .6, rh - .6, f ? .84 : .92); } const b = y + rh / 2 + z * .35, k = t.xs[0] + z * 1.45; p.t(k, b, d, 'b', z, 'r'); p.t(k + 4, b, DIA[s], 'm', z * .88); if (f) { p.t(t.xs[1] - 3, b, 'fest.', 's', z * .7, 'r'); } }
  }
  const pieFiestas = (F) => F.length ? `Festivos: ${F.map((f) => `${f[0]}, ${f[1]}`).join('; ')}. No están los de tu localidad.` : 'Este mes no tiene festivos, salvo los de tu localidad.';
  const varias = (s) => String(s || '').split('\n').map((q) => q.trim()).filter(Boolean);
  const EMPRESA = { k: 'empresa', q: 'Empresa o nombre', t: 'text', max: 60, ac: 'organization' }, MESES = { k: 'mes', q: 'Mes', t: 'mes' };

  const H = {};
  H.parte = {
    archivo: 'partes de trabajo', campos: [EMPRESA, { k: 'linea', q: 'Teléfono, dirección o NIF', t: 'text', max: 90 }, { k: 'desde', q: 'Primer número', t: 'num', v: 1, min: 1, max: 99999 }, { k: 'cuantos', q: 'Cuántos partes', t: 'paso', v: 10, min: 1, max: 50 }, { k: 'precios', q: 'Precios', t: 'uno', v: 'si', de: [['si', 'Con precios'], ['no', 'Sin precios']] }, { k: 'copias', q: 'Copias', t: 'uno', v: '1', de: [['1', 'Una'], ['2', 'Cliente y empresa']] }],
    hacer(v) {
      const S = [], con = v.precios === 'si', N = Math.max(4, String(v.desde + v.cuantos - 1).length);
      for (let i = 0; i < v.cuantos; i++) { for (const cop of v.copias === '2' ? ['Copia para el cliente', 'Copia para la empresa'] : ['']) {
        const p = new Hoja(AW, AH), W = X1 - X0; let y = 34; p.par = i + 1;
        p.t(X1, y + 8, 'PARTE DE TRABAJO', 's', 12, 'r'); p.t(X1, y + 36, 'N.º ' + String(v.desde + i).padStart(N, '0'), 'b', 27, 'r');
        if (v.empresa) { p.q(X0, y + 26, v.empresa, 'b', 30, 360, 'l', 0, 13); } else { p.l(X0, y + 28, X0 + 340, y + 28, .5, .35); p.f('Empresa', X0, y + 6, 340, 20, '', 'l', 15); }
        if (v.linea) { p.q(X0, y + 43, v.linea, 'm', 11.5, 380, 'l', .15); }
        y += 58; p.l(X0, y, X1, y, 1.1, 0); y += 19;
        dato(p, X0, X0 + 345, y, 'Cliente'); dato(p, X0 + 358, X1, y, 'Fecha'); y += 21; dato(p, X0, X0 + 345, y, 'Dirección'); dato(p, X0 + 358, X1, y, 'Teléfono'); y += 21; dato(p, X0, X0 + 345, y, 'Aparato, vehículo o lugar'); dato(p, X0 + 358, X1, y, 'NIF'); y += 20;
        const bloque = (t, n) => { p.t(X0, y + 10, t, 'b', 13); y += 15; const h = 19 * n; p.f(t, X0, y, W, h, '', 'l', 10, 1); for (let k = 1; k <= n; k++) { p.l(X0, y + 19 * k, X1, y + 19 * k, .4, .55); } p.l(X0, y, X1, y, 1.1, 0); y += h + 9; };
        bloque('Qué pide el cliente', 2); bloque('Trabajo hecho', con ? 6 : 7);
        p.t(X0, y + 10, 'Horas', 'b', 13); y += 15; let t = tabla(p, X0, y, con ? [['Quién', 205, 'l'], ['Entrada', 60], ['Salida', 60], ['Horas', 60], ['Precio hora', 65], ['Importe', 75]] : [['Quién', 285, 'l'], ['Entrada', 80], ['Salida', 80], ['Horas', 80]], 4, 18, 17, { n: 'Horas ', hz: 9.6 }); y = t.y1 + 9;
        p.t(X0, y + 10, 'Material', 'b', 13); y += 15; const nm = con ? 6 : 7; t = tabla(p, X0, y, con ? [['Cantidad', 60], ['Material', 325, 'l'], ['Precio', 65], ['Importe', 75]] : [['Cantidad', 80], ['Material', 445, 'l']], nm, 18, 17, { n: 'Material ', hz: 9.6 }); y = t.y1 + 10;
        const firmaY = 751, xt = X1 - 200;
        if (con) { ['Horas', 'Material', 'Desplazamiento', 'Suma sin IVA', 'IVA ____ %'].forEach((s, k) => { p.t(xt, y + 11 + 16 * k, s, 'm', 10.5); p.f('Total ' + s.replace(/[_%]+/g, ''), X1 - 75, y + 16 * k, 75, 15); p.l(xt, y + 15.5 + 16 * k, X1, y + 15.5 + 16 * k, .4, .55); }); p.r(xt, y + 81, 200, 20, .9); p.t(xt + 4, y + 95, 'Total', 'b', 13.5); p.f('Total', X1 - 75, y + 81, 75, 20, '', 'c', 11); p.l(xt, y + 81, X1, y + 81, .8, 0); p.l(xt, y + 101, X1, y + 101, 1.1, 0); }
        const wo = con ? W - 220 : W, no = Math.max(2, Math.min(5, Math.floor((firmaY - y - 24) / 18))); p.t(X0, y + 10, 'Queda pendiente', 'b', 13); p.f('Queda pendiente', X0, y + 14, wo, 18 * no, '', 'l', 10, 1); for (let k = 1; k <= no; k++) { p.l(X0, y + 14 + 18 * k, X0 + wo, y + 14 + 18 * k, .4, .55); }
        const f2 = (W - 20) / 2; [['Firma del cliente', X0], ['Firma de quien ha hecho el trabajo', X0 + f2 + 20]].forEach(([s, a]) => { p.t(a, firmaY + 9, s, 's', 10.5); p.l(a, firmaY + 50, a + f2, firmaY + 50, .5, .35); }); dato(p, X0, X0 + f2, firmaY + 66, 'Nombre y DNI', '', 'Nombre y DNI del cliente'); dato(p, X0 + f2 + 20, X1, firmaY + 66, 'Nombre', '', 'Nombre del operario'); if (cop) { p.t(AW / 2, AH - 14, cop, 'm', 9.5, 'c', .2); }
        S.push(p);
      } }
      return S;
    },
  };
  H.jornada = {
    archivo: 'registro de jornada', campos: [EMPRESA, { k: 'nif', q: 'NIF de la empresa', t: 'text', max: 20 }, MESES, { k: 'com', q: 'Festivos', t: 'com' }, { k: 'gente', q: 'Trabajadores, uno en cada línea', t: 'lista', nota: 'Sale una hoja para cada uno. Si no escribes a nadie, sale una hoja con el nombre en blanco.' }, { k: 'turno', q: 'Horario', t: 'uno', v: '2', de: [['2', 'Partido'], ['1', 'Seguido']] }],
    hacer(v) {
      const F = fiestas(v.a, v.m, v.com), N = dias(v.a, v.m), G = varias(v.gente).slice(0, 60); if (!G.length) { G.push(''); }
      return G.map((nombre) => {
        const p = new Hoja(AW, AH); let y = 56; p.t(X0, y, `${MES[v.m - 1]} ${v.a}`, 'b', 33); p.t(X1, y - 14, 'REGISTRO DE JORNADA', 's', 12, 'r'); p.t(X1, y, 'entrada, salida y firma de cada día', 'm', 10.5, 'r', .15);
        y += 22; dato(p, X0, X0 + 340, y, 'Trabajador', nombre); dato(p, X0 + 352, X1, y, 'DNI o NIE'); y += 20; dato(p, X0, X0 + 340, y, 'Empresa', v.empresa); dato(p, X0 + 352, X1, y, 'NIF', v.nif, 'NIF de la empresa'); y += 9;
        const cols = v.turno === '2' ? [['Día', 64, '-'], ['Entrada', 46], ['Salida', 46], ['Entrada', 46], ['Salida', 46], ['Pausa', 38], ['Horas|ordinarias', 50], ['Horas extra o|complement.', 58], ['Firma', 131, '-']] : [['Día', 64, '-'], ['Entrada', 60], ['Salida', 60], ['Pausa', 44], ['Horas|ordinarias', 58], ['Horas extra o|complement.', 62], ['Firma', 177, '-']];
        const rh = 18, t = tabla(p, X0, y, cols, N, rh, 27, { gordas: v.turno === '2' ? [1, 3, 5] : [1, 3] }); columnaDias(p, t, v.a, v.m, 1, N, rh, F);
        const c = cols.length - 3; p.r(X0, t.y1 + .5, t.W, 21, .9); p.t(t.xs[c] - 6, t.y1 + 15, 'Total del mes', 's', 11, 'r'); [c, c + 1].forEach((i) => { p.l(t.xs[i], t.y1, t.xs[i], t.y1 + 21.5, .4, .55); p.f('Total ' + cols[i][0].replace('|', ' '), t.xs[i], t.y1, cols[i][1], 21); }); p.l(t.xs[c + 2], t.y1, t.xs[c + 2], t.y1 + 21.5, .4, .55); p.l(X0, t.y1 + 21.5, X1, t.y1 + 21.5, 1.1, 0);
        y = t.y1 + 35; p.q(X0, y, pieFiestas(F), 'm', 9.6, X1 - X0, 'l', .15, 7.5); y = 780; p.t(X0, y, 'Firma de la empresa', 's', 10.5); p.t(X0 + 275, y, 'Firma del trabajador', 's', 10.5); p.l(X0, y + 34, X0 + 250, y + 34, .5, .35); p.l(X0 + 275, y + 34, X1, y + 34, .5, .35);
        return p;
      });
    },
  };
  H.tension = {
    archivo: 'tension arterial', campos: [{ k: 'nombre', q: 'Nombre', t: 'text', max: 60, ac: 'name' }, MESES, { k: 'veces', q: 'Cuándo te la tomas', t: 'uno', v: '2', de: [['2', 'Mañana y noche'], ['1', 'Una vez al día']] }, { k: 'letra', q: 'Letra', t: 'uno', v: 'n', de: [['n', 'Normal, 1 hoja'], ['g', 'Grande, 2 hojas']] }],
    hacer(v) {
      const N = dias(v.a, v.m), g = v.letra === 'g', T = g ? [[1, 16], [17, N - 16]] : [[1, N]];
      return T.map(([desde, n], i) => {
        const p = new Hoja(AW, AH); let y = 56; p.t(X0, y, `${MES[v.m - 1]} ${v.a}`, 'b', 33); p.t(X1, y - 14, 'TENSIÓN ARTERIAL', 's', 12, 'r'); if (g) { p.t(X1, y, `hoja ${i + 1} de 2`, 'm', 11, 'r', .15); }
        y += 24; dato(p, X0, X1, y, 'Nombre', v.nombre); y += 10; const dos = v.veces === '2', z = g ? 13 : 10.5, parte = (k) => [['Hora', 46], ['Alta', 47], ['Baja', 47], ['Pulso', 45]].map((c) => [c[0], c[1], k]);
        const cols = dos ? [['Día', 62, '-'], ...parte(), ...parte(), ['Notas', 93, 'l']] : [['Día', 70, '-'], ['Hora', 70], ['Alta', 80], ['Baja', 80], ['Pulso', 70], ['Notas', 155, 'l']], rh = g ? 40 : 20.4;
        if (dos) { p.r(X0, y, X1 - X0, 20, .9); p.t(X0 + 62 + 92.5, y + 14.5, 'Mañana', 'b', 13, 'c'); p.t(X0 + 62 + 277.5, y + 14.5, 'Noche', 'b', 13, 'c'); p.l(X0, y, X1, y, 1.1, 0); y += 20; }
        const t = tabla(p, X0, y, cols, n, rh, g ? 24 : 20, { hz: z, gordas: dos ? [1, 5, 9] : [1, 5] }); columnaDias(p, t, v.a, v.m, desde, n, rh, [], { z: g ? 17 : 12.5, gris: false }); y = t.y1 + 17;
        p.t(X0, y, 'Alta es la sistólica, que en el aparato pone SYS. Baja es la diastólica, que pone DIA.', 'm', g ? 12.5 : 10.5, 'l', .1); return p;
      });
    },
  };
  H.cuentas = {
    archivo: 'ingresos y gastos', campos: [{ ...EMPRESA, q: 'Nombre o empresa' }, { k: 'nif', q: 'NIF', t: 'text', max: 20 }, MESES, { k: 'act', q: 'Actividad', t: 'text', max: 60 }, { k: 'ing', q: 'Hojas de ingresos', t: 'paso', v: 1, min: 0, max: 5 }, { k: 'gas', q: 'Hojas de gastos', t: 'paso', v: 1, min: 0, max: 5 }],
    hacer(v) {
      const S = [], I = [['N.º de factura|y serie', 78, 'l'], ['Fecha', 40], ['Fecha trabajo|si es otra', 50], ['Cliente', 160, 'l'], ['NIF', 70], ['Con-|cepto', 34], ['Base o|importe', 74], ['% de|IVA', 28], ['Cuota|de IVA', 62], ['% de|ret.', 28], ['Retención|que te hacen', 60], ['Total|factura', 78]], G = [['N.º', 28], ['Fecha', 38], ['Fecha trabajo|si es otra', 48], ['N.º de|factura', 66, 'l'], ['Proveedor', 140, 'l'], ['NIF', 66], ['Con-|cepto', 34], ['Base o|importe', 66], ['% de|IVA', 26], ['Cuota|de IVA', 56], ['IVA que te|deduces', 56], ['Gasto para|la renta', 62], ['% de|ret.', 26], ['Retención|que haces', 50]];
      for (const [cols, tot, n, nom, k] of [[I, [6, 8, 10, 11], v.ing, 'Ingresos y facturas emitidas', 6], [G, [7, 9, 10, 11, 13], v.gas, 'Gastos y facturas recibidas', 7]]) { for (let i = 0; i < n; i++) {
        const p = new Hoja(AH, AW), x = 40; let y = 50; const a = p.t(x, y, `${MES[v.m - 1]} ${v.a}`, 'b', 30); p.t(a + 14, y, nom, 's', 18); p.t(x + 762, y - 12, 'LIBRO REGISTRO', 's', 11, 'r'); if (n > 1) { p.t(x + 762, y + 1, `hoja ${i + 1} de ${n}`, 'm', 10.5, 'r', .15); }
        y += 21; dato(p, x, x + 300, y, 'Nombre', v.empresa); dato(p, x + 312, x + 452, y, 'NIF', v.nif); dato(p, x + 464, x + 762, y, 'Actividad', v.act); y += 11;
        const t = tabla(p, x, y, cols, 24, 18, 27); p.r(x, t.y1 + .5, t.W, 20, .9); p.t(t.xs[k] - 6, t.y1 + 14.5, 'Suma de esta hoja', 's', 11, 'r'); for (let q = k; q < cols.length; q++) { p.l(t.xs[q], t.y1, t.xs[q], t.y1 + 20.5, .4, .55); if (tot.includes(q)) { p.f('Suma ' + cols[q][0].replace('|', ' '), t.xs[q], t.y1, cols[q][1], 20); } } p.l(x, t.y1 + 20.5, x + t.W, t.y1 + 20.5, 1.1, 0); S.push(p);
      } }
      return S;
    },
  };
  H.frio = {
    archivo: 'temperaturas', campos: [{ ...EMPRESA, q: 'Bar, tienda o empresa' }, MESES, { k: 'aparatos', q: 'Neveras y congeladores, con su máximo', t: 'aparatos', v: [['Nevera', '4'], ['Congelador', '-18']], nota: 'Hasta ocho en la misma hoja.' }, { k: 'veces', q: 'Cuándo se mira', t: 'uno', v: '2', de: [['2', 'Mañana y tarde'], ['1', 'Una vez al día']] }],
    hacer(v) {
      const N = dias(v.a, v.m), A = v.aparatos.filter((a) => a[0].trim() || a[1].trim()).slice(0, 8), p = new Hoja(AW, AH); if (!A.length) { A.push(['', '']); } let y = 56; p.t(X0, y, `${MES[v.m - 1]} ${v.a}`, 'b', 33); p.t(X1, y - 14, 'TEMPERATURA DE NEVERAS Y CONGELADORES', 's', 12, 'r'); p.t(X1, y, 'en grados centígrados', 'm', 10.5, 'r', .15); y += 22; dato(p, X0, X1, y, 'Empresa', v.empresa); y += 10;
      const dos = v.veces === '2', WD = 56, WI = dos ? 60 : 52, w = (X1 - X0 - WD - WI) / A.length, dosLineas = (s) => { const q = s.trim().split(/\s+/); if (q.length < 2 || ancho(s, 'b', 10.5) <= w - 5) { return [s]; } let m = null; for (let i = 1; i < q.length; i++) { const L = [q.slice(0, i).join(' '), q.slice(i).join(' ')], a = Math.max(ancho(L[0], 'b', 10), ancho(L[1], 'b', 10)); if (!m || a < m[1]) { m = [L, a]; } } return m[0]; }, NOM = A.map((a) => dosLineas(a[0] || 'Aparato')), alto = NOM.some((n) => n.length > 1), hz = alto ? 41 : 31; p.r(X0, y, X1 - X0, hz, .9); p.l(X0, y, X1, y, 1.1, 0);
      A.forEach((a, i) => { const m = X0 + WD + w * (i + .5); const n = NOM[i]; if (n.length > 1) { p.q(m, y + 13, n[0], 'b', 10.5, w - 5, 'c', 0, 6.5); p.q(m, y + 24, n[1], 'b', 10.5, w - 5, 'c', 0, 6.5); } else { p.q(m, y + (alto ? 20 : 14), n[0], 'b', 12.5, w - 5, 'c', 0, 6.5); } p.q(m, y + (alto ? 36 : 26), a[1].trim() ? `máximo ${a[1].trim().replace('-', '−')} °C` : 'máximo ____ °C', 'm', 10, w - 5, 'c', 0, 6); }); p.t(X0 + WD + w * A.length + WI / 2, y + 19, 'Iniciales', 'b', 11.5, 'c'); y += hz;
      const cols = [['Día', WD, '-']], gordas = [1]; A.forEach((a) => { if (dos) { cols.push(['mañana', w / 2], ['tarde', w / 2]); } else { cols.push(['', w]); } gordas.push(cols.length); }); if (dos) { cols.push(['mañana', WI / 2], ['tarde', WI / 2]); } else { cols.push(['', WI]); }
      const rh = 17.6, t = tabla(p, X0, y, cols, N, rh, dos ? 15 : 14, { gordas, n: 'Aparato ' }); columnaDias(p, t, v.a, v.m, 1, N, rh, fiestas(v.a, v.m, ''), { z: 11, gris: false }); y = t.y1 + 17;
      p.t(X0, y, 'Cuando una temperatura pasa del máximo', 'b', 12.5); const f = tabla(p, X0, y + 6, [['Día', 40], ['Aparato', 110, 'l'], ['Qué se ha hecho con la comida y con el aparato', 315, 'l'], ['Iniciales', 60]], Math.floor((AH - 24 - y - 21) / 17), 17, 15, { n: 'Pasa ' }); return f && [p];
    },
  };
  window.HOJAS = { H, MES, dias, fiestas };
})();
