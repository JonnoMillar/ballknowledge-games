import sys,os,numpy as np,cv2
from PIL import Image
S=sys.argv[1]; A='../board-journey-a12d02/design-drafts/room/img/src/'; O='public/journey/room/'
P=np.asarray(Image.open(A+'phone2.png').convert('RGB')).astype(np.float32); D=np.asarray(Image.open(A+'desk-wide-final.png').convert('RGB')).astype(np.float32)
H,W=P.shape[:2]; K=W/760; SD=600; T=700
plain=D[75:1800,4530:4920]                       # the desk room's own empty wall
pad=lambda a,t,b,l,r: np.pad(a,((t,b),(l,r),(0,0)),'reflect')
def wall(h,w):
    a=plain
    while a.shape[0]<h: a=np.concatenate([a,a[::-1]],0)
    while a.shape[1]<w: a=np.concatenate([a,a[:,::-1]],1)
    return a[:h,:w].copy()
RAIL,SHELF=54,3118
mean=plain.reshape(-1,3).mean(0)
def light(col,sig):                               # how lit the picture's own wall is down one edge, against the plain wall
    c=np.median(col,axis=1); c=cv2.GaussianBlur(c.reshape(-1,1,3),(1,0),sigmaX=1e-3+0.1,sigmaY=sig) if sig else c.reshape(-1,1,3)
    return c.reshape(-1,3)/mean
canvas=np.zeros((T+H,W+2*SD,3),np.float32)
# sides: wall between the rail and the shelf
n=SHELF-RAIL
for side in (0,1):
    w=wall(n,SD); 
    if side==1: w=w[:,::-1]
    col=P[RAIL:SHELF,4:34] if side==0 else P[RAIL:SHELF,W-40:W-6]
    c=np.median(col,axis=1); c=cv2.GaussianBlur(c.reshape(-1,1,3),(1,0),sigmaX=0.1,sigmaY=3 if side==0 else 40).reshape(-1,3)-mean   # what the light adds
    dist=np.arange(SD)[::-1] if side==0 else np.arange(SD)
    ys=np.clip(np.arange(n)[:,None]+(0.56*dist[None,:] if side==0 else 0*dist[None,:]),0,n-1).astype(int)
    f=np.clip(dist/(520. if side==0 else 300.),0,1)[None,:,None]; f=f*f*(3-2*f)
    base=np.percentile(c,25,axis=0)
    x0=0 if side==0 else SD+W
    lum=np.clip(w.mean(2,keepdims=True)/mean.mean(),0,1)                # a dark groove takes less of the light
    canvas[T+RAIL:T+SHELF,x0:x0+SD]=np.minimum(w,mean*1.25+6 if side==0 else 255)+(c[ys]*(1-f)+base*f)*lum**1.5
def mirror(rows,l,r):
    left=np.pad(rows[:,1:l+1],((0,0),(0,max(0,SD-l)),(0,0)),'reflect')[:,:SD][:,::-1]; rr=rows[:,-r-1:-1][:,::-1]
    right=np.pad(rr,((0,0),(0,max(0,SD-r)),(0,0)),'reflect')[:,:SD]
    return left,right
for y0,y1,l,r in ((0,RAIL,560,560),(SHELF,H,480,420)):
    a,b=mirror(P[y0:y1],l,r); canvas[T+y0:T+y1,:SD]=a; canvas[T+y0:T+y1,SD+W:]=b
TOP=3276                                          # the shelf's top face: its light runs down to the left
cl=cv2.resize(P[SHELF:TOP,2086:2156],(300,TOP-SHELF),interpolation=cv2.INTER_CUBIC); cl=np.concatenate([cl[:,::-1],cl],1)
canvas[T+SHELF:T+TOP,SD+W:]=cl[:,::-1]
c=P[SHELF:TOP,2:14].mean(1); ref=P[SHELF:TOP,2086:2156].mean(1); m=TOP-SHELF; d=np.arange(SD)[::-1]
ys=np.clip(np.arange(m)[:,None]-0.78*d[None,:],0,m-1).astype(int); f=np.clip(d/560.,0,1)[None,:,None]
canvas[T+SHELF:T+TOP,:SD]=cl+(c[ys]-ref[ys])*(1-0.85*f)
canvas[T:,SD:SD+W]=P
up=wall(T,W+2*SD); g=np.ones((T,1,1),np.float32); d=np.arange(T)[::-1]; up*= (1-0.25*np.exp(-d/14.))[:,None,None]
# the wall above the rail takes the colour of the picture's wall below it
c=np.median(P[60:240,1600:2140].reshape(-1,3),axis=0); up*=c/np.median(plain.reshape(-1,3),axis=0)*1.0
canvas[:T]=up
# soften the two joins a little
for x in (SD,SD+W):
    b=canvas[T+RAIL:T+SHELF,x-6:x+6]; canvas[T+RAIL:T+SHELF,x-6:x+6]=cv2.GaussianBlur(b,(5,1),0)
img=np.clip(canvas,0,255).astype(np.uint8)
def tall(a,D,y0,y1):                              # the board and wall drawn D units taller, eased so no straight line kinks
    top=T+y0*K; h=(y1-y0)*K; d=D*K; t=np.linspace(0,1,4000); e=30*t**2*(1-t)**2; e/=e.mean(); m=np.cumsum(1+d/h*e); m=(m-m[0])/(m[-1]-m[0])
    ho=int(round(a.shape[0]+d)); y=np.arange(ho,dtype=np.float32); src=y.copy(); q=(y-top)/(h+d); mid=(q>0)&(q<1); src[mid]=top+np.interp(q[mid],m,t)*h; src[q>=1]=y[q>=1]-d
    xs=np.tile(np.arange(a.shape[1],dtype=np.float32),(ho,1)); return cv2.remap(a,xs,np.tile(src[:,None].astype(np.float32),(1,a.shape[1])),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
TL=tall(img,160,370,757)
# the short laptop picture: board and window only, the shelf's things that stood in front painted back to wall and frame
E=400; dk=D.copy(); k=2.5; X=lambda u:int((u+238)*k)
y0,y1=int(545*k),int(628*k)
def planks(a,b,ref):                              # carry the wall straight down from a clear row
    r=dk[int(ref*k)-60:int(ref*k),X(a):X(b)]; n=y1-y0; r=np.concatenate([r[::-1],r,r[::-1],r],0)
    while r.shape[0]<n: r=np.concatenate([r,r[::-1]],0)
    dk[y0:y1,X(a):X(b)]=r[:n]
planks(1229,1550,545)
R=lambda y:int(y*k)
def put(a,b,r0,r1,c,s0=None):                     # copy a clear piece of frame over what stood in front of it
    s0=r0 if s0 is None else s0; h=R(r1)-R(r0); dk[R(r0):R(r1),X(a):X(b)]=D[R(s0):R(s0)+h,X(c):X(c)+X(b)-X(a)]
put(1030,1158,567,612,866); put(1158,1172,575,612,948); put(1218,1229,556,605,1218,505); put(455,516,590,608,520)
sh=np.concatenate([dk[:,1:E+1][:,::-1],dk,dk[:,-E-1:-1][:,::-1]],1)[:int(622*k)]
np.save(S+'/x.npy',np.zeros(1))
def save(a,name,widths):
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8)); print(name,im.size)
    for f in os.listdir(O):
        if f.startswith(name+'-'): os.remove(O+f)
    for w in widths:
        fn=f'{O}{name}-{w}.webp'; im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(fn,quality=80 if w<2000 else 74,method=6); print(' ',w,os.path.getsize(fn)//1024,'KB')
    im.resize((im.width//3,im.height//3)).save(f'{S}/v-{name}.jpg')
save(img,'phone',(900,1400,1900,2600)); save(TL,'tall',(900,1400,1900,2600)); save(sh,'short',(1600,2400,3200))
