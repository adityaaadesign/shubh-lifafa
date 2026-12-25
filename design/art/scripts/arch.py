import sys,os; sys.path.insert(0,'py')
from PIL import Image
O='D:/Code/shagun/design/art/pieces'; os.makedirs(O,exist_ok=True)
# name: file, height of the view the box was measured in, box
C={'vase':('170895',900,(160,88,535,632)),'marigold':('170890',750,(2036-1276,158,2222-1276,428)),'bouquet':('314466',900,(118,92,548,716)),'hoopoe':('155623',850,(14,20,540,784)),'parrot':('146878',850,(120,60,600,757)),'palm':('314489',850,(342,176,480,376)),'lotus':('314460',900,(452,34,598,246))}
ims=[]
for n,(k,h,b) in C.items():
    im=Image.open(f'hi/{k}.jpg').convert('RGB'); f=im.height/h; c=im.crop(tuple(int(v*f) for v in b)); c.thumbnail((900,1100),Image.LANCZOS); c.save(f'{O}/arch-{n}.webp',quality=86); print(n,c.size); ims.append(c.resize((int(c.width*520/c.height),520)))
W=Image.new('RGB',(sum(i.width+8 for i in ims),520),'white'); x=0
for i in ims: W.paste(i,(x,0)); x+=i.width+8
W.save('arches.jpg',quality=88)
