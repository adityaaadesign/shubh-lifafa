import json,re
R='D:/Code/shagun/design/'
js=open(R+'system/poster-art.js',encoding='utf-8').read(); d=re.search(r'const D = "([^"]+)"',js).group(1)
src=json.load(open('src.json',encoding='utf-8')); by={a['id']:a for a in src}
short={'314460':'Lotus pond with Vishnu and Brahma','154754':'Forest scene from the Gita Govinda','314365':'A heroine waits in a garden','170895':'Vase of flowers on gold','170890':'River at the forest’s edge, and a marigold','314466':'Bouquet growing from the grass','155623':'Hoopoe on a citrus branch','146878':'Green parrot','314470':'Falcon and blossom','314489':'Palms and shrines','164627':'Lotus petal canopy','95648':'Flowered bedspread'}
QR='<div class="qrp"><svg viewBox="0 0 41 41" shape-rendering="crispEdges" role="img" aria-label="QR code to the couple\'s envelope"><use href="#qr"/></svg></div>'
ask='<p class="ask"><span>Bless us with shagun, the easy way.</span><span class="hi" lang="hi">शगुन यहाँ भी दे सकते हैं</span></p>'
fine='<p class="fine">Scan with your phone camera. <br>Only we see the amount.</p>'
nm='<p class="names">Ananya &amp; Rohan</p><p class="hi hin" lang="hi">अनन्या &amp; रोहन</p><p class="date">14 February 2027</p>'
n=[0]
def arch(pic,x,y,w,h,inner=''):
    n[0]+=1; i=f'ar{n[0]}'; r=w/2; s=w*.10
    p=f'M{x} {y+h}V{y+r*1.05:.2f}C{x} {y+r*.62:.2f} {x+s:.2f} {y+r*.56:.2f} {x+w*.17:.2f} {y+r*.40:.2f}C{x+w*.22:.2f} {y+r*.20:.2f} {x+w*.36:.2f} {y+r*.22:.2f} {x+w/2:.2f} {y}C{x+w*.64:.2f} {y+r*.22:.2f} {x+w*.78:.2f} {y+r*.20:.2f} {x+w*.83:.2f} {y+r*.40:.2f}C{x+w-s:.2f} {y+r*.56:.2f} {x+w} {y+r*.62:.2f} {x+w} {y+r*1.05:.2f}V{y+h}Z'
    im=f'<clipPath id="{i}"><path d="{p}"/></clipPath><image href="../art/pieces/arch-{pic}.webp" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#{i})"/>' if pic else f'<path d="{p}" fill="#FFFDF7"/>'
    return im+f'<path d="{p}" fill="none" stroke="url(#foil)" stroke-width="2.2"/><path d="{p}" fill="none" stroke="#6B4A17" stroke-width=".25" opacity=".6"/>'
gold='<defs><linearGradient id="foil" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="210" y2="297"><stop offset="0" stop-color="#A9782E"/><stop offset=".3" stop-color="#EBCF8B"/><stop offset=".55" stop-color="#B58436"/><stop offset=".8" stop-color="#F0D898"/><stop offset="1" stop-color="#9C6C28"/></linearGradient></defs>'
Cp='<svg class="bg" viewBox="0 0 210 297" aria-hidden="true">'+gold+'<rect width="210" height="297" fill="#F7F1E5"/><rect x="5" y="5" width="200" height="287" fill="none" stroke="url(#foil)" stroke-width="1.2"/>'+arch('hoopoe',11,97,49,66)+arch('vase',11,170,49,116)+arch('parrot',150,97,49,66)+arch('bouquet',150,170,49,116)+arch('lotus',11,24,33,56)+arch('marigold',166,24,33,56)+arch('',67,112,76,174)+'</svg>'
Ce='<svg class="bg" viewBox="0 0 210 105" preserveAspectRatio="none" aria-hidden="true"><rect width="210" height="105" fill="#F7F1E5"/><rect x="3" y="3" width="204" height="99" fill="none" stroke="url(#foil)" stroke-width="1"/>'+arch('hoopoe',8,14,27,40)+arch('vase',8,59,27,38)+arch('marigold',39,45,24,52)+arch('bouquet',175,14,27,40)+arch('parrot',175,59,27,38)+arch('lotus',147,45,24,52)+'</svg>'
img=lambda k,t:f'<img class="bg" src="../art/looks/{k}-{t}.webp" alt="">'
P={'a':img('a','poster')+f'<div class="in">{nm}{ask}{QR}{fine}</div>','b':img('b','poster')+f'<div class="in">{nm}<div class="card">{QR}{fine}</div>{ask}</div>','c':Cp+f'<div class="in">{nm}</div><div class="door">{ask}{QR}{fine}</div>','d':img('d','poster')+f'<div class="in">{nm}</div>{QR}{ask}{fine}'}
en='<p class="hi word" lang="hi">शगुन</p><p class="names">Ananya &amp; Rohan</p><p class="date">14 February 2027</p>'
E={k:(Ce if k=='c' else img(k,'envelope'))+f'<div class="etxt">{en}</div>' for k in 'abcd'}
L=[('a','Lotus pond','Pink lotuses grow up out of the water, and the QR rests on a lotus leaf. The calmest of the four.',['314460','154754'],'I turned the orange petal tips pink, brightened the leaves and made the grey water teal.'),
('b','Royal garden','A dense garden on sindoor red, with a flowering branch overhead and the QR in a garden window. The richest, and the closest to the red and green cards you liked.',['154754'],'I took only the trees, birds and lotus bank from the painting, and cut them to a new skyline.'),
('c','Little arches','Each gold arch opens onto a different painting, and the biggest one holds the QR. Couples could choose what goes in each arch.',['155623','170895','146878','314466','314460','170890'],'The arches are ours. The pictures inside are straight from the paintings.'),
('d','Gold lotus','One huge gold lotus with the QR at its heart. The boldest from across a hall.',['164627'],'I redrew a 400-year-old cloth canopy as gold foil and mended the worn threads.')]
def srcs(ids): return ''.join(f'<li><a href="{by[i]["url"]}"><img src="../art/sources/{i}.webp" alt="" width="{by[i]["w"]}" height="{by[i]["h"]}"><span>{short[i]}, {by[i]["date"].replace("c. ","about ")}</span></a></li>' for i in ids)
K=dict(a='pond',b='garden',c='arches',d='gold')
sec=''.join(f'''<section class="look" id="{k}"><header><h2><b>{k.upper()}</b>{t}</h2><p>{w}</p></header>
<div class="row"><figure class="po"><div class="pst {K[k]}" data-look="{K[k]}"></div><figcaption>Venue poster, A4</figcaption></figure>
<div class="side"><figure><div class="envl look-{k}">{E[k]}</div><figcaption>Envelope, for the couple's setup screens</figcaption></figure>
<figure class="phw"><div class="ph"><div class="envl look-{k}">{E[k]}</div><p class="pn">Ananya &amp; Rohan</p><p class="pw">14 February 2027, Jaipur</p><span class="btn btn-primary">Give shagun</span></div><figcaption>Guest's first screen</figcaption></figure></div>
<div class="from"><h3>Painted from</h3><ul>{srcs(s)}</ul><p>{m}</p></div></div></section>''' for k,t,w,s,m in L)
used=['314460','154754','155623','170895','146878','314466','170890','164627']; rest=[a['id'] for a in src if a['id'] not in used]
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Shagun: four painted looks</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="../system/tokens.css"><link rel="stylesheet" href="../system/components.css"><link rel="stylesheet" href="../system/poster.css"><link rel="stylesheet" href="../art/looks.css">
FONTS</head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="qr"><rect width="41" height="41" fill="#fff"/><path fill="#12301F" d="{d}"/></g></defs></svg>
<header class="top"><h1>Four painted looks</h1><p>Made from real Indian paintings, 1560 to 1825, that the Cleveland Museum of Art has released free for any use. We use only their flowers, trees and birds. Gods and people stay out of our art.</p>
<nav><a href="#a">A Lotus pond</a><a href="#b">B Royal garden</a><a href="#c">C Little arches</a><a href="#d">D Gold lotus</a><a href="#paintings">The paintings</a></nav></header>
<main>{sec}<section id="paintings" class="gal"><h2>The paintings</h2><p>The first eight are used above. The last four are spare. Select one to see it at the museum.</p><ul>{srcs(used+rest)}</ul></section></main><script src="../system/poster-art.js"></script><script>document.querySelectorAll("[data-look]").forEach(e => (e.innerHTML = ShagunPoster.draw(e.dataset.look, ShagunPoster.sample)));</script></body></html>'''
g=open(R+'screens/poster-maker.html',encoding='utf-8').read(); f=re.findall(r'<link[^>]+fonts\.g[^>]+>',g); html=html.replace('<link rel="preconnect" href="https://fonts.googleapis.com">','').replace('FONTS',''.join(f))
open(R+'screens/art-looks.html','w',encoding='utf-8',newline='\n').write(html); print(len(html),f)
