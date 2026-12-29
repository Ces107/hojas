"""pueblos.py <data folder of elcalendariolaboral> : pueblos.json, the local holidays of 2027 of every town that has them published, and the school holidays of primary school until August.
Rules: a locality with its two days uses its own; with one day, it is added to the day of the whole municipality; if that would make three, only its own day is given. What is not published is left empty."""
import json, sys, re, unicodedata, pathlib, datetime as D
src = pathlib.Path(sys.argv[1]); L = lambda f: json.loads((src / f).read_text(encoding='utf8')); A = L('locales-2027-all.json'); MU = L('municipios.json')['municipios']; Y = L('2027.json')
ARAN = {"25025", "25031", "25045", "25057", "25059", "25063", "25121", "25243", "25247"}; doy = lambda s: D.date.fromisoformat(s).timetuple().tm_yday; H = [h for h in Y['holidays']]
REG = [r['slug'] for r in Y['regions']]; PROV = sorted({m['province'] for m in MU}); NOM, SRC = [''], []; SK = list(A['sources'])
def nom(s):
    s = re.sub(r'\s+', ' ', (s or '').strip()).strip(' .'); s = re.sub(r'^(Festividad|Fiesta|Día) de (?=San |Santa |Santo |Nuestra |la Virgen)', '', s); s = re.split(r', patr[oó]n|\. ', s)[0]; s = s[:1].upper() + s[1:]
    if s not in NOM: NOM.append(s)
    return NOM.index(s)
dias = lambda hs: [x for h in sorted(hs, key=lambda h: h['date']) for x in (doy(h['date']), nom(h['name']))]
plano = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip()
F = []; n = dict(completos=0, uno=0, nada=0, localidades=0)
for m in sorted(MU, key=lambda m: -m['pop']):
    e = A['municipios'].get(m['ine']); hs = e['holidays'] if e else []; z = m.get('island') or ('aran' if m['ine'] in ARAN else 0); s = SK.index(e['source']) if e else -1
    if e and e['region'] != m['region']: raise SystemExit(m['name'])
    alt = sorted({plano(x) for x in [m['name'], m['name_es'], *m['aliases']]}); base = [PROV.index(m['province']), REG.index(m['region'])]
    F.append([m['ine'], m['name'], *base, dias(hs), s, ' / '.join(alt) if alt != [plano(m['name'])] else 0, z]); n['completos' if len(hs) >= 2 else 'uno' if hs else 'nada'] += 1
    for k, l in enumerate((e or {}).get('localities') or []):
        lh = l['holidays']
        if not lh: continue
        if len(lh) == 1 and len(hs) <= 1 and (not hs or hs[0]['date'] != lh[0]['date']): lh = hs + lh
        F.append([f"{m['ine']}.{k}", f"{l['name']} ({m['name']})", *base, dias(lh), s, 0, z]); n['localidades'] += 1
def corto(t):
    q = re.findall(r'\(([^()]*(?:n[úu]m|n[ºo°]|\d{4})[^()]*)\)', t); x = q[-1] if q else t.split(',')[0]; k = re.match(r'.*?\d{1,2}[-/][\dXVI]+[-/]\d{4}', x); return (k[0] if k else x)[:70]
E = L('escolar-2026-27.json'); ESC = {}
def rangos(b, nl, st):
    f = lambda s: doy(s) if s >= '2027-01-01' else 1; R = [[f(x['start']), f(x['end'])] for x in b if x['end'] >= '2027-01-01'] + [[doy(x['date'])] * 2 for x in nl if x['date'] >= '2027-01-01']
    fin = [s['end'] for s in st if 'primaria' in s['stages'] and s['end']]
    if fin: R.append([doy(max(fin)) + 1, doy('2027-08-31')])
    return sorted(R)
for r in E['regions']:
    if r['breaks']: ESC[r['slug']] = rangos(r['breaks'], r['non_teaching_days'], r['stages'])
    for p in r.get('provinces') or []:
        ESC[p['name']] = rangos(p['breaks'] or r['breaks'], p['non_teaching_days'] + ([] if p['breaks'] else r['non_teaching_days']), p['stages'] or r['stages'])
out = dict(prov=PROV, reg=REG, nom=NOM, src=[[corto(A['sources'][k]['title']), A['sources'][k]['url']] for k in SK], zona={z['slug']: [doy(z['add']['date']), z['add']['name'], doy(z['remove']) if z.get('remove') else 0] for g in Y['zones'].values() for z in g['options'] if z.get('add')}, esc=ESC, m=F)
t = json.dumps(out, ensure_ascii=False, separators=(',', ':')); (pathlib.Path(__file__).resolve().parent.parent / 'pueblos.json').write_text(t, encoding='utf8', newline='\n'); print(n, len(F), 'rows', len(t.encode()), 'bytes', len(NOM), 'names'); print(out['src'][:12]); print({k: v for k, v in list(ESC.items())[:3]}, len(ESC)); print([x for x in PROV if x not in ESC and 0]); print(out['zona'])
