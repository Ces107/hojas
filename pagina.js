// The page of one sheet: the boxes on the left, the sheet on the right, and the file. Nothing written here is sent: tell() counts the visit with the name of the sheet and nothing else.
(() => {
  'use strict';
  const K = document.body.dataset.hoja, { H, MES } = window.HOJAS, { svg, pdf } = window.PAPEL, $ = (i) => document.getElementById(i), T = H[K], RAIZ = document.body.dataset.raiz;
  const U = new URLSearchParams(location.search), KEY = 'adivina:nosotros'; try { const v = U.get('nosotros'); if (v !== null) { localStorage.setItem(KEY, v === '0' ? '0' : '1'); } } catch (e) { /* closed store */ }
  const OURS = (() => { try { return location.hostname !== 'cesio.es' || localStorage.getItem(KEY) === '1'; } catch (e) { return false; } })();
  const SRC = (() => {
    const de = U.get('de'); if (['wa', 'fb', 'tt', 'ig', 'yt', 'g', 'press', 'link'].includes(de)) { return de; } let h = ''; try { h = new URL(document.referrer).hostname; } catch (e) { return 'direct'; }
    const w = [['fb', /(^|\.)(facebook\.com|fb\.me)$/], ['wa', /(^|\.)(whatsapp\.com|wa\.me)$/], ['tt', /(^|\.)tiktok\.com$/], ['ig', /(^|\.)instagram\.com$/], ['yt', /(^|\.)(youtube\.com|youtu\.be)$/], ['g', /(^|\.)google\.[a-z.]+$/]].find((x) => x[1].test(h)); return w ? w[0] : 'link';
  })(), told = {};
  function tell(ev) { if (OURS || told[ev]) { return; } told[ev] = 1; try { navigator.sendBeacon('https://gamekit-api.onrender.com/v1/city/web', new Blob([JSON.stringify({ ev, how: K, city: 'hojas', block: -1, src: SRC })], { type: 'text/plain' })); } catch (e) { /* not counted */ } }
  if (K !== 'error') { tell('open'); }
  // the months of the list; from the 20th on, the next one is offered
  const hoy = new Date(), HAY = []; for (let a = 2026, m = 12; a < 2028; m === 12 ? (a++, m = 1) : m++) { HAY.push([a, m]); }
  const pide = new Date(hoy.getFullYear(), hoy.getMonth() + (hoy.getDate() >= 20 ? 1 : 0), 1), toca = HAY.findIndex(([a, m]) => a === pide.getFullYear() && m === pide.getMonth() + 1), QUE = HAY.filter((x, i) => i >= Math.max(0, toca - 1)), MAR = toca > 0 ? 1 : 0;
  // ---- the sheet dibujo of the front page and of the row of other sheets: the real sheet, empty
  const vacio = (k) => { const v = {}; H[k].campos.forEach((c) => { v[c.k] = c.t === 'aparatos' ? c.v.map((x) => x.slice()) : c.v === undefined ? '' : c.v; }); const [a, m] = toca < 0 ? HAY[HAY.length - 1] : HAY[toca]; v.a = a; v.m = m; return v; };
  document.querySelectorAll('.mini').forEach((e) => { e.innerHTML = svg(H[e.dataset.h].hacer(vacio(e.dataset.h))[0], ''); e.firstChild.setAttribute('aria-hidden', 'true'); });
  if (!T) { return; }

  const V = vacio(K), F = $('f'), el = (t, a = {}, ...h) => { const e = document.createElement(t); for (const k in a) { if (k in e && k !== 'list') { e[k] = a[k]; } else { e.setAttribute(k, a[k]); } } e.append(...h); return e; };
  let hojas = [], cual = 0, espera = 0;
  function pinta() { hojas = T.hacer(V); cual = Math.min(cual, hojas.length - 1); const p = $('papel'); p.innerHTML = hojas.length ? svg(hojas[cual], document.querySelector('h1').textContent) : ''; p.classList.toggle('varias', hojas.length > 1); p.hidden = !hojas.length; $('pasar').hidden = hojas.length < 2; $('van').textContent = `Hoja ${cual + 1} de ${hojas.length}`; $('bajar').disabled = !hojas.length; if ($('print')) { $('print').disabled = !hojas.length; } }
  const cambia = () => { tell('play'); cancelAnimationFrame(espera); espera = requestAnimationFrame(pinta); };
  const titulo = () => { const m = T.campos.some((c) => c.t === 'mes') ? ` ${MES[V.m - 1].toLowerCase()} ${V.a}` : ''; return T.archivo[0].toUpperCase() + T.archivo.slice(1) + m; };

  const HAZ = {
    text: (c, id) => { const i = el('input', { id, type: 'text', maxLength: c.max, autocomplete: c.ac || 'off', spellcheck: false }); i.oninput = () => { V[c.k] = i.value.trim(); cambia(); }; return i; },
    num: (c, id) => { const i = el('input', { id, type: 'text', inputMode: 'numeric', value: c.v, maxLength: 5, autocomplete: 'off' }); i.oninput = () => { i.value = i.value.replace(/\D/g, ''); V[c.k] = Math.max(c.min, Math.min(c.max, +i.value || c.min)); cambia(); }; return i; },
    paso: (c, id) => { const i = el('input', { id, type: 'text', inputMode: 'numeric', value: c.v, maxLength: 2, autocomplete: 'off' }), pon = (n) => { V[c.k] = Math.max(c.min, Math.min(c.max, n)); cambia(); }, b = (t, d, a) => el('button', { type: 'button', textContent: t, ariaLabel: `${a}: ${c.q.toLowerCase()}`, onclick: () => { pon(V[c.k] + d); i.value = V[c.k]; } }); i.oninput = () => { i.value = i.value.replace(/\D/g, ''); if (i.value) { pon(+i.value); } }; i.onblur = () => { i.value = V[c.k]; }; return el('div', { className: 'paso' }, b('−', -1, 'Uno menos'), i, b('+', 1, 'Uno más')); },
    mes: (c, id) => { const s = el('select', { id }, ...QUE.map(([a, m], i) => el('option', { value: i, textContent: `${MES[m - 1]} ${a}` }))); s.value = MAR; if (toca < 0) { s.value = QUE.length - 1; } s.onchange = () => { [V.a, V.m] = QUE[s.value]; cambia(); }; return s; },
    com: (c, id) => { const s = el('select', { id }, el('option', { value: '', textContent: 'Solo nacionales' }), ...window.COMUNIDADES.map(([k, n]) => el('option', { value: k, textContent: n }))); s.onchange = () => { V[c.k] = s.value; cambia(); }; return s; },
    lista: (c, id) => { const t = el('textarea', { id, spellcheck: false, autocomplete: 'off', placeholder: c.ph || 'Ana López\nMarcos Vidal' }); t.oninput = () => { V[c.k] = t.value; cambia(); }; return t; },
    uno: (c, id) => el('div', { className: 'uno' }, ...c.de.map(([v, n], j) => el('label', {}, el('input', { type: 'radio', name: id, checked: v === c.v, onchange: () => { V[c.k] = v; cambia(); } }), el('span', { textContent: n })))),
    aparatos: (c, id) => {
      const caja = el('div', { className: 'ap' }), L = V[c.k];
      const dibuja = (foco) => { caja.replaceChildren(...L.map((a, i) => el('div', {}, el('input', { type: 'text', value: a[0], maxLength: 40, ariaLabel: `Nombre del aparato ${i + 1}`, placeholder: 'Nombre', autocomplete: 'off', oninput: (e) => { a[0] = e.target.value; cambia(); } }), el('input', { type: 'text', value: a[1], maxLength: 5, ariaLabel: `Temperatura máxima del aparato ${i + 1}, en grados`, placeholder: '°C', autocomplete: 'off', oninput: (e) => { a[1] = e.target.value; cambia(); } }), el('button', { type: 'button', textContent: '×', ariaLabel: `Quitar el aparato ${i + 1}`, onclick: () => { L.splice(i, 1); dibuja(); cambia(); } })))); if (L.length < 8) { caja.append(el('button', { type: 'button', className: 'mas', textContent: 'Añadir otro', onclick: () => { L.push(['', '']); dibuja(true); cambia(); } })); } if (foco) { caja.children[L.length - 1].firstChild.focus(); } };
      dibuja(); return caja;
    },
  };
  // two short boxes in one line when they come together
  const corto = { num: 1, paso: 1, mes: 1, com: 1 }; let abierta = null;
  T.campos.forEach((c, i) => { const id = 'c-' + c.k, g = c.t === 'uno' || c.t === 'aparatos', b = g ? el('fieldset', {}, el('legend', { textContent: c.q }), HAZ[c.t](c, id)) : el('div', {}, el('label', { htmlFor: id, textContent: c.q }), HAZ[c.t](c, id)); if (c.nota) { b.append(el('p', { className: 'nota', textContent: c.nota })); } if (corto[c.t]) { if (abierta) { abierta.append(b); abierta = null; return; } if (T.campos[i + 1] && corto[T.campos[i + 1].t]) { abierta = el('div', { className: 'dos' }, b); F.insertBefore(abierta, $('hacer')); return; } } F.insertBefore(b, $('hacer')); });
  $('antes').onclick = () => { cual = (cual + hojas.length - 1) % hojas.length; pinta(); }; $('luego').onclick = () => { cual = (cual + 1) % hojas.length; pinta(); };
  F.onsubmit = (e) => e.preventDefault();

  // ---- the file and the printer
  const fallo = (s) => { $('fallo').textContent = s; $('fallo').hidden = !s; };
  async function fichero() { return new File([await pdf(T.hacer(V), titulo(), RAIZ)], `${titulo().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '-')}.pdf`, { type: 'application/pdf' }); }
  $('bajar').onclick = async () => { const b = $('bajar'); b.disabled = true; fallo(''); try { const f = await fichero(), u = URL.createObjectURL(f), a = el('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); tell('print'); } catch (e) { fallo('No se ha podido hacer el PDF. Mira si tienes conexión y vuelve a pulsar.'); } b.disabled = false; };
  const prepara = () => { const P = T.hacer(V), a = P[0].w > P[0].h; $('imprimir').innerHTML = P.map((p) => svg(p, '')).join(''); $('imprimir').style.cssText = a ? '--w:297mm;--h:209.5mm' : '--w:210mm;--h:296.5mm'; $('folio').textContent = `@page{size:A4 ${a ? 'landscape' : 'portrait'};margin:0}`; };
  addEventListener('beforeprint', () => { if (hojas.length) { prepara(); } }); addEventListener('afterprint', () => { $('imprimir').textContent = ''; });
  $('print').onclick = () => { prepara(); tell('print'); print(); };
  const prueba = (() => { try { return matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [new File(['a'], 'a.pdf', { type: 'application/pdf' })] }); } catch (e) { return false; } })();
  if (prueba) { $('enviar').hidden = false; $('enviar').onclick = async () => { fallo(''); try { const f = await fichero(); tell('print'); await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') { fallo('No se ha podido enviar. Descarga el PDF y envíalo desde ahí.'); } } }; }
  $('wa').onclick = () => tell('share');
  const asin = (window.BOOKS || {})[K]; if (/^[A-Z0-9]{10}$/.test(asin || '')) { const a = $('libro').querySelector('a'); a.href = `https://www.amazon.es/dp/${asin}`; a.onclick = () => tell('book'); $('libro').hidden = false; }
  pinta(); window.HOJA = { V, pinta, fichero };
})();
