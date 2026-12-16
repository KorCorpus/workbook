import re,json
s=open("build_terminal.py").read(); ns={}
exec(s[:s.index("home=[clean")],ns)
row,clean,txt=ns['row'],ns['clean'],ns['txt']
import unicodedata
from pathlib import Path
C={}
for f in ('q_n1','q_n2_old','q_n4','q_n1b','q_n1c'):
    if not Path(f+'.json').exists(): continue
    for k,v in json.load(open(f+'.json')).items():
        if f!='q_n1' and k in('start','home') or f=='q_n1b' and k.startswith('context'): continue
        C[k]=[[[unicodedata.normalize('NFC',a).replace('\xa0',' ').replace('/private/tmp/claude-501/s/054694452451/scratchpad/n1/설문 분석','~/설문 분석').replace('/private/tmp/claude-501/s/054694452451/scratchpad/n3/설문 분석','~/설문 분석'),b] for a,b in r] for r in v]
G=['a9b0b6','default',False,False,False]
for k,v in C.items():
    for i,r in enumerate(v):
        if '▝▝   ▝▝' in txt(r): v[i]=[[txt(r)[:11].ljust(11),r[0][1] if r[0][0].strip() else r[1][1]],['~/설문 분석',G]]
        elif '/private/tmp' in txt(r): v[i]=[['  ~/설문 분석',G]]
home=C['home']; logo=home[0:3]+[[]]; rule=next(i for i,r in enumerate(home) if txt(r).startswith('──'))
d=['default','default',False,False,False]; rest=home[rule:rule+4]; F={}
BL=logo+[rest[0],[['❯ ',d]]]+rest[2:]
F['blank']=BL; F['start']=C['start']
def typed(k,t): F[k]=logo+[rest[0],[['❯ ',d],[t,d]]]+rest[2:]
def last(v,s): return max(i for i,r in enumerate(v) if txt(r).startswith(s))
def run(k,src,begin,stop=None,n=30,drop=()):
    v=C[src+'_run']; a=last(v,begin); b=next((i for i in range(a+1,len(v)) if stop and stop in txt(v[i])),len(v))
    o=[r for i,r in enumerate(v[a:b]) if not any(x in txt(r) for x in drop)]
    while o and not txt(o[-1]): o.pop()
    o=o if len(o)>26 else logo+o
    F[k]=o[:30]
J=json.load(open('cmds.json'))
for k,t in J['typed'].items(): typed(k,t)
for a in J['run']: run(*a)
# /rewind는 명령 줄 없이 목록만 그려지므로 로고와 명령 줄을 앞에 둔다. /login은 빈 설정 폴더의 첫 실행 화면에서 선택 목록만 가져온다
v=C['rewind_run']; i=last(v,'  Rewind'); F['rewind_run']=logo+[[['❯ /rewind',['default','373737',False,False,False]]],[]]+v[i-1:i+9]
L=[[[unicodedata.normalize('NFC',a),b] for a,b in r] for r in json.load(open('q_login.json'))['c']]; i=last(L,' Claude Code can be used'); F['login_run']=logo+[[['❯ /login',['default','373737',False,False,False]]],[]]+[r for r in L[i:i+12]]
while not txt(F['login_run'][-1]): F['login_run'].pop()
# 시험 실행으로 생긴 중복 세션 두 개는 목록에서 뺀다
v=F['resume_run']; a=[i for i,r in enumerate(v) if '1 minute ago' in txt(r)]; F['resume_run']=v[:a[0]-1]+v[a[-1]+2:]
F['kb0']=[[[a.replace('~/설문 분석','~/지식 베이스'),b] for a,b in r] for r in F['blank']]
# 작업 규칙 만들기: 마지막 답변만 보인다. 임시 폴더와 작성자에 관한 문단은 뺀다
N=lambda v:[[[unicodedata.normalize('NFC',a).replace('\xa0',' '),b] for a,b in r] for r in v]
Q={k:N(v) for f in('q_n8','q_w','q_doc','q_n_a','q_n2') for k,v in json.load(open(f+'.json')).items()}
CUT={'n_doc':'파일은 설문.csv와 같은','n_pdf':'같은 검색 결과의','n_note':'인용할 때 주의할 점','n_git':'작성자 정보','w_git':'작성자 정보'}; RULES=['r_perf','r_dir','w_goal','w_rule','w_git','n_doc','n_search','n_pdf','n_note','n_git','n_q','n_check']; RULES=[k for k in RULES if k+'_run' in Q]
for k in RULES:
    v=Q[k+'_run']; z=last(v,'✻'); a=max(i for i in range(z) if txt(v[i]).startswith('⏺')); c=next((i for i in range(a,-1,-1) if txt(v[i]).startswith('❯ ')),None); e=next((i for i in range(a,z) if k in CUT and CUT[k] in txt(v[i])),z); o=[v[c] if c is not None else [['❯ '+J['typed'][k],['default','373737',False,False,False]]],[]]+v[a:e]   # 명령 줄이 화면 밖으로 밀려났으면 다시 적는다
    while not txt(o[-1]): o.pop()
    F[k+'_run']=o[:30]
# 일반 터미널: MCP 연결 명령과 실제 출력(설정 파일 경로만 줄임)
m='claude mcp add --scope user aside -- aside mcp'; sh=lambda t:[[['work % '+t,d]]]
F['sh0']=sh(''); F['a_mcp']=sh(m); F['a_mcp_run']=sh(m)+[[['Added stdio MCP server aside with command: aside mcp to user config',d]],[['File modified: ~/.claude.json',d]],[['work % ',d]]]
# 화면에 보이는 폴더와 세션 이름은 ‘데이터 분석’으로 통일한다(구분선은 줄어든 세 칸만큼 늘린다)
for v in F.values():
    for x in v:
        ks=[k for k,_ in x]   # 이름이 낱말마다 나뉜 구분선은 한 조각으로 합친다
        if '설문' in ks and '응답' in ks: i=ks.index('설문'); j=ks.index('분석',i); x[i:j+1]=[['설문 응답 분석',x[i][1]]]
        if '──' in txt(x) and '설문 응답 분석' in txt(x): i=next(i for i,(a,_) in enumerate(x) if '──' in a); x[i]=['───'+x[i][0],x[i][1]]
        for i,(a,c) in enumerate(x): x[i]=[a.replace('설문 응답 분석','데이터 분석').replace('설문 분석','데이터 분석'),c]
out={k:''.join(f'<div>{row(r)}</div>' for r in v) for k,v in F.items()}
for k,v in F.items():
    if k in RULES or k[:2] in('r_','w_','n_') and k.endswith('_run') or k in('zz','rewind_run','context_run','export_run','compact_run','clear_run','resume_run'): print('==',k); [print(i,txt(r)) for i,r in enumerate(v)]
bad=[k for k,v in out.items() if '/private/' in v or 'claude-501' in v or '/Users/' in v]; print('개인 경로 남은 화면',bad)
Path.home().joinpath('Documents/강의/20261223_연세대학교 특강/워크북/js/terminal.js').write_text('// 실제 Claude Code v2.1.346 실행 화면(2026-12-12). 작업 폴더와 세션 이름만 ‘데이터 분석’으로 바꿈\nconst TERM = '+json.dumps(out,ensure_ascii=False,indent=0)+';\n')
