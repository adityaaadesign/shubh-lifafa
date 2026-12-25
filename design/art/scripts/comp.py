import sys,os; sys.path.insert(0,'py')
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageChops,ImageEnhance
from cut2 import labels,M,close,opn,keep,holes
im=Image.open('hi/154754.jpg').convert('RGB'); W0,H0=im.size
X=lambda x:(x/1219*.96+.02)*W0; Y=lambda y:(y/900*.90+.05)*H0
def hsv(i): a=np.asarray(i.convert('HSV')).astype(int); return a[...,0]*360/255,a[...,1]/255,a[...,2]/255
def forest():
    y0=235; c=im.crop((int(X(27)),int(Y(y0)),int(X(1190)),int(Y(893))))
    P=[(27,250),(60,262),(90,300),(98,345),(86,392),(82,425),(100,470),(125,474),(150,488),(172,478),(215,468),(262,500),(300,492),(340,505),(356,522),(392,484),(430,474),(470,500),(520,526),(560,530),(590,556),(610,545),(618,500),(616,462),(628,425),(655,398),(688,396),(716,420),(738,462),(750,515),(756,585),(790,612),(845,600),(860,650),(925,640),(960,600),(1000,612),(1060,582),(1120,566),(1150,585),(1190,560),(1190,893),(27,893)]
    m=Image.new('L',c.size,0); ImageDraw.Draw(m).polygon([(X(x)-X(27),Y(y)-Y(y0)) for x,y in P],fill=255)
    rg=np.random.default_rng(4); dr=ImageDraw.Draw(m)
    for (x1,y1),(x2,y2) in zip(P[1:-3],P[2:-2]):  # leafy edge instead of a scissor cut
        L=max(1,int(np.hypot(x2-x1,y2-y1)/3.2))
        for t in np.arange(L)/L:
            r=rg.uniform(3.5,9); cx=X(x1+(x2-x1)*t)-X(27)+rg.uniform(-6,6); cy=Y(y1+(y2-y1)*t)-Y(y0)+rg.uniform(-2,9); an=rg.uniform(0,3.14)
            q=[(cx+np.cos(w)*r*2.1*np.cos(an)-np.sin(w)*r*.8*np.sin(an),cy+np.cos(w)*r*2.1*np.sin(an)+np.sin(w)*r*.8*np.cos(an)) for w in np.linspace(0,6.28,14)]
            dr.polygon(q,fill=255 if rg.random()<.5 else 0)
    s=c.resize((c.width//2,c.height//2),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.5)); h,sa,v=hsv(s)
    grass=(h>44)&(h<72)&(sa>.42)&(v>.40)&(v<.80)
    pm=np.asarray(m.resize(s.size))>127
    g=np.asarray(opn(close(M(grass),5),7))>127; yy=np.mgrid[0:s.height,0:s.width][0]; lim=(Y(650)-Y(y0))/2
    cand=(~pm)|(g&(yy<lim)); L,n=labels(cand); out=L==L[0,s.width//2]
    a=holes(keep(opn(M(~out),5),1)).resize(c.size,Image.BICUBIC).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.6)); c=c.convert('RGBA'); c.putalpha(a); c.save('cut/forest.png'); return c
def branch():
    c=im.crop((int(X(255)),int(Y(9)),int(X(925)),int(Y(205)))); s=c.filter(ImageFilter.GaussianBlur(1.3)); a=np.asarray(s).astype(int); R,G,B=a[...,0],a[...,1],a[...,2]
    lum=(R*3+G*6+B)/10; m=((G>B+16)&(G>=R-14))|((lum<95)&(B<G+10))
    # not the trunk
    t=Image.new('L',c.size,255); ImageDraw.Draw(t).polygon([(X(x)-X(255),Y(y)-Y(9)) for x,y in[(572,96),(600,100),(620,112),(560,206),(490,206),(530,140)]],fill=0)
    ImageDraw.Draw(t).polygon([(X(x)-X(255),Y(y)-Y(9)) for x,y in[(255,9),(300,9),(312,60),(352,80),(400,112),(425,140),(500,146),(520,182),(560,182),(690,184),(800,184),(860,150),(884,60),(925,40),(925,205),(255,205)]],fill=0)
    m=m&~((lum>118)&((np.max(a,2)-np.min(a,2))/(np.max(a,2)+1)<.34)); k=ImageChops.multiply(opn(close(M(m),3),5),t); k=holes(keep(k,n=2),1500); f=np.ones((c.height,c.width),np.float32); y=np.mgrid[0:c.height,0:c.width][0]/c.height; f*=np.clip((1-y)/.10,0,1)
    k=Image.fromarray((np.asarray(k.filter(ImageFilter.GaussianBlur(1)))*f).astype(np.uint8)); c=c.convert('RGBA'); c.putalpha(k); c.save('cut/branch.png'); return c
def pond():
    c=im.crop((int(X(27)),int(Y(752)),int(X(512)),int(Y(893)))); y=np.mgrid[0:c.height,0:c.width][0]/c.height; a=np.clip(y/.22,0,1)**1.4; 
    h,s,v=[np.asarray(z).astype(np.float32) for z in c.convert('HSV').split()]; hd=h*360/255; g=(hd>40)&(hd<95)&(s>95); w=(s<52)&(v<185)
    soft=lambda q,r:np.asarray(M(q).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
    G=soft(g,1.5)[...,None]; Wt=soft(np.asarray(opn(M(w),5))>127,1.5)[...,None]; px=np.asarray(c).astype(np.float32); L=(px@np.array([.3,.59,.11],np.float32))[...,None]/255
    px=px*(1-G)+G*(np.array([16,44,31])+L*np.array([70,130,84])); px=px*(1-Wt)+Wt*(np.array([8,34,32])+L*np.array([86,132,122])); c=Image.fromarray(px.clip(0,255).astype(np.uint8)).convert('RGBA'); c.putalpha(Image.fromarray((a*255).astype(np.uint8))); c.save('cut/pond.png'); return c
def tint(i,hue=None,sat=1,val=1,only=None):
    a=i.getchannel('A'); h,s,v=[np.asarray(z).astype(np.float32) for z in i.convert('RGB').convert('HSV').split()]
    m=np.ones(h.shape,bool) if only is None else only(h*360/255,s/255,v/255)
    if hue is not None: h=np.where(m,hue*255/360,h)
    s=np.where(m,np.clip(s*sat,0,255),s); v=np.where(m,np.clip(v*val,0,255),v)
    o=Image.merge('HSV',[Image.fromarray(z.astype(np.uint8)) for z in(h,s,v)]).convert('RGBA'); o.putalpha(a); return o
def flower(n):  # vermilion tips become rose, the stem a clearer green
    i=Image.open(f'cut/{n}.png'); i=tint(i,346,.82,1.0,lambda h,s,v:((h<32)|(h>330))&(s>.22)); i=tint(i,110,1.9,1.12,lambda h,s,v:(v<.55)&(h>40)&(h<300)); return tint(i,28,.5,1.07,lambda h,s,v:(s<.22)&(v>.6))
def leaf(n): i=Image.open(f'cut/{n}.png'); i=tint(i,112,1.0,1.18,lambda h,s,v:(h>70)|(h<20)|(s<.12)); a=i.getchannel('A'); r=ImageEnhance.Color(i.convert('RGB')).enhance(1.9); r=ImageChops.add(r,Image.new('RGB',i.size,(0,14,0))); r=r.convert('RGBA'); r.putalpha(a); return r
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor as T
    with T(3) as e: f,b,p=[j.result() for j in [e.submit(forest),e.submit(branch),e.submit(pond)]]
    S=Image.new('RGB',(1700,1500),'#8E2430')
    q=f.resize((1650,int(1650*f.height/f.width)),Image.LANCZOS); S.paste(q,(20,560),q); q=b.resize((1100,int(1100*b.height/b.width)),Image.LANCZOS); S.paste(q,(20,0),q)
    x=1140
    for n in('l1','l3','f1','f3'):
        i=flower(n) if n[0]=='l' else leaf(n); i=i.resize((int(i.width*300/i.height),300)); S.paste('#183D2D',(x-4,0,x+i.width+4,310)); S.paste(i,(x,5),i); x+=i.width+8
    S.save('parts.jpg',quality=88)
