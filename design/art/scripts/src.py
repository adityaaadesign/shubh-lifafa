import sys,json,os; sys.path.insert(0,'py')
from PIL import Image
db=json.load(open('mus.json',encoding='utf-8')); out='D:/Code/shagun/design/art/sources'; os.makedirs(out,exist_ok=True); L=[]
for k in '314460 154754 314365 170895 170890 314466 155623 146878 314470 314489 164627 95648'.split():
    im=Image.open(f'hi/{k}.jpg'); im.draft('RGB',(1200,1200)); im=im.convert('RGB'); im.thumbnail((760,760)); im.save(f'{out}/{k}.webp',quality=82)
    a=db['CMA'+k]; L.append(dict(id=k,title=a['t'],date=a['d'],culture=a['c'],url=a['url'],print=a['pr'],w=im.width,h=im.height))
json.dump(L,open('src.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
open('D:/Code/shagun/design/art/sources.md','w',encoding='utf-8').write('# Paintings used\n\nAll from the Cleveland Museum of Art Open Access collection, licensed CC0 (free for any use, including commercial; credit not required, but we give it).\nWe use only plants and birds from them. Gods and people are never cropped into our art.\n\n| Painting | Date | Print-size file |\n|---|---|---|\n'+'\n'.join(f"| [{a['title']}]({a['url']}) | {a['date']} | [image]({a['print']}) |" for a in L)+'\n')
for a in L: print(a['id'],a['culture'],a['w'],a['h'],a['title'][:60])
