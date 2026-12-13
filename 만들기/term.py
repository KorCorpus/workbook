import json,re,html,unicodedata
from pathlib import Path
S=Path('/private/tmp/claude-501/s/054694452451/scratchpad'); c=json.load(open(S/'cap.json'))
txt=lambda r:''.join(s for s,_ in r).rstrip()
wd=lambda s:sum(2 if unicodedata.east_asian_width(x) in 'WF' else 0 if unicodedata.combining(x) else 1 for x in s)
for k,v in c.items(): c[k]=[[[unicodedata.normalize('NFC',s).replace('\xa0',' '),a] for s,a in r] for r in v]
def row(r):
    o=''
    for s,(fg,bg,b,rev,it) in r:
        col=lambda v,d:d if v=='default' else '#'+v if re.fullmatch('[0-9a-f]{6}',v) else {'red':'#FF6B6B','green':'#5AD17F','blue':'#6CA8FF','cyan':'#5CC8D7','white':'#E6E8EA','black':'#16181A','brown':'#E5C07B','magenta':'#C792EA'}.get(v,'#A9B0B6')
        f,g=col(fg,'#E6E8EA'),col(bg,'')
        if rev: f,g='#16181A',(col(fg,'#E6E8EA'))
        if it: pass
        st=f'color:{f}'+(f';background:{g}' if g else '')+(';font-weight:700' if b else '')
        for p in re.findall(r'[ -~]+|[^ -~]+',s):
            e=html.escape(p); n=wd(p)
            o+=f'<span style="{st}">{e}</span>' if p.isascii() else f'<span class="w" style="{st};width:{n}ch">{e}</span>' if n==len(p) else f'<span style="{st}">'+''.join(f'<i style="width:{wd(x)}ch">{html.escape(x)}</i>' for x in p)+'</span>'
    return o
def clean(r):
    t=txt(r)
    if '/private/tmp' in t: return [[s if '/private/tmp' not in s else re.sub(r'/private/tmp\S*demo','~/work',s),a] for s,a in r]
    return r
home=[clean(r) for r in c['home']]; i=next(i for i,r in enumerate(home) if 'Claude Code v' in txt(r)); logo=home[i:i+3]+[[]]
rule=next(i for i,r in enumerate(home) if txt(r).startswith('──'))
d=['default','default',False,False,False]; F={}
rest=home[rule:]
F['blank']=logo+[rest[0],[['❯',d],[' ',d]]]+rest[2:]
F['start']=[clean(r) for r in c['start']]
for n in 'usage model effort rename btw'.split():
    t=[clean(r) for r in c[n+'_typed']]; p=max(i for i,r in enumerate(t) if txt(r).startswith('❯ /'+n)); q=t[p-1]
    F[n+'_typed']=logo+[rest[0]]+t[p:]
    r=[clean(x) for x in c[n+'_run']]; p=max(i for i,x in enumerate(r) if txt(x).startswith('❯ /'+n)); F[n+'_run']=logo+r[p:]
out={}
for k,v in F.items():
    v=v[:30]
    while v and not txt(v[-1]): v.pop()
    out[k]=''.join(f'<div>{row(r)}</div>' for r in v); print('==',k); [print(i,txt(r)) for i,r in enumerate(v)]
Path.home().joinpath('Desktop/클로드코드 강의/워크북/화면/터미널.js').write_text('// 실제 Claude Code v2.1.346 실행 화면(2026-12-12). 작업 폴더 이름만 ~/work로 바꿈\nconst TERM = '+json.dumps(out,ensure_ascii=False,indent=0)+';\n')
