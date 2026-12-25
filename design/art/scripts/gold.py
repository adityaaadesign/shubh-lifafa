import sys; sys.path.insert(0,'py')
import numpy as np
from PIL import Image,ImageFilter
ss=lambda x,a,b: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
im=Image.open('hi/164627.jpg').convert('RGB'); f=3400/750
cx,cy,R=365*f-0, 370*f, int(262*f)
c=im.crop((int(cx-R),int(cy-R),int(cx+R),int(cy+R))).filter(ImageFilter.GaussianBlur(1.6)); N=1800; c=c.resize((N,N),Image.LANCZOS)
a=np.asarray(c).astype(np.float32)/255
# the cloth is worn; averaging the 24-fold wheel with its own rotations mends the bare threads
def rot(k): return np.asarray(c.rotate(k,Image.BICUBIC)).astype(np.float32)/255
mend=np.median(np.stack([a,rot(15),rot(-15),rot(30),rot(-30)]),0); a=.25*a+.75*mend
mx,mn=a.max(2),a.min(2); sat=(mx-mn)/(mx+1e-3); lum=a@np.array([.3,.59,.11],np.float32)
ink=ss(sat,.34,.58)            # painted part
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); r=np.hypot(xx-N/2,yy-N/2)/(N/2); th=np.arctan2(yy-N/2,xx-N/2)
light=.5+.5*np.cos(th*2+2.2)*.55+.18*(1-(xx+yy)/N)      # foil sheen, one light
tone=np.clip(.30+.55*light+.55*(lum-.38),0,1)[...,None]
stops=np.array([[110,74,24],[176,130,52],[226,193,115],[250,236,190]],np.float32); t=tone[...,0]*3; i=np.clip(t.astype(int),0,2); fr=(t-i)[...,None]; rgb=stops[i]*(1-fr)+stops[i+1]*fr
edge=1-ss(r,.985,1.0); alpha=ink*edge
o=np.dstack([rgb,alpha*255]).clip(0,255).astype(np.uint8); Image.fromarray(o,'RGBA').save('cut/goldlotus.png')
p=Image.new('RGB',(N,N),'#12301F'); q=Image.fromarray(o,'RGBA'); p.paste(q,(0,0),q); p.resize((1000,1000),Image.LANCZOS).save('gl.jpg',quality=90)
