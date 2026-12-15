# /// script
# dependencies=["pyte","pexpect"]
# ///
import unicodedata,sys,re,pyte,pexpect,os,time,json
S=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/runs/'
env={k:v for k,v in os.environ.items() if not k.startswith(('CLAUDE','AI_AGENT'))}; env.update(TERM='xterm-256color',COLORTERM='truecolor',LANG='ko_KR.UTF-8',GIT_AUTHOR_NAME='learner',GIT_AUTHOR_EMAIL='learner@example.com',GIT_COMMITTER_NAME='learner',GIT_COMMITTER_EMAIL='learner@example.com')
W,H=96,64
sc=pyte.Screen(W,H); st=pyte.ByteStream(sc); out={}
p=pexpect.spawn('/Users/san/.local/bin/claude',['--setting-sources','project','--model','opus',*sys.argv[2:]],cwd=S+'n11/지식 베이스',env=env,dimensions=(H,W))
def w(t):
    e=time.time()+t
    while time.time()<e:
        try: st.feed(re.sub(rb'\x1b\[[<>=?][0-9;]*u',b'',p.read_nonblocking(65536,0.2)))
        except pexpect.TIMEOUT: pass
        except pexpect.EOF: return
def shot(n):
    rows=[]
    for y in range(H):
        r=[];
        for x in range(W):
            c=sc.buffer[y][x]
            if c.data=='' : continue
            k=[c.fg,c.bg,c.bold,c.reverse,c.italics]
            if r and r[-1][1]==k: r[-1][0]+=c.data
            else: r.append([c.data,k])
        rows.append(r)
    out[n]=rows; print('####',n); print('\n'.join(l.rstrip() for l in sc.display if l.strip()))
w(7); shot('start')
if 'trust' in '\n'.join(sc.display).lower(): p.send('\x1b[B'); w(1); p.send('\r'); w(7)
shot('home')

def idle(m):
    e=time.time()+m; w(3)
    while time.time()<e:
        a='\n'.join(sc.display); w(2.5)
        if 'esc to interrupt' not in a and a=='\n'.join(sc.display): return
def ask(n,c,m,esc=False):
    p.send(c); w(1.5); shot(n+'_typed'); p.send('\r'); idle(m); shot(n+'_run')
    if esc: p.send('\x1b'); w(1.5)
    json.dump(out,open(S+'q_'+sys.argv[1]+'.json','w'),ensure_ascii=False)


R={'n_search':'Aside로 KCI에서 ‘신어’를 검색하고 논문 10편의 제목, 저자, 연도를 표로 정리해 줘.',
'n_pdf':'그중 오픈 액세스 논문 5편의 PDF를 원문 폴더에 저장해 줘.',
'n_note':'원문의 PDF를 읽고 논문별, 개념별 Obsidian 노트를 만들어 [[링크]]로 연결해 줘.',
'n_git':'Git 저장소를 초기화하고 노트를 커밋해 줘. PDF는 .gitignore에 추가해 줘.',
'n_q':'신어의 정의가 논문마다 어떻게 달라? 노트에만 근거해 답하고 논문과 쪽수를 표시해 줘.',
'n_check':'답변의 인용을 원문 PDF와 대조해 틀린 부분을 노트에서 수정해 줘.'}
for t in R.values(): assert sum(2 if unicodedata.east_asian_width(x) in 'WF' else 1 for x in t)<92,t
json.dump(R,open(S+'rules_n.json','w'),ensure_ascii=False)
for k,t in R.items(): ask(k,t,900)
p.close(force=True)
