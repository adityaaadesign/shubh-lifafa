"""Places for the QR to sit, painted to belong to each look, plus the small painted centres.
Every ground stays pale and quiet under the code so dark modules keep strong contrast."""
import sys; sys.path.insert(0,'py')
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
import comp
O='D:/Code/shagun/design/art/looks/'
L=Image.LANCZOS
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def noise(n,s,seed):
    g=np.random.default_rng(seed).normal(0,1,(n,n)).astype(np.float32); return np.asarray(Image.fromarray((g*40+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32)-128
def polar(N): yy,xx=np.mgrid[0:N,0:N].astype(np.float32); x,y=(xx-N/2)/(N/2),(yy-N/2)/(N/2); return np.hypot(x,y),np.arctan2(y,x),x,y
def save(rgb,a,name,px=None):
    i=Image.fromarray(np.dstack([rgb.clip(0,255),(a*255).clip(0,255)]).astype(np.uint8),'RGBA')
    if px: i=i.resize((px,int(px*i.height/i.width)),L)
    i.save(O+name,quality=90); return i
def drop(i,pad,k=.45,r=22,dy=14):
    W=Image.new('RGBA',(i.width+2*pad,i.height+2*pad)); s=Image.new('RGBA',W.size); z=Image.new('RGBA',i.size,(4,16,10,0)); z.putalpha(i.getchannel('A').point(lambda v:int(v*k))); s.paste(z,(pad,pad+dy)); W.alpha_composite(s.filter(ImageFilter.GaussianBlur(r))); W.alpha_composite(i,(pad,pad)); return W
def leaf_pad():
    N=1600; r,t,x,y=polar(N); rg=np.random.default_rng(4)
    edge=.925+.012*np.sin(t*7+.6)+.010*np.sin(t*12+2)+.006*np.sin(t*23+1)
    a=1-ss(r,edge-.004,edge+.004); q=r/edge
    K=22; w=t+.05*np.sin(r*5+1)+.018*np.sin(r*13); v=np.abs(((w/(2*np.pi)*K+.5)%1)-.5)*2*np.pi/K*r   # distance to the nearest rib
    rib=1-ss(v,.004,.012); half=np.abs(((w/(2*np.pi)*K)%1)-.5)*2*np.pi/K*r; fork=(1-ss(half,.003,.009))*ss(q,.80,.9)
    base=np.array([222,222,182],np.float32); rim=np.array([104,136,88],np.float32); dark=np.array([44,80,54],np.float32)
    k=ss(q,.86,1.0)[...,None]; c=base*(1-k)+rim*k
    rs=(.30*ss(q,.08,.5)+.5*ss(q,.80,.95))[...,None]; vc=np.array([150,178,116])*(1-k)+np.array([232,238,200])*k; c=c*(1-rib[...,None]*rs)+vc*rib[...,None]*rs
    c=c*(1-fork[...,None]*.6)+np.array([222,232,190])*fork[...,None]*.6
    c+= (np.cos(w*K)*5*ss(q,.2,1))[...,None]                       # each fold catches a little light
    e=(ss(q,.975,.99))[...,None]; c=c*(1-e*.75)+dark*e*.75
    c+=(noise(N,1.1,1)*.5+noise(N,5,7)*.9+noise(N,14,2)*1.2)[...,None]
    i=save(c,a,'a-ground.webp'); drop(i,60).resize((1000,1000),L).save(O+'a-ground.webp',quality=90)
def foil_disc():
    N=1400; r,t,x,y=polar(N); a=1-ss(r,.955,.962)
    sh=.5+.5*np.cos(t*2+2.2); lo,hi=np.array([232,199,126],np.float32),np.array([250,232,182],np.float32); m=(.25+.6*sh*np.clip(r+.25,0,1)+.12)[...,None].clip(0,1); c=lo*(1-m)+hi*m
    c+=(noise(N,.9,5)*.4+noise(N,9,6)*1.0)[...,None]; dk=np.array([18,48,31],np.float32)
    g=((r>.885)&(r<.897)).astype(np.float32); th=((t/(2*np.pi)*96)%1-.5)*2*np.pi/96*r; bead=1-ss(np.hypot(th,r-.925),.010,.014); g=np.maximum(g,bead)[...,None]*.9
    c=c*(1-g)+dk*g; save(c,a,'d-ground.webp',900)
def rosette(b,cx,cy,rad,rot,size):
    s=int(rad*1.15); c=b.crop((cx-s,cy-s,cx+s,cy+s)); m=Image.new('L',c.size,0); ImageDraw.Draw(m).ellipse([s-rad,s-rad,s+rad,s+rad],fill=255); a=np.minimum(np.asarray(m.filter(ImageFilter.GaussianBlur(1))),np.asarray(c.getchannel('A')))
    p=np.asarray(c).astype(np.float32); yy,xx=np.mgrid[0:2*s,0:2*s]; rr=np.hypot(xx-s,yy-s)/rad; green=(p[...,1]>84)&(p[...,1]-p[...,2]>26)|(rr<.45); g=Image.fromarray((green*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)); a=np.minimum(a,np.asarray(g.filter(ImageFilter.GaussianBlur(.7)))); c.putalpha(Image.fromarray(a)); f=size/(2*s); return c.resize((size,size),L).rotate(rot,Image.BICUBIC)
SPOTS=[(1538,358,66),(1226,374,64),(1076,350,72),(1134,190,84),(1306,190,84),(735,88,96)]
def panel():
    W,H=1100,1330; S=2; m=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(m); X0,X1,Y0,Y1=70,W-70,50,H-70; w=X1-X0
    # a shallow cusped arch: enough to read as a garden window without stealing height from the code
    def bez(p,n=40):
        t=np.linspace(0,1,n)[:,None]; p=np.array(p,float); return (1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]
    P=[(X0,Y1),(X0,Y0+190)]; h=[bez([(0,190),(0,150),(.05,135),(.10,120)]),bez([(.10,120),(.14,78),(.24,84),(.29,58)]),bez([(.29,58),(.36,38),(.45,34),(.5,0)])]
    left=[(X0+p[0]*w,Y0+p[1]) for q in h for p in q]; right=[(X0+X1-x,y) for x,y in left[::-1]]; poly=P[:1]+left+right+[(X1,Y1)]
    d.polygon([(x*S,y*S) for x,y in poly],fill=255); m=m.resize((W,H),L)
    er=lambda n:m.filter(ImageFilter.GaussianBlur(n/2)).point(lambda v:255 if v>250 else 0).filter(ImageFilter.GaussianBlur(1.2))
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); f=(.5+.5*np.cos((xx/W+yy/H)*4.2))[...,None]; gold=np.array([150,106,40])*(1-f)+np.array([238,210,138])*f
    N=1400; n=(noise(N,1,8)*.4+noise(N,16,9)*1.1)[:H,:W,None]; face=np.array([238,214,164],np.float32)*(1.03-.06*(yy/H)[...,None])+n
    A=lambda i:np.asarray(i).astype(np.float32)[...,None]/255
    a0,a1,a2,a3=A(m),A(er(16)),A(er(26)),A(er(33)); c=gold*(1-a1)+np.array([124,31,38])*a1; c=c*(1-a2)+gold*a2; c=c*(1-a3)+face*a3
    i=Image.fromarray(np.dstack([c.clip(0,255),a0[...,0]*255]).astype(np.uint8),'RGBA'); i=drop(i,60,.5,20,12); b=Image.open('cut/branch.png').convert('RGBA')
    rg=np.random.default_rng(3); by=H+60-78
    # leaves of the same branch grow over the foot of the window
    for sd in(0,1):
        for k,(dx,dy,sz) in enumerate([(18,-118,180),(95,-10,200),(0,-20,215),(190,44,170),(60,62,215),(262,74,140),(150,88,170)]):
            r=rosette(b,*SPOTS[(k+sd*2)%len(SPOTS)],float(rg.uniform(-60,60)),sz); x=60+70+dx-60 if sd==0 else i.width-(60+70+dx-60); y=by+dy
            sh=Image.new('RGBA',i.size); z=Image.new('RGBA',r.size,(20,6,6,0)); z.putalpha(r.getchannel('A').point(lambda v:int(v*.5))); sh.paste(z,(int(x-sz/2),int(y-sz/2+7))); i.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6))); i.alpha_composite(r,(max(0,int(x-sz/2)),min(i.height-sz,int(y-sz/2))))
    print('panel',i.size); i.save(O+'b-ground.webp',quality=90)
def centres():
    l=comp.flower('l9'); l=l.crop((0,0,l.width,int(l.height*.70))); bb=l.getchannel('A').getbbox(); l=l.crop(bb); s=max(l.size); W=Image.new('RGBA',(s,s)); W.alpha_composite(l,((s-l.width)//2,(s-l.height)//2)); W.resize((320,320),L).save(O+'a-centre.webp',quality=92)
    b=Image.open('cut/branch.png').convert('RGBA'); rosette(b,1538,358,66,0,320).save(O+'b-centre.webp',quality=92)
    m=Image.open('cut/marigold.png').convert('RGBA'); cx,cy=276,548; c=m.crop((cx-112,cy-112,cx+112,cy+112)); a=np.asarray(c).astype(np.float32); yy,xx=np.mgrid[0:224,0:224]; or_=(a[...,0]>185)&(a[...,2]<120)&(a[...,0]-a[...,2]>90); k=Image.fromarray((or_*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)); e=Image.new('L',(224,224),0); ImageDraw.Draw(e).ellipse([17,24,207,203],fill=255); c.putalpha(Image.fromarray(np.minimum(np.asarray(k),np.asarray(e))).filter(ImageFilter.GaussianBlur(1))); c.resize((320,320),L).save(O+'c-centre.webp',quality=92)
    g=Image.open('cut/goldlotus.png').convert('RGBA'); c=g.crop((745,745,1055,1055)); a=np.asarray(c.getchannel('A')).astype(np.float32); yy,xx=np.mgrid[0:310,0:310]; r=np.hypot(xx-155,yy-155); a=a*(r<150); o=np.zeros((310,310,4),np.uint8); o[...,:3]=(12,34,25); o[...,3]=a.astype(np.uint8); Image.fromarray(o,'RGBA').resize((320,320),L).save(O+'d-centre.webp',quality=92)
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor as T
    with T(4) as e: [f.result() for f in [e.submit(x) for x in(leaf_pad,foil_disc,panel,centres)]]
    W=Image.new('RGB',(2000,1000),'#5a5a5a'); x=0
    for n in 'abd': i=Image.open(O+n+'-ground.webp').convert('RGBA'); i.thumbnail((640,660)); W.paste(i,(x,0),i); x+=660
    x=0
    for n in 'abcd': i=Image.open(O+n+'-centre.webp').convert('RGBA'); W.paste('#E8D6A8',(x,670,x+320,990)); W.paste(i,(x,670),i); x+=340
    W.save('grounds.jpg',quality=88)
