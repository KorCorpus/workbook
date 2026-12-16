# /// script
# dependencies=["opencv-python-headless","numpy","pillow"]
# ///
import cv2,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
H=Path.home(); A=H/'Documents/강의/20261223_연세대학교 특강/tmp/appx'; O=H/'Documents/강의/20261223_연세대학교 특강/워크북/assets/screens'; O.mkdir(exist_ok=True)
rd=lambda p:cv2.imdecode(np.fromfile(str(p),np.uint8),1)
def full(n): return cv2.resize(rd(A/'dark'/f'{n}.png'),(2400,1520),interpolation=cv2.INTER_LANCZOS4)
def put(f,k,x,y,clip=None):
    b=rd(A/'dark'/f'b{k:02}.png'); h,w=b.shape[:2]; X,Y=x*2,y*2
    m=(np.abs(b.astype(int)-np.array([63,112,224])).max(2)<46).astype(np.uint8)
    # 덧그린 주황 테두리만: 가로세로 긴 선
    ln=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((1,26),np.uint8))|cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((26,1),np.uint8))
    if ln.any():
        n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(ln,np.ones((25,25),np.uint8)))
        ok=np.ones((h,w),bool)
        for a,b_,c,d,_ in st[1:]:
            sub=np.zeros((h,w),bool); sub[b_:b_+d,a:a+c]=True; i=24 if k!=12 else 999
            if i<99: sub[b_+i:b_+d-i,a+i:a+c-i]=False; ok&=~sub
    else: ok=np.ones((h,w),bool)
    if clip:
        c=np.zeros((h,w),bool); x0,y0,x1,y1=[v*2 for v in clip]; c[max(0,y0-Y):max(0,y1-Y),max(0,x0-X):max(0,x1-X)]=True; ok&=c
    t=f[Y:Y+h,X:X+w]; ok=ok[:t.shape[0],:t.shape[1]]; t[ok]=b[:t.shape[0],:t.shape[1]][ok]
def hide(f,x,y,w,h):
    r=f[y*2:(y+h)*2,x*2:(x+w)*2]; r[:]=np.median(r.reshape(-1,3),0)
def acct(f): hide(f,50,642,294,78)
def recent(f,x0=425,x1=740): hide(f,x0,408,x1-x0,176)
def save(n,f): cv2.imencode('.webp',f,[cv2.IMWRITE_WEBP_QUALITY,88])[1].tofile(str(O/f'{n}.webp'))
f=full('d_welcome'); put(f,2,120,95); save('welcome',f)
f=full('d_theme'); put(f,3,120,95); save('theme',f)
f=full('d_chat'); put(f,4,560,0); hide(f,405,412,195,172); save('chat',f)
f=full('d_main'); put(f,5,0,0); recent(f); save('main',f); top=f
f=full('d_search'); put(f,6,0,30); recent(f); f[:60,:1100]=top[:60,:1100]; save('search',f)
g=f.copy(); hide(g,60,74,180,22); hide(g,48,108,297,617); save('search0',g)
f=full('d_trust'); put(f,8,360,222); save('trust',f)
f=full('d_installed'); put(f,9,0,30); save('installed',f)
f=full('d_login'); put(f,10,775,75); hide(f,356,474,820,74); save('login',f)
f=full('d_claude'); put(f,11,0,0,(0,0,336,68)); acct(f); save('claude',f)
f=full('d_newsession'); put(f,11,0,0); o=f.copy(); put(f,12,770,200)
for x,y in ((1159,235),(1064,618)): f[(y-16)*2:(y+16)*2,(x-16)*2:(x+16)*2]=o[(y-16)*2:(y+16)*2,(x-16)*2:(x+16)*2]
acct(f); save('newsession',f)
for k,n in ((13,1),(14,2),(16,3)):
    f=full(f'd_prompt{n}'); put(f,k,770,560,(794,641,1175,706)); acct(f); save(f'prompt{n}',f)
    if n==1:
        g=f.copy(); hide(g,797,647,372,26); save('prompt0',g)
g=g.copy(); put(g,17,700,0,(700,0,1200,30)); save('prompt9',g)
f=full('d_term_cmd'); put(f,18,352,436); acct(f); save('termcmd',f); f[948:988,1212:1332]=f[1060:1100,1212:1332]; save('term0',f)
f=full('d_term_run'); put(f,19,352,436); acct(f); hide(f,440,518,460,16); hide(f,365,543,600,66); hide(f,365,686,160,16); save('run',f)
# 브라우저: 주소 창은 그린 것, 아래 화면은 실제 사이트
p=Image.new('RGB',(2400,1520),'#202326'); d=ImageDraw.Draw(p)
for i,c in enumerate(('#FF5F57','#FEBC2E','#28C840')): d.ellipse((36+i*44,48,60+i*44,72),fill=c)
d.rounded_rectangle((420,24,1980,96),36,fill='#34383C'); d.rectangle((0,120,2400,1520),fill='#FFFFFF'); e=p.copy()
ImageDraw.Draw(e).text((470,60),'code.visualstudio.com',font=ImageFont.truetype('/System/Library/Fonts/SFNS.ttf',34),fill='#F2F4F5',anchor='lm')
print('주소 너비',ImageFont.truetype('/System/Library/Fonts/SFNS.ttf',34).getlength('code.visualstudio.com'))
tb=lambda i:cv2.cvtColor(np.array(i),cv2.COLOR_RGB2BGR)
save('browser0',tb(p)); save('browser1',tb(e))
f=full('../m_download'); put(f,1,180,0); z=tb(e); z[120:]=f[:1400]; save('download',z)
