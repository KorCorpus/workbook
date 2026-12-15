# /// script
# dependencies=["pyte","pexpect"]
# ///
import sys,re,pyte,pexpect,os,time,json
S=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/runs/'
env={k:v for k,v in os.environ.items() if not k.startswith(('CLAUDE','AI_AGENT'))}; env.update(TERM='xterm-256color',COLORTERM='truecolor',LANG='ko_KR.UTF-8')
W,H=96,64
sc=pyte.Screen(W,H); st=pyte.ByteStream(sc); out={}
p=pexpect.spawn('/Users/san/.local/bin/claude',['--setting-sources','project','--model','opus',*sys.argv[2:]],cwd=S+'n5/지식 베이스',env=env,dimensions=(H,W))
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
T=json.load(open(S+'q.json'))
import shutil
for a in T[sys.argv[1]]:
    if a[0]=='cp': [shutil.copy(S+'kbsrc/'+f,S+'n5/지식 베이스/원문/') for f in a[1]]
    else: ask(*a)
p.close(force=True)
