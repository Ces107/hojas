// node tools/build.mjs : writes the pages, 404.html and sitemap.xml from the texts of this file.
import { writeFileSync, mkdirSync, readFileSync } from 'fs';
import { createHash } from 'crypto';
const R = new URL('../', import.meta.url), URLB = 'https://cesio.es/hojas/', HOY = process.argv[2] || new Date().toLocaleDateString('sv');
const v = createHash('sha1').update(['papel.js', 'hojas.js', 'fiestas.js', 'letra.js', 'pagina.js', 'estilo.css', 'books.js'].map((f) => readFileSync(new URL(f, R), 'utf8')).join('')).digest('hex').slice(0, 8);
const BOE = (id, t, a = '') => `<a href="https://www.boe.es/buscar/act.php?id=${id}${a ? '#' + a : ''}">${t}</a>`;
const S = [
  { k: 'parte', slug: 'parte-de-trabajo', c: '#2cc4b0', n: 'Parte de trabajo', h1: 'Parte de trabajo para imprimir', title: 'Parte de trabajo para imprimir, con el nombre de tu empresa y numerado (PDF gratis)',
    d: 'Escribe el nombre de tu empresa y descarga de 1 a 50 partes de trabajo en PDF, ya numerados. Con horas, material, total y firma del cliente. Gratis y sin registrarte.',
    s: 'Escribe el nombre de tu empresa y descarga los partes ya numerados, con horas, material y firma del cliente.', libro: '',
    ley: [['Quién tiene que hacerlo', 'No hemos encontrado ninguna norma general que obligue a hacer partes de trabajo. Se hacen para que el cliente firme qué se ha hecho y cuántas horas han sido. El parte no es una factura.'], ['Cuánto se guarda', `Mientras alguien pueda reclamar. El plazo general para reclamar un pago es de cinco años, según el ${BOE('BOE-A-1889-4763', 'artículo 1964 del Código Civil', 'art1964')}. Para cobrar algunos oficios son tres, según el ${BOE('BOE-A-1889-4763', 'artículo 1967', 'art1967')}.`], ['Si es un taller de coches', `El cliente tiene derecho a un presupuesto escrito y, cuando deja el coche, a un resguardo. Lo dice el artículo 14 del ${BOE('BOE-A-1986-18896', 'Real Decreto 1457/1986')}. Este parte no los sustituye.`]] },
  { k: 'jornada', slug: 'registro-de-jornada', c: '#ffd21f', n: 'Registro de jornada', h1: 'Registro de jornada para imprimir', title: 'Registro de jornada 2027 para imprimir: control horario de trabajadores en PDF',
    d: 'Hoja de control horario de cada trabajador con los días del mes y los festivos ya puestos. Escribe la empresa y los nombres y descarga el PDF. Gratis y sin registrarte.',
    s: 'Una hoja de control horario para cada trabajador, con su nombre, los días del mes y los festivos ya puestos.', libro: 'El registro de jornada de todo 2027 en un libro',
    ley: [['Quién tiene que llevarlo', `Todas las empresas, por cada persona contratada: la hora de entrada y la de salida, cada día. Lo dice el ${BOE('BOE-A-2015-11430', 'artículo 34.9 del Estatuto de los Trabajadores', 'a34')}.`], ['Cuánto se guarda', 'Cuatro años, según el mismo artículo. Lo pueden pedir los trabajadores, sus representantes y la Inspección de Trabajo.'], ['Si alguien trabaja a tiempo parcial', `Las horas se suman cada mes, y se le da copia del resumen junto con la nómina. Lo dice el ${BOE('BOE-A-2015-11430', 'artículo 12.4.c', 'a12')}.`]] },
  { k: 'tension', slug: 'registro-tension-arterial', c: '#ff9db5', n: 'Registro de tensión arterial', h1: 'Registro de tensión arterial para imprimir', title: 'Registro de tensión arterial para imprimir: hoja del mes con los días puestos (PDF)',
    d: 'Hoja para apuntar la tensión y el pulso, mañana y noche, con los días del mes ya puestos. También con letra grande. PDF gratis, sin registrarte y sin publicidad.',
    s: 'Los días del mes ya puestos y sitio para la alta, la baja y el pulso. También con letra grande.', libro: 'La tensión de todo el año en un libro',
    ley: [['Quién tiene que llevarlo', 'Nadie está obligado. Es una hoja para ti y para enseñársela a quien te atiende.'], ['Cuánto se guarda', 'Lo que tú quieras. Pregunta en tu consulta cuántos días quieren ver y a qué horas te la tienes que tomar.'], ['Lo que no hace esta hoja', 'No dice si tus cifras son buenas o malas. Eso te lo dicen tu médico o tu enfermera.']] },
  { k: 'cuentas', slug: 'ingresos-y-gastos', c: '#6bc2f2', n: 'Registro de ingresos y gastos', h1: 'Registro de ingresos y gastos para imprimir', title: 'Registro de ingresos y gastos para imprimir: hojas del autónomo en PDF, mes a mes',
    d: 'Las hojas de ingresos y de gastos de un autónomo, con las columnas que pide Hacienda, tu nombre y el mes puestos. PDF para imprimir o rellenar. Gratis y sin registrarte.',
    s: 'Las hojas del autónomo, con las columnas que pide Hacienda y con tu nombre, tu NIF y el mes ya puestos.', libro: 'Los ingresos y gastos de todo 2027 en un libro',
    ley: [['Quién tiene que llevarlo', `Los autónomos que declaran por estimación directa simplificada, y los profesionales. Lo dice el ${BOE('BOE-A-2007-6820', 'artículo 68 del Reglamento del IRPF', 'a68')}. También piden un registro de bienes de inversión, que no está en estas hojas.`], ['Qué se apunta', `Lo que dice la ${BOE('BOE-A-2019-10487', 'Orden HAC/773/2019')}. En la columna «Concepto» va el código que usa Hacienda para cada tipo de ingreso o de gasto.`], ['Cuánto se guarda', `Cuatro años, que es el plazo que tiene Hacienda para revisar, según el ${BOE('BOE-A-2003-23186', 'artículo 66 de la Ley General Tributaria', 'a66')}. Se cuentan desde que acaba el plazo para presentar la declaración.`]] },
  { k: 'frio', slug: 'temperatura-neveras', c: '#fa7854', n: 'Registro de temperatura de neveras', h1: 'Registro de temperatura de neveras para imprimir', title: 'Registro de temperatura de neveras y congeladores para imprimir (PDF gratis, en °C)',
    d: 'Hasta ocho neveras y congeladores en la misma hoja, con su nombre, su máximo y los días del mes ya puestos. Para bares, restaurantes y tiendas. PDF gratis, sin registrarte.',
    s: 'Hasta ocho neveras y congeladores en la misma hoja, cada uno con su nombre y su máximo, y los días del mes ya puestos.', libro: 'Los controles de cocina de todo 2027 en un libro',
    ley: [['Quién tiene que llevarlo', `Los negocios con comida tienen que poder demostrar que controlan sus riesgos, con los registros que hagan falta según su tamaño. Lo dice el artículo 5 del ${'<a href="https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32004R0852">Reglamento europeo 852/2004</a>'}. No hay un modelo obligatorio.`], ['Qué máximo se pone', `Congelados, −18 °C. Carne picada, 2 °C. Pollo, 4 °C. Carne de ternera, cerdo o cordero, 7 °C. Lo dice el ${BOE('BOE-A-2022-21681', 'artículo 4 del Real Decreto 1021/2022', 'a4')}, que cuenta la temperatura dentro del alimento. En lo demás manda la etiqueta.`], ['Cuánto se guarda', 'El Reglamento dice «un período adecuado» y no da un número. Pregunta en la inspección de sanidad de tu comunidad.']] },
];
S.forEach((p) => { p.ley.forEach((q) => { q[1] = q[1].replace(/ °C/g, '\u00a0°C'); }); });
const cab = (p, dir, raiz) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title><meta name="description" content="${p.d}"><meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${URLB}${dir}"><meta name="theme-color" content="${p.c}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_ES"><meta property="og:title" content="${p.h1}"><meta property="og:description" content="${p.d}"><meta property="og:url" content="${URLB}${dir}"><meta property="og:image" content="${URLB}img/${p.k}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${raiz}icono.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${raiz}icono.png"><link rel="preload" href="${raiz}b.ttf" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="${raiz}estilo.css?v=${v}"><style id="folio"></style></head>`;
const guion = (raiz) => ['books', 'letra', 'papel', 'fiestas', 'hojas', 'pagina'].map((f) => `<script src="${raiz}${f}.js?v=${v}"></script>`).join('');
const pie = `<footer><div><p>Lo que escribes no sale de tu teléfono ni de tu ordenador: la hoja se hace ahí mismo.</p><p>Contamos cuántas veces se abre cada página, sin nombres y sin cookies.</p><p>Hojas gratis de <a href="https://cesio.es/">Cesio</a>. Si ves un error, escribe a <a href="mailto:cesio@cesio.es">cesio@cesio.es</a>.</p></div></footer>`;
const losetas = (L, raiz, t) => `<nav class="otras" style="--n:${L.length}" aria-label="Hojas para imprimir">${L.map((q) => `<a href="${raiz}${q.slug}/" style="--c:${q.c}"><${t}>${q.n}</${t}><span class="mini" data-h="${q.k}"></span></a>`).join('')}</nav>`;
for (const p of S) {
  const dir = p.slug + '/', u = URLB + dir;
  mkdirSync(new URL(dir, R), { recursive: true });
  writeFileSync(new URL(dir + 'index.html', R), `${cab(p, dir, '../')}
<body data-hoja="${p.k}" data-raiz="../" style="--c:${p.c}"><main><div class="mesa"><div>
<a class="arriba" href="../">Todas las hojas</a><h1>${p.h1}</h1><p class="dice">${p.s}</p>
<form id="f" autocomplete="off"><div id="hacer"><div class="hacer"><button id="bajar" type="button">Descargar PDF</button><button id="print" type="button">Imprimir</button><button id="enviar" type="button" hidden>Enviar</button></div><p class="nota">Gratis y sin registrarte. En el ordenador, el PDF también se puede rellenar escribiendo en las casillas.</p><p class="nota" id="fallo" role="alert" hidden></p></div></form>
</div><div class="hoja"><div class="papel" id="papel"></div><div class="pasar" id="pasar" hidden><button id="antes" type="button" aria-label="Hoja anterior">‹</button><span id="van" aria-live="polite"></span><button id="luego" type="button" aria-label="Hoja siguiente">›</button></div><noscript><p>Esta página necesita JavaScript para hacer la hoja.</p></noscript></div></div>
<section class="ley"><div>${p.ley.map(([a, b]) => `<div><h2>${a}</h2><p>${b}</p></div>`).join('')}<p class="libro" id="libro" hidden><a href="">${p.libro}</a></p><p class="libro"><a id="wa" href="https://wa.me/?text=${encodeURIComponent(`${p.h1}: ${u}?de=wa`)}">Pasar esta página por WhatsApp</a></p></div></section></main>
${losetas(S.filter((q) => q !== p), '../', 'h3')}
${pie}<div id="imprimir"></div>${guion('../')}</body></html>
`);
}
const F = { k: 'todas', c: '#ffffff', h1: 'Hojas para imprimir con tu nombre puesto', title: 'Hojas para imprimir gratis con tu nombre puesto: partes, jornada, tensión, cuentas', d: 'Escribe tu nombre o el de tu empresa y descarga la hoja en PDF, con los días del mes ya puestos. Sin registrarte y sin publicidad encima.' };
writeFileSync(new URL('index.html', R), `${cab(F, '', '')}
<body class="portada" data-hoja="todas" data-raiz="" style="--c:#fff"><main><header><h1>${F.h1}</h1><p>Elige una hoja, escribe tu nombre o el de tu empresa y descarga el PDF. Es gratis, no hay que registrarse y la hoja sale sin publicidad.</p></header>
${losetas(S, '', 'h2').replace(/<(\/?)h2>/g, '<$1h3>')}</main>
${pie}<div id="imprimir"></div>${guion('')}</body></html>
`);
// ---- the wrong address: the words of it are compared with the words of each sheet
const PAL = { parte: 'parte partes trabajo servicio obra albaran', jornada: 'jornada horario horarios control fichaje fichar trabajadores horas registro-jornada', tension: 'tension arterial presion sangre pulso', cuentas: 'ingresos gastos cuentas autonomo autonomos libro contabilidad', frio: 'temperatura temperaturas nevera neveras congelador congeladores camara camaras frio appcc' };
writeFileSync(new URL('404.html', R), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Esta hoja no existe</title><meta name="robots" content="noindex"><link rel="icon" href="/hojas/icono.svg" type="image/svg+xml">
<script>(()=>{const L=${JSON.stringify(S.map((p) => [p.slug, PAL[p.k].split(' ')]))},t=decodeURIComponent(location.pathname).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').split(/[^a-z0-9]+/).filter(Boolean).slice(1);const P=L.map(([s,w])=>[s,t.filter((x)=>w.includes(x)).length]).sort((a,b)=>b[1]-a[1]);if(P[0][1]&&P[0][1]>P[1][1]&&!location.pathname.includes('/'+P[0][0]+'/')){location.replace('/hojas/'+P[0][0]+'/'+location.search);}})();</script>
<link rel="stylesheet" href="/hojas/estilo.css?v=${v}"><style id="folio"></style></head>
<body class="portada" data-hoja="error" data-raiz="/hojas/" style="--c:#fff"><main><header><h1>Esa página no existe</h1><p>La dirección puede estar mal escrita. Estas son las hojas que hay.</p></header>
${losetas(S, '/hojas/', 'h3')}</main>
${pie}<div id="imprimir"></div>${guion('/hojas/')}</body></html>
`);
writeFileSync(new URL('sitemap.xml', R), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...S.map((p) => p.slug + '/')].map((d) => `<url><loc>${URLB}${d}</loc><lastmod>${HOY}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(new URL('icono.svg', R), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#ffd21f"/><path d="M18 12h34v46H18z" fill="#111"/><path d="M12 6h34v46H12z" fill="#fff" stroke="#111" stroke-width="3"/><path d="M19 17h20" stroke="#111" stroke-width="6"/><path d="M19 28h20M19 36h20M19 44h20" stroke="#111" stroke-width="2.5"/></svg>\n`);
writeFileSync(new URL('.nojekyll', R), '');
writeFileSync(new URL('README.md', R), `# Hojas para imprimir\n\nFree sheets to print at https://cesio.es/hojas/. The PDF is made in the browser (papel.js), nothing typed is sent.\n\n- hojas.js: the sheets. tools/build.mjs: the texts and the pages. tools/ver.mjs: preview pictures and checks. tools/letra.py: the fonts.\n- fiestas.js: holidays from December 2026 to December 2027; the list of months is in pagina.js.\n- Font: Barlow Condensed, SIL Open Font License (OFL.txt).\n`);
console.log('version', v, S.map((p) => `${p.title.length}/${p.d.length}`).join(' '));
