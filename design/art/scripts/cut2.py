import sys,os,glob; sys.path.insert(0,'py')
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
from concurrent.futures import ProcessPoolExecutor as P
def lab(a):
    a=a.astype(np.float32)/255; a=np.where(a>.04045,((a+.055)/1.055)**2.4,a/12.92); m=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]],np.float32)
    x=a@m.T/np.array([.9505,1,1.089],np.float32); f=np.cbrt(np.maximum(x,.008856)); return np.dstack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])])
M=lambda m:Image.fromarray((m*255).astype(np.uint8))
def close(i,k): return i.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))
def opn(i,k): return i.filter(ImageFilter.MinFilter(k)).filter(ImageFilter.MaxFilter(k))
def labels(b):
    """connected areas by run merging; returns label image and sizes"""
    H,W=b.shape; par=[0]; L=np.zeros((H,W),np.int32); prev=[]
    def find(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for y in range(H):
        d=np.diff(np.concatenate([[0],b[y].astype(np.int8),[0]])); st=np.where(d==1)[0]; en=np.where(d==-1)[0]; cur=[]; j=0
        for s,e in zip(st,en):
            l=0
            while j<len(prev) and prev[j][1]<s: j+=1
            k=j
            while k<len(prev) and prev[k][0]<=e:
                r=find(prev[k][2]); 
                if l==0: l=r
                elif r!=l: par[max(r,l)]=min(r,l); l=min(r,l)
                k+=1
            if l==0: par.append(len(par)); l=len(par)-1
            L[y,s:e]=l; cur.append((s,e,l))
        prev=cur
    root=np.array([find(i) for i in range(len(par))]); L=root[L]; return L,np.bincount(L.ravel())
def keep(i,n=None,mn=0):
    b=np.asarray(i)>127; L,s=labels(b); s[0]=0; ids=np.argsort(-s)[:n] if n else np.where(s>=mn)[0]; ids=[k for k in ids if s[k]>0]; return M(np.isin(L,ids))
def holes(i,mx=1e12):
    b=np.asarray(i)<128; L,s=labels(b); edge=set(L[0])|set(L[-1])|set(L[:,0])|set(L[:,-1]); f=[k for k in range(1,len(s)) if k not in edge and 0<s[k]<mx]; return M((~b)|np.isin(L,f))
def save(n,c,m,fe=1.2):
    a=m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(fe)); o=c.convert('RGBA'); o.putalpha(a); bb=a.point(lambda v:255*(v>20)).getbbox(); o=o.crop(bb); o.save(f'cut/{n}.png'); return n,o.size
B={'l1':(52,30,112,155),'l2':(232,34,294,160),'l3':(388,32,448,180),'l4':(533,46,592,185),'l5':(700,52,756,160),'l6':(132,184,190,340),'l7':(468,206,522,316),'l8':(770,278,824,398),'l9':(56,396,110,516),'l10':(215,416,270,530),'l11':(750,538,808,660),'l12':(620,726,676,826),
 'f1':(122,64,214,190),'f2':(458,106,546,196),'f3':(612,102,696,186),'f4':(744,104,826,206),'f5':(38,238,130,340),'f6':(180,258,266,356),'f7':(125,364,214,466),'f8':(727,412,826,512),'f9':(285,474,378,562),'f10':(660,672,754,770)}
def lotus(names):
    im=Image.open('hi/314460.jpg').convert('RGB'); f=3400/900; r=[]
    for n in names:
        c=im.crop(tuple(int(v*f) for v in B[n])); g=np.asarray(c.filter(ImageFilter.GaussianBlur(1.6))).astype(int); R,G,Bl=g[...,0],g[...,1],g[...,2]
        m=((R>150)|((G>R-2)&(G>62))) if n[0]=='l' else ((G>R+1)&(G>58))
        r.append(save(n,c,holes(keep(opn(close(M(m),13),5),1)),1.6))
    return r
def diff(im,bg,w,b=1.2): return np.sqrt((((lab(np.asarray(im.filter(ImageFilter.GaussianBlur(b))))-bg)*np.array(w,np.float32))**2).sum(2))
def vase():
    im=Image.open('hi/170895.jpg').convert('RGB'); f=3400/900; c=im.crop(tuple(int(v*f) for v in(70,95,630,812))); bg=np.median(lab(np.asarray(c.crop((60,20,900,140)))).reshape(-1,3),0)
    return [save('vase',c,keep(close(M(diff(c,bg,(.5,1,1),1.5)>21),5),mn=2500))]
def bird(k,n,box,th,smp):
    im=Image.open(f'hi/{k}.jpg').convert('RGB'); W,H=im.size; c=im.crop((int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H))); a=c.resize((c.width//8,c.height//8)); L=lab(np.asarray(a))
    # paper tone changes across the sheet: take the light paper locally
    hi=np.asarray(M(np.clip(L[...,0]/100,0,1)).filter(ImageFilter.MaxFilter(3))); bgL=Image.fromarray(np.asarray(M(np.clip(L[...,0]/100,0,1)))).resize((48,48)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(4)).resize(c.size,Image.BICUBIC); bl=np.asarray(bgL).astype(np.float32)/255*100
    l=lab(np.asarray(c.filter(ImageFilter.GaussianBlur(1.2)))); top=L[L[...,0]>np.percentile(L[...,0],70)]; ab=np.median(top,0)[1:]
    d=np.sqrt(((bl-l[...,0])*.75)**2+((l[...,1]-ab[0])*1.4)**2+((l[...,2]-ab[1])*1.4)**2)
    return [save(n,c,holes(keep(close(M(d>th),9),1),12000))]
def mari():
    im=Image.open('hi/170890.jpg').convert('RGB'); f=im.height/750; c=im.crop(tuple(int(v*f) for v in(2036-1276,158,2222-1276,603))); bg=np.median(lab(np.asarray(c.crop((0,0,90,90)))).reshape(-1,3),0)
    return [save('marigold',c,keep(close(M(diff(c,bg,(.9,1.2,1.2),.9)>15),3),mn=160),.8)]
if __name__=='__main__':
    ks=list(B)
    with P(4) as e:
        js=[e.submit(lotus,ks[i::3]) for i in range(3)]+[e.submit(vase),e.submit(bird,'155623','hoopoe',(.01,.02,.99,.985),15,0),e.submit(bird,'146878','parrot',(.01,0,.985,.93),15,0),e.submit(mari)]
        for j in js:
            try: print(j.result())
            except Exception as x: print('ERR',repr(x))
    fs=[f'cut/{n}.png' for n in ks+['vase','hoopoe','parrot','marigold']]; W=Image.new('RGB',(1900,1300),'#183D2D'); x=y=rh=0
    for p in fs:
        if not os.path.exists(p): continue
        i=Image.open(p); h=230 if os.path.basename(p)[0] in 'lf' else 720; i=i.resize((int(i.width*h/i.height),h),Image.LANCZOS)
        if x+i.width>1900: x=0; y+=rh+8; rh=0
        W.paste(i,(x,y),i); x+=i.width+8; rh=max(rh,h)
    W.save('cuts.jpg',quality=88)
