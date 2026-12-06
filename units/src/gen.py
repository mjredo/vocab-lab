# Builds units/unit<N>.json from units/src/u<N>.py and validates it.  python3 units/src/gen.py 8 9 ...
import json,re,sys,importlib.util,os,collections
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.dirname(HERE)
BOLD=re.compile(r'\*\*([^*|]+)(?:\|([^*]+))?\*\*')
def check(u):
    errs=[];W=u['words'];names=[w['w'] for w in W]
    if len(W)!=20:errs.append(f"{len(W)} words")
    for w in W:
        for k in('w','pos','def','syn','ant','phr','ctx'):
            if k not in w:errs.append(f"{w.get('w')} missing {k}")
        if len(w['ctx'])<2 or any(c.count('___')!=1 for c in w['ctx']):errs.append(f"{w['w']} ctx")
        if w['w'].lower() not in w['phr'].lower() and w['w'][:-2].lower() not in w['phr'].lower():errs.append(f"{w['w']} phr lacks word")
        if len(w['syn'])<1:errs.append(f"{w['w']} few syn")
    terms=collections.defaultdict(set)
    for w in W:
        for t in w['syn']+w['ant']:terms[t.lower()].add(w['w'])
        for t in w['syn']+w['ant']:
            if t.lower() in names:errs.append(f"{w['w']}: term '{t}' is a unit word")
    for t,ws in terms.items():
        if len(ws)>1:print(f"  note: term '{t}' shared by {sorted(ws)} (check avoid lists)")
    seen=collections.Counter()
    for p in u['passages']:
        ws=[(m.group(2) or m.group(1)).lower() for para in p['paras'] for m in BOLD.finditer(para)]
        if len(ws)!=5:errs.append(f"passage '{p['title']}' has {len(ws)} bold")
        for x in ws:
            if x not in names:errs.append(f"bold '{x}' not a unit word")
            seen[x]+=1
        for q in p.get('qs',[]):
            if len(q['wrong'])!=3 or q['a'] in q['wrong']:errs.append(f"bad comp q {q['q']}")
        if len(p.get('qs',[]))<2:errs.append(f"passage '{p['title']}' needs qs")
        rest=[w for w in W if w['w'] not in ws]
        if sum(1 for w in rest if w['ant'])<4:errs.append(f"passage '{p['title']}': <4 antonym words left")
    for n in names:
        if seen[n]!=1:errs.append(f"'{n}' bolded {seen[n]}x")
    return errs
ok=True
for n in sys.argv[1:]:
    spec=importlib.util.spec_from_file_location('u',os.path.join(HERE,f'u{n}.py'));m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
    e=check(m.U)
    if e:ok=False;print(f"Unit {n}: "+"\n  ".join(['ERRORS']+e))
    else:print(f"Unit {n}: ok")
    json.dump(m.U,open(os.path.join(OUT,f'unit{n}.json'),'w'),ensure_ascii=False,indent=1)
sys.exit(0 if ok else 1)
