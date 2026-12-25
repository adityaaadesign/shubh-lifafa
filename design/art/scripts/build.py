import sys,os; sys.path.insert(0,'py')
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageEnhance
import comp; from comp import flower,leaf,tint
from concurrent.futures import ProcessPoolExecutor as E
O='D:/Code/shagun/design/art/looks'; PW,PH=1654,2339; U=PW/100
def fitw(i,w): return i.resize((int(w),int(w*i.height/i.width)),Image.LANCZOS)
def paper(w,h,col,seed=1,amt=5):
    c=np.array([int(col[i:i+2],16) for i in(1,3,5)],np.float32); g=np.random.default_rng(seed).normal(0,1,(h,w)).astype(np.float32)
    n=np.asarray(Image.fromarray((g*30+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9))).astype(np.float32)-128
    yy,xx=np.mgrid[0:h,0:w]; v=1.05-.13*(((xx/w-.5)**2+(yy/h-.42)**2)); return Image.fromarray((c*v[...,None]+n[...,None]*amt/14).clip(0,255).astype(np.uint8)).convert('RGBA')
GOLD=lambda s:Image.open('cut/goldlotus.png').resize((int(s),int(s)),Image.LANCZOS)
def fade(i,k): i=i.copy(); i.putalpha(i.getchannel('A').point(lambda v:int(v*k))); return i
def diaper(b,step,k=.16):
    w,h=b.size; l=Image.new('RGBA',(w*2,h*2)); d=ImageDraw.Draw(l); s=step*2
    for x in range(-h*2,w*2+h*2,s): d.line([(x,0),(x+h*2,h*2)],fill=(209,170,85,int(255*k)),width=2); d.line([(x,0),(x-h*2,h*2)],fill=(209,170,85,int(255*k)),width=2)
    b.alpha_composite(l.resize((w,h),Image.LANCZOS))
def frame(b,m,wd):
    w,h=b.size; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); a=(.5+.5*np.cos((xx/w+yy/h)*4.2))[...,None]; c=np.array([150,106,40])*(1-a)+np.array([236,208,136])*a
    k=Image.new('L',(w,h),0); d=ImageDraw.Draw(k); d.rectangle([m,m,w-m,h-m],outline=255,width=wd); d.rectangle([m+wd*3,m+wd*3,w-m-wd*3,h-m-wd*3],outline=140,width=max(1,wd//3)); f=Image.fromarray(c.astype(np.uint8)).convert('RGBA'); f.putalpha(k); b.alpha_composite(f)
def shadow(b,i,x,y,k=.35,r=7,dy=8):
    s=Image.new('RGBA',b.size); z=Image.new('RGBA',i.size,(4,16,10,0)); z.putalpha(i.getchannel('A').point(lambda v:int(v*k))); s.paste(z,(int(x),int(y+dy)),z); b.alpha_composite(s.filter(ImageFilter.GaussianBlur(r))); s=Image.new('RGBA',b.size); s.paste(i,(int(x),int(y)),i); b.alpha_composite(s)
def plant(b,n,cx,top,w,floor,lean=0):
    """one lotus or leaf: its painted head on a stem that reaches the water"""
    i=flower(n) if n[0]=='l' else leaf(n); 
    if lean<0: i=i.transpose(Image.FLIP_LEFT_RIGHT)
    k=w/i.width; i=fitw(i,w); a=np.asarray(i.getchannel('A')); r=np.where(a[-14]>120)[0]; sx=float(r.mean()) if len(r) else i.width/2; sw=max(5,min(len(r),16)); x=cx-sx; end=top+i.height-12
    if end<floor:
        st=i.crop((int(sx-sw),int(i.height*.80),int(sx+sw)+1,i.height-14)); col=np.asarray(st).reshape(-1,4); col=col[col[:,3]>200][:,:3].mean(0) if (col[:,3]>200).any() else np.array([80,120,90])
        L=Image.new('RGBA',b.size); d=ImageDraw.Draw(L); rg=np.random.default_rng(int(cx)); 
        for y in range(int(end)-8,int(floor)): 
            o=lean*((y-end)/300)**2*4; q=rg.normal(0,5); c=tuple(int(v) for v in(col+q).clip(0,255)); h=sw/2; d.line([(cx+o-h,y),(cx+o+h,y)],fill=c+(255,)); d.point([(cx+o-h,y),(cx+o+h,y)],fill=tuple(int(v*.6) for v in c)+(220,))
        b.alpha_composite(L)
    shadow(b,i,x,top,.4,6,7)
def pondstrip(b,w,h):
    p=fitw(Image.open('cut/pond.png'),w); p=ImageEnhance.Color(p).enhance(1.15) if False else p; b.alpha_composite(p,(int((b.width-w)/2),b.height-p.height+h))
def lotus_poster():
    b=paper(PW,PH,'#173D2D',1); diaper(b,96,.15)
    frame(b,34,6); F=126*U
    # back row, then front row; tall at the edges, open in the middle
    for n,cx,t,w,l in[('f4',5,58,20,1),('f1',95,54,21,-1),('l4',19,66,10,1),('l3',81,62,10,-1),('f3',21,88,18,1),('f2',80,87,19,-1),('l2',9,74,13,1),('l1',90,73,13.5,-1),
                      ('f5',5.5,101,22,1),('f6',94,100,22,-1),('l5',21,102,12,1),('l9',79,102,12,-1),('l6',11.5,93,13,-1),('l10',88.5,95,13,1),('f7',33,117,17,1),('f3',66,117,17,-1),('l12',43,119,9,1),('l5',56.5,118,9,-1)]: plant(b,n,cx*U,t*U,w*U,F,l)
    pondstrip(b,PW*1.06,0); return b
def forest_poster():
    b=paper(PW,PH,'#7C1F26',2); diaper(b,96,.10); frame(b,34,6)
    f=fitw(Image.open('cut/forest.png'),PW*1.30); shadow(b,f.crop((0,0,PW,f.height)),0,PH-f.height,.45,16,-6)
    r=fitw(Image.open('cut/branch.png'),PW*1.22); r=r.crop((int(r.width*.09),0,int(r.width*.09)+PW,r.height)); shadow(b,r,0,-26,.4,10,12); return b
def gold_poster():
    b=paper(PW,PH,'#12301F',3); frame(b,34,6); g=GOLD(82*U); shadow(b,g,9*U,36*U,.55,14,12); return b
EW,EH=1500,750
def env(k):
    V=EW/100
    if k=='a':
        b=paper(EW,EH,'#173D2D',5); diaper(b,62,.17); frame(b,20,4); F=37*V
        for n,cx,t,w,l in[('f4',4,13,15,1),('f1',96,12,15,-1),('l3',13,14,6.6,1),('l4',87,15,6.6,-1),('f3',15,25,12,1),('f2',85,25,12,-1),('l1',6.5,20,8.4,1),('l2',93,21,8.4,-1),('f5',26,34,11,1),('f6',74,34,11,-1)]: plant(b,n,cx*V,t*V,w*V,F,l)
        p=fitw(Image.open('cut/pond.png'),EW*1.04); b.alpha_composite(p.crop((0,0,EW,p.height)),(0,EH-int(p.height*.70)))
    if k=='b':
        b=paper(EW,EH,'#7C1F26',6); diaper(b,62,.12); frame(b,20,4); f=fitw(Image.open('cut/forest.png'),EW*1.02); H=f.height; f=f.crop((0,0,EW,H)); shadow(b,f,0,EH-H+int(H*.40),.45,12,-5)
    if k=='d':
        b=paper(EW,EH,'#12301F',7); frame(b,20,4); g=GOLD(62*V); shadow(b,g,64*V,(EH-62*V)/2,.55,12,8)
    return b
def job(n):
    im={'a':lotus_poster,'b':forest_poster,'d':gold_poster}[n[0]]() if n[1]=='p' else env(n[0]); nm={'p':'poster','e':'envelope'}[n[1]]; im.convert('RGB').save(f'{O}/{n[0]}-{nm}.webp',quality=88); im.convert('RGB').save(f'k-{n}.png'); return n
if __name__=='__main__':
    os.makedirs(O,exist_ok=True); comp.forest(); comp.branch(); comp.pond()
    with E(3) as e: print(list(e.map(job,['ap','bp','dp','ae','be','de'])))
    W=Image.new('RGB',(1960,1300),'#444')
    for i,k in enumerate('abd'): j=Image.open(f'k-{k}p.png').resize((640,905)); W.paste(j,(i*653,0)); j=Image.open(f'k-{k}e.png').resize((640,320)); W.paste(j,(i*653,930))
    W.save('looks.jpg',quality=90)
