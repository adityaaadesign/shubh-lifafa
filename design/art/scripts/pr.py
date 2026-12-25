import json,sys,os,urllib.request
sys.path.insert(0,'py')
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor as T
db=json.load(open('mus.json',encoding='utf-8')); os.makedirs('hi',exist_ok=True)
K='170895 314466 314460 159746 164627 170873 170890 155623 146878 314470 170893 154754 314365 95648 314489 107873 137824 161785'.split()
def dl(k):
    a=db['CMA'+k]; p=f'hi/{k}.jpg'
    if not os.path.exists(p):
        r=urllib.request.Request(a['pr'],headers={'User-Agent':'Mozilla/5.0 art-research'})
        try:
            with urllib.request.urlopen(r,timeout=60) as f: open(p,'wb').write(f.read())
        except Exception as e: return k,str(e)
    im=Image.open(p); return k,im.size,a['lic'],a['t'][:80],a['d'],a['url']
with T(6) as ex:
    for r in ex.map(dl,K): print(r)
