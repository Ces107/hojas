"""pueblos.py <data folder of elcalendariolaboral> : pueblos.json, the local holidays of 2027 of every town that has them published, and the school holidays of primary school until August.
Rules: a locality with its two days uses its own; with one day, the day that its bulletin gives to the whole municipality (or to the whole province) is added, and if the bulletin gives none only its own day is written. What is not published is left empty."""
import json, sys, re, unicodedata, pathlib, datetime as D
src = pathlib.Path(sys.argv[1]); L = lambda f: json.loads((src / f).read_text(encoding='utf8')); A = L('locales-2027-all.json'); MU = L('municipios.json')['municipios']; Y = L('2027.json')
ARAN = {"25025", "25031", "25045", "25057", "25059", "25063", "25121", "25243", "25247"}; doy = lambda s: D.date.fromisoformat(s).timetuple().tm_yday; H = [h for h in Y['holidays']]
REG = [r['slug'] for r in Y['regions']]; PROV = sorted({m['province'] for m in MU}); NOM, SRC = [''], []; SK = list(A['sources'])
# the short forms of the bulletins, written in full
ABR = [(r'\bNosa Sra\. ?', 'Nosa Señora '), (r'(\bNtra\.?|\bN\.? ?ª\.?|\bNuestra) (Sra\b\.?|Señora) ?', 'Nuestra Señora '), (r'\bNtra\. ', 'Nuestra Señora '), (r'\bStmo\. ', 'Santísimo '), (r'\bStma\. ', 'Santísima '), (r' ,', ','), (r'^Fiesta local \(.*', ''), (r'(?<=Cristo)\. cruz', ', Cruz'), (r'\bSta\. ', 'Santa '), (r'\bSto\. ', 'Santo '), (r'\bBto\. ', 'Beato '), (r'\bBend\. ', 'Bendito '), (r'\bVirg\. ', 'Virgen '), (r'\bM\. ?ª ', 'María '), (r'\b(S|Sn)\. (?=[A-ZÁÉÍÓÚ])', 'San '), (r'Señora (la )?Virgen de', 'Señora de'), (r'\b(De|Del|La|Las|Los|Da|Do) (?=.)(?<!^De )(?<!^Del )(?<!^La )(?<!^Las )(?<!^Los )', lambda m: m[0].lower() if m.start() and m[0][0] == 'D' else m[0])]
# the day «para todo el municipio» of the bulletins of León 144 and 207, read there one by one (and of Les Franqueses, from its council); and the one of a whole province
COMUN = {'24001': '07-26', '24007': '09-08', '24029': '12-03', '24031': '05-15', '24049': '09-15', '24051': '05-15', '24061': '10-05', '24098': '12-04', '24107': '05-15', '24121': '05-14', '24130': '08-23', '24156': '05-15', '24159': '05-17', '24160': '05-14', '24167': '05-28', '24169': '12-07', '24189': '10-05', '24194': '11-15', '24202': '12-04', '24215': '05-15', '24218': '05-15', '24222': '10-05', '08086': '05-07'}
TODA = {'Navarra': ('12-03', 'Día de Navarra'), 'Gipuzkoa': ('07-31', 'San Ignacio de Loyola'), 'Álava': ('04-28', 'San Prudencio')}
# days printed in BOP León 144 that the list does not have (the first one as «primer lunes después del primer domingo de octubre»)
FALTAN = {'24156': ('10-04', None), '24167': ('05-28', 'Corpus Christi'), '24169': ('12-07', 'Santa Bárbara')}
def nom(s):
    s = re.sub(r'\s+', ' ', re.sub(r'\.(?=[A-Za-z])', '. ', (s or '').strip()))
    for x, y in ABR: s = re.sub(x, y, s, flags=re.I)
    s = s.strip(' .'); s = re.sub(r'^(Festividad|Fiesta|Día) de (?=San |Santa |Santo |Nuestra |la Virgen)', '', s); s = re.split(r', patr[oó]n|\. ', s)[0]; s = s[:1].upper() + s[1:]
    if s not in NOM: NOM.append(s)
    return NOM.index(s)
dias = lambda hs: [x for h in sorted(hs, key=lambda h: h['date']) for x in (doy(h['date']), nom(h['name']))]
plano = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip()
F = []; n = dict(completos=0, uno=0, nada=0, localidades=0, comun=0)
for m in sorted(MU, key=lambda m: -m['pop']):
    e = A['municipios'].get(m['ine']); hs = (e['holidays'] if e else []) + ([dict(date='2027-' + FALTAN[m['ine']][0], name=FALTAN[m['ine']][1])] if m['ine'] in FALTAN else []); z = m.get('island') or ('aran' if m['ine'] in ARAN else 0); s = SK.index(e['source']) if e else -1
    if e and e['region'] != m['region']: raise SystemExit(m['name'])
    alt = sorted({plano(x) for x in [m['name'], m['name_es'], *m['aliases']]}); base = [PROV.index(m['province']), REG.index(m['region'])]
    F.append([m['ine'], m['name'], *base, dias(hs), s, ' / '.join(alt) if alt != [plano(m['name'])] else 0, z]); n['completos' if len(hs) >= 2 else 'uno' if hs else 'nada'] += 1
    for k, l in enumerate((e or {}).get('localities') or []):
        lh = l['holidays']
        if not lh: continue
        if len(lh) == 1 and (m['ine'] in COMUN or m['province'] in TODA):
            c = '2027-' + (COMUN.get(m['ine']) or TODA[m['province']][0]); x = [h for h in hs if h['date'] == c] or ([dict(date=c, name=TODA[m['province']][1])] if m['province'] in TODA else [])
            if not x: raise SystemExit('no common day ' + m['name'])
            if lh[0]['date'] != c: lh = x[:1] + lh; n['comun'] += 1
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
