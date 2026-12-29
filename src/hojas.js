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
  // a row of lines to write on, one box in the PDF
  const lineas = (p, x, y, w, n, h, nombre) => { p.f(nombre, x, y, w, h * n, '', 'l', 10, 1); for (let k = 1; k <= n; k++) { p.l(x, y + h * k, x + w, y + h * k, .4, .55); } return y + h * n; };
  const cuadro = (p, x, y, s, texto, nombre, z = 10.5) => { p.l(x, y, x + s, y, .8, 0); p.l(x, y + s, x + s, y + s, .8, 0); p.l(x, y, x, y + s, .8, 0); p.l(x + s, y, x + s, y + s, .8, 0); p.f(nombre || texto, x, y, s, s, '', 'c', s * .7); return texto ? p.t(x + s + 4, y + s / 2 + z * .35, texto, 'm', z) : x + s; };
  H.incid = {
    archivo: 'libro de incidencias', campos: [{ k: 'lugar', q: 'Empresa, edificio o lugar', t: 'text', max: 60, ac: 'organization' }, { k: 'forma', q: 'Cómo son las hojas', t: 'uno', v: 'v', de: [['v', 'Varias incidencias'], ['u', 'Una por hoja']] }, { k: 'desde', q: 'Primera hoja', t: 'num', v: 1, min: 1, max: 99999 }, { k: 'cuantos', q: 'Cuántas hojas', t: 'paso', v: 20, min: 1, max: 60 }],
    hacer(v) {
      const S = [], fin = v.desde + v.cuantos - 1;
      if (v.desde === 1) {
        const p = new Hoja(AW, AH); p.t(X0 - 2, 118, 'Libro de incidencias', 'b', 66); if (v.lugar) { p.q(X0, 168, v.lugar, 's', 32, X1 - X0, 'l', 0, 14); } else { p.l(X0, 170, X1, 170, .8, .2); p.f('Lugar', X0, 142, X1 - X0, 26, '', 'l', 20); }
        p.l(X0, 200, X1, 200, 1.1, 0); let y = 238; for (const [a, b] of [['Abierto el', 'Cerrado el'], ['Lo guarda', 'Teléfono']]) { dato(p, X0, X0 + 252, y, a); dato(p, X0 + 272, X1, y, b); y += 30; }
        y += 16; p.t(X0, y, v.cuantos > 1 ? `Hojas numeradas de la 1 a la ${fin}` : 'Hoja numerada: 1', 'b', 20); y += 34; p.t(X0, y, 'A quién se avisa', 'b', 16); const t = tabla(p, X0, y + 8, [['Para qué', 200, 'l'], ['Nombre', 195, 'l'], ['Teléfono', 130]], 9, 27, 20, { n: 'Aviso ', hz: 11 }); p.t(t.xs[0] + 6, t.y0 + 18, 'Emergencias', 'm', 12); p.t(t.xs[2] + 65, t.y0 + 18, '112', 'b', 14, 'c'); p.c = p.c.filter((c) => !/ (0|2) 1$/.test(c[0])); S.push(p);
      }
      for (let i = 0; i < v.cuantos; i++) {
        const p = new Hoja(AW, AH), W = X1 - X0; p.q(X0, 52, v.lugar || 'Incidencias', 'b', 24, 330, 'l', 0, 12); p.t(X1, 42, 'LIBRO DE INCIDENCIAS', 's', 12, 'r'); p.t(X1, 58, `hoja ${v.desde + i}`, 'b', 15, 'r');
        if (v.forma === 'v') { tabla(p, X0, 72, [['Día', 46], ['Hora', 40], ['Qué ha pasado y dónde', 178, 'l'], ['Qué se ha hecho', 140, 'l'], ['Quién lo|apunta', 66], ['Resuelto|el día', 55]], 15, 47, 26, { hz: 10 }); }
        else {
          let y = 88; p.l(X0, 70, X1, 70, 1.1, 0); dato(p, X0, X0 + 150, y + 4, 'Día'); dato(p, X0 + 164, X0 + 290, y + 4, 'Hora'); dato(p, X0 + 304, X1, y + 4, 'Lugar'); y += 28; dato(p, X0, X0 + 290, y, 'Quién avisa'); dato(p, X0 + 304, X1, y, 'Teléfono'); y += 24;
          for (const [t, n] of [['Qué ha pasado', 8], ['Personas o cosas afectadas', 3], ['Qué se ha hecho', 6], ['A quién se ha avisado, y a qué hora', 3], ['Qué queda pendiente', 3]]) { p.t(X0, y, t, 'b', 13); p.l(X0, y + 5, X1, y + 5, 1.1, 0); y = lineas(p, X0, y + 5, W, n, 20, t) + 21; }
          y += 2; dato(p, X0, X0 + 200, y, 'Resuelto el día'); p.t(X0, 752, 'Firma de quien lo apunta', 's', 10.5); p.t(X0 + 275, 752, 'Firma de quien lo recibe', 's', 10.5); p.l(X0, 806, X0 + 250, 806, .5, .35); p.l(X0 + 275, 806, X1, 806, .5, .35);
        }
        S.push(p);
      }
      return S;
    },
  };
  H.migrana = {
    archivo: 'diario de migrañas', campos: [{ k: 'nombre', q: 'Nombre', t: 'text', max: 60, ac: 'name' }, { ...MESES, q: 'Primer mes' }, { k: 'meses', q: 'Cuántos meses', t: 'paso', v: 3, min: 1, max: 12 }, { k: 'regla', q: 'Columna para la regla', t: 'uno', v: 'n', de: [['n', 'No'], ['s', 'Sí']] }],
    hacer(v) {
      return Array.from({ length: v.meses }, (_, i) => {
        const q = new Date(Date.UTC(v.a, v.m - 1 + i, 1)), a = q.getUTCFullYear(), m = q.getUTCMonth() + 1, N = dias(a, m), p = new Hoja(AW, AH), r = v.regla === 's'; let y = 56; p.t(X0, y, `${MES[m - 1]} ${a}`, 'b', 33); p.t(X1, y - 14, 'DIARIO DE MIGRAÑAS', 's', 12, 'r');
        y += 24; dato(p, X0, X1, y, 'Nombre', v.nombre); y += 10; p.r(X0, y, X1 - X0, 19, .9); p.l(X0, y, X1, y, 1.1, 0); p.t(X0 + 58 + 57, y + 14, 'Cuándo ha dolido', 'b', 11.5, 'c'); y += 19;
        const cols = [['Día', 58, '-'], ['mañana', 38], ['tarde', 38], ['noche', 38], ['Fuerza,|de 0 a 10', 48], ['Horas|que dura', 44], ['Qué he tomado|y cuánto', r ? 104 : 118, 'l'], ['¿Ha|aliviado?', 42], ...(r ? [['Regla', 34]] : []), ['Qué más he notado', r ? 81 : 101, 'l']];
        const rh = 19.8, t = tabla(p, X0, y, cols, N, rh, 27, { hz: 10, gordas: [1, 4, 6, 8] }); columnaDias(p, t, a, m, 1, N, rh, [], { z: 12.5, gris: false }); y = t.y1 + 26;
        dato(p, X0, X0 + 160, y, 'Días con dolor'); dato(p, X0 + 180, X1, y, 'Días en que he tomado algo para el dolor'); return p;
      });
    },
  };
  H.acta = {
    archivo: 'acta de la junta', campos: [{ k: 'tipo', q: 'De quién es la junta', t: 'uno', v: 'c', de: [['c', 'Comunidad de vecinos'], ['a', 'Asociación']] }, { k: 'nombre', q: 'Nombre de la comunidad o asociación', t: 'text', max: 80, ac: 'off' }, { k: 'clase', q: 'Junta', t: 'uno', v: 'o', de: [['o', 'Ordinaria'], ['e', 'Extraordinaria']] }, { k: 'fecha', q: 'Día', t: 'text', max: 30 }, { k: 'sitio', q: 'Lugar', t: 'text', max: 60 }, { k: 'puntos', q: 'Orden del día, un punto en cada línea', t: 'lista', ph: 'Aprobar las cuentas de 2026\nArreglar el tejado\nRuegos y preguntas', nota: 'Cada punto sale con sitio para escribir lo que se decide y los votos.' }, { k: 'gente', q: 'Quiénes la forman, uno en cada línea', t: 'lista', ph: '1.º A, Ana López, 12,5\n1.º B, Marcos Vidal, 12,5', nota: 'En una comunidad: el piso, el nombre y la cuota, con comas. Puedes pegarlo de una hoja de cálculo.' }],
    // as few pages as possible, and then as many lines as fit in them
    hacer(v) { let m = null; for (let n = 4; n <= 9; n++) { const S = this.monta(v, n); if (!m || S.length <= m.length) { m = S; } else { break; } } return m; },
    monta(v, LIN) {
      const S = [], com = v.tipo === 'c', J = com ? 'junta' : 'asamblea', W = X1 - X0, FIN = AH - 52; let p, y;
      const nueva = () => { p = new Hoja(AW, AH); S.push(p); if (S.length === 1) { y = 40; return; } p.q(X0, 44, `${v.nombre || (com ? 'Comunidad de propietarios' : 'Asociación')}${v.fecha ? ', ' + v.fecha : ''}`, 's', 12, 360, 'l', 0, 8); p.t(X1, 44, `ACTA DE LA ${J.toUpperCase()}`, 's', 12, 'r'); p.l(X0, 51, X1, 51, .8, 0); y = 70; };
      const cabe = (h) => { if (y + h > FIN) { nueva(); } };
      nueva(); p.t(X1, y + 8, `${J.toUpperCase()} ${v.clase === 'o' ? 'ORDINARIA' : 'EXTRAORDINARIA'}`, 's', 12, 'r'); p.t(X0, y + 24, `Acta de la ${J}`, 'b', 34); y += 50; dato(p, X0, X1, y, com ? 'Comunidad' : 'Asociación', v.nombre); y += 22;
      dato(p, X0, X0 + 170, y, 'Día', v.fecha); dato(p, X0 + 184, X1, y, 'Lugar', v.sitio); y += 22; dato(p, X0, X0 + 170, y, 'Empieza a las'); let a = p.t(X0 + 184, y, 'En', 'm', 10.5) + 8; a = cuadro(p, a, y - 9, 11, 'primera convocatoria', 'Primera convocatoria') + 12; cuadro(p, a, y - 9, 11, 'segunda convocatoria', 'Segunda convocatoria'); y += 22; dato(p, X0, X1, y, `Convoca la ${J}`); y += 22; dato(p, X0, X0 + 255, y, 'Preside'); dato(p, X0 + 270, X1, y, 'Hace de secretario'); y += 26;
      // who they are: flat, name and share. The share is the number at the end
      const G = varias(v.gente).slice(0, 200).map((s) => { let c = ''; const k = s.match(/^(.*?)[,;\t ]+(\d{1,3}(?:[.,]\d+)?)\s*%?$/); if (com && k && (/[,;\t]/.test(k[1]) || /[.,%]/.test(s.slice(k[1].length)))) { s = k[1]; c = k[2].replace('.', ','); } const q = com ? s.match(/^([^,;\t]+)[,;\t]\s*(.+)$/) : null; return q ? [q[1].trim(), q[2].trim(), c] : ['', s.trim(), c]; }), cu = G.filter((g) => g[2]).map((g) => +g[2].replace(',', '.')), blanco = !G.length; while (blanco && G.length < 10) { G.push(['', '', '']); }
      const cols = com ? [['Piso', 60, 'l'], ['Propietario', 190, 'l'], ['Cuota %', 50], ['Está', 40], ['Lo representa', 185, 'l']] : [['Nombre', 270, 'l'], ['Está', 45], ['Lo representa', 210, 'l']]; let k = 0;
      while (k < G.length) {
        cabe(90); if (!k) { p.t(X0, y + 4, 'Quién ha venido', 'b', 14); y += 11; } const n = Math.min(G.length - k, Math.floor((FIN - y - 18) / 18)), t = tabla(p, X0, y, cols, n, 18, 17, { hz: 10, n: `Lista ${k} ` });
        const quita = new Set(); for (let i = 0; i < n; i++) { const g = com ? G[k + i] : [G[k + i][1]], b = t.y0 + 18 * i + 13; g.forEach((s, c) => { if (s) { if (c === 2) { p.t(t.xs[c + 1] - 8, b, s, 'm', 11, 'r'); } else { p.q(t.xs[c] + 4, b, s, 'm', 11, cols[c][1] - 7); } quita.add(` ${c} ${i + 1}`); } }); } p.c = p.c.filter((c) => !c[0].startsWith(`Lista ${k} `) || ![...quita].some((s) => c[0].endsWith(s))); k += n; y = t.y1 + 18;
      }
      cabe(30); const suma = Math.round(cu.reduce((s, x) => s + x, 0) * 1000) / 1000 ; a = p.t(X0, y, 'Están o los representan', 's', 11) + 5; p.l(a, y + 2, a + 34, y + 2, .5, .35); p.f('Cuántos están', a, y - 11, 34, 13); a = p.t(a + 38, y, com ? 'propietarios, que suman' : 'personas', 'm', 11) + 5; if (com) { p.l(a, y + 2, a + 40, y + 2, .5, .35); p.f('Cuánto suman', a, y - 11, 40, 13); p.t(a + 43, y, '% de las cuotas', 'm', 11); if (cu.length) { p.t(X1, y, `Todas las cuotas de la lista suman ${String(suma).replace('.', ',')} %`, 'm', 10, 'r', .15); } } y += 24;
      let P = varias(v.puntos).slice(0, 40).map((s) => s.replace(/^\d+\s*[.)ºª-]+\s*/, '')); if (!P.length) { P = ['', '', '', '']; } if (!P.some((s) => /ruegos|preguntas/i.test(s))) { P.push('Ruegos y preguntas'); }
      P.forEach((s, i) => {
        const libre = /ruegos|preguntas/i.test(s), n = libre ? LIN - 1 : LIN; cabe(26 + n * 18 + (libre ? 12 : 42)); p.r(X0, y, W, 20, .9); p.l(X0, y, X1, y, 1.1, 0); const x = p.t(X0 + 5, y + 14.5, `${i + 1}.`, 'b', 13) + 5; if (s) { p.q(x, y + 14.5, s, 'b', 13, W - 40); } else { p.f(`Punto ${i + 1}`, x, y + 2, W - 40, 17, '', 'l', 11); }
        y = lineas(p, X0, y + 20, W, n, 18, `Qué se decide ${i + 1}`) + 16; if (!libre) { let b = X0; for (const t of ['A favor', 'En contra', 'No votan']) { b = p.t(b, y, t, 's', 10.5) + 4; p.l(b, y + 2, b + 24, y + 2, .5, .35); p.f(`${t} ${i + 1}`, b, y - 11, 24, 13); b += 27; if (com) { b = p.t(b, y, 'con', 'm', 10) + 3; p.l(b, y + 2, b + 30, y + 2, .5, .35); p.f(`${t} cuota ${i + 1}`, b, y - 11, 30, 13); b = p.t(b + 32, y, '%', 'm', 10); } b += 13; } b = X1 - 106; b = p.t(b, y, 'Aprobado', 's', 10.5) + 6; b = cuadro(p, b, y - 9, 11, 'sí', `Aprobado sí ${i + 1}`) + 8; cuadro(p, b, y - 9, 11, 'no', `Aprobado no ${i + 1}`); y += 16; } else { y -= 2; }
      });
      cabe(98); y += 6; dato(p, X0, X0 + 190, y, `La ${J} termina a las`); dato(p, X0 + 204, X0 + 420, y, 'El acta se cierra el día'); y += 22; [[`Firma de quien preside`, X0], ['Firma de quien hace de secretario', X0 + 275]].forEach(([t, b]) => { p.t(b, y, t, 's', 10.5); p.l(b, y + 50, b + (b === X0 ? 250 : X1 - X0 - 275), y + 50, .5, .35); });
      S.forEach((q, i) => { q.t(AW / 2, AH - 22, `Hoja ${i + 1} de ${S.length}`, 'm', 10, 'c', .15); }); return S;
    },
  };
  const euros = (n) => { const [a, b] = n.toFixed(2).split('.'); return a.replace(/\B(?=(\d{3})+$)/g, '.') + (b === '00' ? '' : ',' + b) + ' €'; };
  // the weekly amounts: they always add up to the exact sum asked for
  const reparto = (T, n, como) => { const u = T >= 4 * n ? 1 : T >= 2 * n ? .5 : .1, w = Array.from({ length: n }, (_, i) => como === 'i' ? 1 : i + 1 + n / 6), s = w.reduce((a, b) => a + b, 0), A = []; let c = 0, h = 0; for (const x of w) { c += x; const r = Math.round(T * c / s / u); A.push(Math.round((r - h) * u * 100) / 100); h = r; } return A.sort((a, b) => como === 'i' ? b - a : a - b); };
  H.ahorro = {
    archivo: 'reto de ahorro', campos: [{ k: 'para', q: 'Para qué ahorras', t: 'text', max: 40 }, { k: 'total', q: 'Cuántos euros', t: 'num', v: 1000, min: 20, max: 99999 }, { k: 'n', q: 'Cuántas semanas', t: 'paso', v: 52, min: 4, max: 52 }, { ...MESES, q: 'Empieza en' }, { k: 'como', q: 'Cuánto cada semana', t: 'uno', v: 'i', de: [['i', 'Igual'], ['c', 'De menos a más'], ['l', 'En cualquier orden']] }],
    hacer(v) {
      const p = new Hoja(AW, AH), n = v.n, A = reparto(v.total, n, v.como), d0 = new Date(Date.UTC(v.a, v.m - 1, 1)); while (d0.getUTCDay() !== 1) { d0.setUTCDate(d0.getUTCDate() + 1); } const dia = (i) => new Date(d0.getTime() + i * 6048e5), txt = (d) => `${d.getUTCDate()} de ${MES[d.getUTCMonth()].toLowerCase()}`, f = v.como !== 'l', u = dia(n - 1);
      p.t(X1, 42, 'RETO DE AHORRO', 's', 12, 'r'); p.t(X0, 74, euros(v.total), 'b', 52); const x = X0 + ancho(euros(v.total), 'b', 52) + 14; if (v.para) { p.q(x, 74, 'para ' + v.para, 's', 26, X1 - x, 'l', 0, 11); }
      p.t(X0, 100, f ? `${n} semanas, del lunes ${txt(d0)} de ${d0.getUTCFullYear()} al lunes ${txt(u)} de ${u.getUTCFullYear()}` : `${n} semanas. Cada semana eliges la casilla que puedas`, 'm', 13);
      const c = n > 20 ? 4 : n > 10 ? 3 : 2, R = Math.ceil(n / c), y0 = 116, w = (X1 - X0) / c, h = Math.min(62, (AH - 50 - y0) / R), porCol = R; let van = 0;
      A.forEach((e, i) => {
        van += e; const q = f ? Math.floor(i / porCol) : i % c, r = f ? i % porCol : Math.floor(i / c), x1 = X0 + q * w, y = y0 + r * h, s = Math.min(26, h - 18); p.l(x1 + (q ? 8 : 0), y, x1 + w - (q < c - 1 ? 0 : 0), y, r ? .4 : 1.1, r ? .55 : 0); const b = x1 + (q ? 8 : 0); cuadro(p, b, y + (h - s) / 2, s, '', `Semana ${i + 1}`);
        p.t(b + s + 8, y + h / 2 + (f ? 1 : 6), euros(e), 'b', 17); if (f) { const d = dia(i); p.t(b + s + 8, y + h / 2 + 13, `${d.getUTCDate()} ${MES[d.getUTCMonth()].slice(0, 3).toLowerCase()}, llevas ${euros(Math.round(van * 100) / 100)}`, 'm', 9.6, 'l', .1); }
      });
      p.t(X0, AH - 26, f ? 'Cada lunes aparta la cantidad y marca su casilla.' : 'Aparta la cantidad y marca su casilla. No importa el orden: al marcarlas todas llegas al total.', 'm', 11, 'l', .1); return [p];
    },
  };
  // ---- the calendar of 2027: every day has its line, and what falls on it is written in it
  const ANO = 2027, D1 = Date.UTC(ANO, 0, 1), doy = (m, d) => Math.round((Date.UTC(ANO, m - 1, d) - D1) / 864e5) + 1, LETRA7 = 'DLMXJVS', LARGO = 'lunes martes miércoles jueves viernes sábado domingo'.split(' ');
  const LLANO = { 'Epifanía del Señor': 'Reyes', 'Natividad del Señor': 'Navidad', 'Día de la Constitución Española': 'Constitución', 'Inmaculada Concepción': 'Inmaculada', 'Fiesta Nacional de España': 'Fiesta Nacional', 'Lunes siguiente a la Asunción de la Virgen': 'Por la Asunción', 'Fiesta del Trabajo': 'Día del Trabajo', 'Día de las Instituciones de Cantabria': 'Día de Cantabria' };
  const NOMMES = {}; 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ').forEach((s, i) => { NOMMES[s] = i + 1; }); NOMMES.set = 9;
  // "Ana, 12 de marzo de 1985" · "Ana 12/3/85" · "Ana, 12-3": name, day, month and, if it is there, the year
  const cumple = (s) => {
    const k = s.match(/^(.*?)[\s,;:]+(\d{1,2})\s*(?:de\s+|[\/.\- ]\s*)([a-zñáéíóú]{3,}|\d{1,2})\.?(?:\s*(?:del?\s+|[\/.\-, ]\s*)(\d{4}|\d{2}))?$/i); if (!k || !k[1].trim()) { return null; }
    const m = /\d/.test(k[3]) ? +k[3] : NOMMES[k[3].toLowerCase().slice(0, 3)], d = +k[2]; let a = k[4] ? +k[4] : 0; if (k[4] && k[4].length === 2) { a += a > 27 ? 1900 : 2000; } if (!m || m > 12 || !d || d > new Date(Date.UTC(2028, m, 0)).getUTCDate() || a > ANO || a && a < 1900) { return null; }
    return { n: k[1].trim(), m, d, a: a && a < ANO ? ANO - a : 0 };
  };
  // what falls on each day of the year: h holidays, c birthdays, e no school
  function dias27(v) {
    const X = Array.from({ length: 366 }, () => ({ h: [], c: [], e: false })), P = v.pueblo, pon = (i, n) => { n = LLANO[n] || n; if (!X[i].h.includes(n)) { X[i].h.push(n); } };
    for (let m = 1; m <= 12; m++) { for (const [d, n] of fiestas(ANO, m, P ? P.reg : '')) { pon(doy(m, d), n); } } if (P) { if (P.zona) { pon(P.zona[0], P.zona[1]); if (P.zona[2]) { X[P.zona[2]].h = []; } } for (const [i, n] of P.dias) { if (n || !X[i].h.length) { pon(i, n || 'Fiesta local'); } } if (v.cole === 's' && P.cole) { for (const [a, b] of P.cole) { for (let i = a; i <= b; i++) { X[i].e = true; } } } }
    for (const s of varias(v.cumples)) { const c = cumple(s); if (c) { X[doy(c.m, Math.min(c.d, dias(ANO, c.m)))].c.push(c.n + (c.a ? ' ' + c.a : '')); } } return X;
  }
  const parte2 = (s, f, z, w) => { if (ancho(s, f, z) <= w) { return [s]; } const q = s.split(' '); let a = ''; while (q.length && ancho((a + ' ' + q[0]).trim(), f, z) <= w) { a = (a + ' ' + q.shift()).trim(); } return a ? [a, q.join(' ')] : [s]; };
  const falta = (v) => v.pueblo ? Math.max(0, 2 - v.pueblo.dias.length) : 0;
  function colores(v) { const c = v.tinta === 'c'; return { rojo: c ? [.78, .1, .07] : 0, fiesta: c ? [1, .85, .82] : null, finde: c ? .945 : null, cumple: c ? [1, .9, .45] : null, cole: c ? [.16, .5, .86] : .45, c }; }
  function clave(p, x, y, v, K) { // the key, from right to left
    const T = []; if (varias(v.cumples).some(cumple)) { T.push(['cumple', 'cumpleaños, con los años que cumple']); } if (v.cole === 's' && v.pueblo && v.pueblo.cole) { T.push(['cole', `sin colegio en primaria${v.pueblo.cole[v.pueblo.cole.length - 1][1] === 243 ? ', hasta agosto' : ', hasta junio'}`]); } T.push(['fiesta', 'festivo']);
    for (const [k, t] of T) { x -= ancho(t, 'm', 9.5); p.t(x, y, t, 'm', 9.5, 'l', .1); x -= 14; if (k === 'cole') { p.r(x + 5, y - 8, 2.4, 10, K.cole); } else if (K.c) { p.r(x, y - 8, 10, 10, K[k]); } else if (k === 'fiesta') { marco(p, x, y - 8, 10, 10); } else { p.t(x + 5, y, 'A', 'b', 9.5, 'c'); } x -= 14; }
  }
  const marco = (p, x, y, w, h) => { p.l(x, y, x + w, y, .9, 0); p.l(x, y + h, x + w, y + h, .9, 0); p.l(x, y, x, y + h, .9, 0); p.l(x + w, y, x + w, y + h, .9, 0); };
  const pieCal = (p, x, x1, y, v) => { const P = v.pueblo, f = falta(v); if (f) { let a = p.t(x, y, f === 2 ? `Escribe aquí las dos fiestas locales de ${P.nombre}:` : `Escribe aquí la otra fiesta local de ${P.nombre}:`, 's', 9.5) + 6; for (let i = 0; i < f; i++) { p.l(a, y + 2, a + 90, y + 2, .5, .35); p.f(`Fiesta local ${i + 1}`, a, y - 10, 90, 12, '', 'l', 9); a += 100; } } else { p.q(x, y, P ? `Festivos de España, de tu comunidad y de ${P.nombre}.` : 'Festivos de toda España. Faltan los de tu comunidad y los de tu pueblo.', 'm', 9.5, x1 - x, 'l', .1); } };
  function anual(v, X, K) {
    const p = new Hoja(AH, AW), x0 = 28, x1 = AH - 28, w = (x1 - x0) / 12, y0 = 78, h = 15.5; let a = p.t(x0, 50, String(ANO), 'b', 44) + 14; const n = v.titulo || (v.pueblo ? v.pueblo.nombre : ''); if (n) { p.q(a, 50, n, 's', 27, 420, 'l', 0, 13); } clave(p, x1, 50, v, K);
    for (let m = 1; m <= 12; m++) {
      const x = x0 + w * (m - 1), N = dias(ANO, m); p.t(x + 3, y0 - 5, MES[m - 1], 'b', 12.5); p.l(x, y0, x + w - 3, y0, 1.1, 0);
      for (let d = 1; d <= N; d++) {
        const q = X[doy(m, d)], y = y0 + h * (d - 1), s = semana(ANO, m, d), f = q.h.length > 0, W = w - 3, fin = s === 0 || s === 6, b = y + h / 2 + 3.4; if (f && K.fiesta) { p.r(x, y + .3, W, h - .6, K.fiesta); } else if (fin && K.finde) { p.r(x, y + .3, W, h - .6, K.finde); } if (q.c.length && K.cumple) { p.r(x + 19, y + 1, W - 20, h - 2, K.cumple); }
        if (f && !K.c) { marco(p, x + .6, y + 1.4, 17.4, h - 2.8); } p.t(x + 11.6, b, d, f || fin ? 'b' : 's', 9.6, 'r', f ? K.rojo : 0); p.t(x + 13, b, LETRA7[s], 'm', 6.6, 'l', f ? K.rojo : .3); if (q.e) { p.r(x + W - 2.2, y, 2.2, h, K.cole); }
        const W2 = W - 23, breve = (s) => { const L = parte2(s, 's', 6.2, W2); return L.length > 1 && ancho(L[1], 's', 5.4) > W2 ? s.replace(/^(Día|Fiesta|Aniversario) (de las |de la |de los |del |de )/, '') : s; }, H1 = q.h.map(breve), cabe = (s) => { const L = parte2(s, 'b', 6.2, W2); return L.length === 1 ? ancho(s, 'b', 5) <= W2 : ancho(L[1], 'b', 5.4) <= W2; },
          t = q.c.length ? [[...q.c, ...H1], q.c, q.c.map((s) => s.replace(/^(\S+).*?( \d+)?$/, '$1$2'))].map((a) => a.join(', ')).find((s, i) => i === 2 || cabe(s)) : H1.join(', '); if (t) { const F = q.c.length ? 'b' : 's', L = parte2(t, F, 7.4, W2); if (L.length === 1) { p.t(x + 20.5, y + h / 2 + 2.6, t, F, 7.4); } else { const M = parte2(t, F, 6.2, W2); if (M.length === 1) { p.q(x + 20.5, y + h / 2 + 2.2, M[0], F, 6.2, W2, 'l', 0, 5); } else { p.q(x + 20.5, y + 6.6, M[0], F, 6.2, W2, 'l', 0, 5.4); p.q(x + 20.5, y + 12.9, M[1], F, 6.2, W2, 'l', 0, 5.4); } } } else { p.f(`${d} de ${MES[m - 1]}`, x + 19, y, W - 22, h, '', 'l', 7); }
        p.l(x, y + h, x + W, y + h, .35, .6);
      }
    }
    pieCal(p, x0, x1, 575, v); return p;
  }
  function mensual(v, X, K, m) {
    const p = new Hoja(AH, AW), x0 = 34, x1 = AH - 34, w = (x1 - x0) / 7, N = dias(ANO, m), hueco = (semana(ANO, m, 1) + 6) % 7, R = Math.ceil((hueco + N) / 7), y0 = 86, h = (556 - y0) / R; let a = p.t(x0, 54, MES[m - 1], 'b', 46) + 12; a = p.t(a, 54, ANO, 'm', 30) + 16; const n = v.titulo || (v.pueblo ? v.pueblo.nombre : ''); if (n) { p.q(a, 54, n, 's', 20, 330, 'l', 0, 11); } clave(p, x1, 54, v, K);
    LARGO.forEach((s, i) => p.t(x0 + w * i + 4, y0 - 6, s, 's', 12.5, 'l', i > 4 && K.c ? .25 : 0)); 
    for (let d = 1; d <= N; d++) {
      const c = hueco + d - 1, x = x0 + w * (c % 7), y = y0 + h * Math.floor(c / 7), q = X[doy(m, d)], f = q.h.length > 0, fin = c % 7 > 4; if (f && K.fiesta) { p.r(x, y, w, h, K.fiesta); } else if (fin && K.finde) { p.r(x, y, w, h, K.finde); } let z = p.t(x + 5, y + 19, d, 'b', 19, 'l', f ? K.rojo : 0) + 6; if (f && !K.c) { marco(p, x + 2, y + 3, z - x - 5, 20); } if (q.e) { p.r(x + w - 4, y + 1, 3, h - 2, K.cole); }
      let b = y + 13; const pone = (s, F, g) => { const L = parte2(s, F, 10.5, x + w - z - 7); if (L.length === 1) { p.q(z, b, s, F, 10.5, x + w - z - 7, 'l', g, 7); b += 11.5; } else { p.q(z, b, L[0], F, 10.5, x + w - z - 7, 'l', g, 7); p.q(z, b + 11, L[1], F, 10.5, x + w - z - 7, 'l', g, 7); b += 22.5; } }; q.h.forEach((s) => pone(s, 's', K.rojo)); b = Math.max(b, y + 13); for (const s of q.c) { b += 2; if (K.cumple) { p.r(z - 2, b - 9.5, Math.min(ancho(s, 'b', 10.5) + 4, x + w - z - 3), 12.5, K.cumple); } p.q(z, b, s, 'b', 10.5, x + w - z - 7, 'l', 0, 7); b += 12; }
      const ya = Math.max(y + 24, b - 4); p.f(`${d} de ${MES[m - 1]}`, x + 2, ya, w - 7, y + h - ya - 1, '', 'l', 9, 1);
    }
    for (let r = 0; r <= R; r++) { const i0 = r === 0 ? hueco : 0, i1 = r === R ? (hueco + N - 1) % 7 + 1 : 7; p.l(x0 + (r === 0 ? w * i0 : 0), y0 + h * r, x0 + w * (r === R ? i1 : 7), y0 + h * r, r === 0 ? 1.1 : .6, r === 0 ? 0 : .4); if (r === 0 && hueco) { p.l(x0, y0, x0 + w * hueco, y0, 1.1, 0); } }
    for (let i = 0; i <= 7; i++) { const r0 = i < hueco ? 1 : 0, fin = (hueco + N - 1) % 7 + 1, r1 = i > fin ? R - 1 : R; p.l(x0 + w * i, y0 + h * r0, x0 + w * i, y0 + h * r1, .6, .4); }
    pieCal(p, x0, x1, 575, v); return p;
  }
  H.calend = {
    archivo: 'calendario 2027', cumple, campos: [{ k: 'pueblo', q: 'Tu pueblo o ciudad', t: 'pueblo' }, { k: 'cumples', q: 'Cumpleaños, uno en cada línea', t: 'lista', ph: 'Ana, 12 de marzo de 1985\nLuis, 3/7', nota: 'Con el año de nacimiento sale también cuántos cumple.' }, { k: 'titulo', q: 'Nombre arriba, si quieres', t: 'text', max: 40, ph: 'Familia Vidal' }, { k: 'que', q: 'Qué imprimes', t: 'uno', v: 'a', de: [['a', 'Todo el año'], ['m', '12 meses'], ['t', 'Las dos cosas']] }, { k: 'cole', q: 'Vacaciones del colegio', t: 'uno', v: 'n', de: [['n', 'No'], ['s', 'Sí']], nota: 'Las de primaria de tu comunidad en este curso. Tu colegio puede añadir otros días.' }, { k: 'tinta', q: 'Tinta', t: 'uno', v: 'c', de: [['c', 'En color'], ['n', 'Negro, gasta poca']] }, { k: 'papel', q: 'Papel', t: 'uno', v: '4', de: [['4', 'A4'], ['3', 'A3, el doble']] }],
    hacer(v) { const X = dias27(v), K = colores(v), S = []; if (v.que !== 'm') { S.push(anual(v, X, K)); } if (v.que !== 'a') { for (let m = 1; m <= 12; m++) { S.push(mensual(v, X, K, m)); } } return v.papel === '3' ? S.map((p) => p.escala(Math.SQRT2)) : S; },
  };
  window.HOJAS = { H, MES, dias, fiestas };
})();
