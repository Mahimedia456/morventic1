from PIL import Image,ImageDraw,ImageFont,ImageEnhance
from pathlib import Path
r=Path(__file__).resolve().parents[1]
out=r/'preview'
w,h=1440,1100
im=Image.new('RGB',(w,h),'#ffffff');d=ImageDraw.Draw(im)
FONT='/usr/share/fonts/truetype'
regular=FONT+'/lato/Lato-Regular.ttf'
bold=FONT+'/lato/Lato-Bold.ttf'
heading=FONT+'/dejavu/DejaVuSansCondensed-Bold.ttf'
for z in ['/usr/share/fonts/truetype/noto/NotoSans-CondensedBlack.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf']:
 if Path(z).exists():heading=z;break
F=lambda p,n:ImageFont.truetype(p,n)
# topbar
D=(21,25,22);d.rectangle((0,0,w,36),fill=D)
d.ellipse((74,15,82,23),fill='#54d68a')
d.text((96,12),'GEBRAUCHTE IT-HARDWARE   •   GROSSHANDEL   •   EUROPA',font=F(bold,10),fill='#c7d9c9')
d.text((1128,12),'✉   info@morventic.de   |   DE / EN / 繁中',font=F(bold,10),fill='#bfd3c1')
# header
d.rectangle((0,36,w,122),fill='#ffffff')
d.line((0,122,w,122),fill='#dce7de',width=1)
logo=Image.open(r/'branding/morventic-logo-horizontal.png').convert('RGBA');logo.thumbnail((256,74));im.paste(logo,(60,40+(82-logo.height)//2),logo)
d=ImageDraw.Draw(im)
nav=['Startseite','Über uns','Produkte','B2B-Großhandel','An uns verkaufen','Kontakt']
xx=440
for i,item in enumerate(nav):
 d.text((xx,73),item,font=F(bold,13),fill='#197849' if i==0 else '#151515');xx+=d.textlength(item,font=F(bold,13))+24
d.rounded_rectangle((1221,55,1378,101),radius=1,fill='#187849')
d.text((1238,71),'Anfrage senden  ↗',font=F(bold,13),fill='white')
# hero background
hero=Image.open(r/'frontend/public/assets/hero-hardware.webp').convert('RGB')
# cover crop to width and height
src_h=720; scale=max(w/hero.width,src_h/hero.height)
hero=hero.resize((int(hero.width*scale),int(hero.height*scale)),Image.Resampling.LANCZOS)
x=max(0,(hero.width-w)//2);y=max(0,(hero.height-src_h)//2)
hero=hero.crop((x,y,x+w,y+src_h))
# gradient overlay
px=hero.load()
for x in range(w):
 for y in range(src_h):
  # strongest on left, fading to right
  a=(.98-.70*(x/w))*(.95+0.05*y/src_h)
  R,G,B=px[x,y];base=(9,20,14)
  px[x,y]=(int(R*(1-a)+base[0]*a),int(G*(1-a)+base[1]*a),int(B*(1-a)+base[2]*a))
im.paste(hero,(0,122));d=ImageDraw.Draw(im)
d.rectangle((0,788,w,842),fill='#08120de9')
d.line((0,788,w,788),fill='#45644c',width=1)
d.line((70,222,101,222),fill='#47c17d',width=2)
d.text((117,211),'B2B IT-HARDWARE HANDEL  ·  DEUTSCHLAND & EUROPA',font=F(bold,12),fill='#79d5a2')
for idx,txt in enumerate(['IT-HARDWARE.','NEU GEDACHT.','WEITER GENUTZT.']):
 y=266+idx*125
 if idx<2:d.text((65,y),txt,font=F(heading,104),fill='#fff',stroke_width=0)
 else:d.text((65,y),txt,font=F(heading,92),fill='#092015',stroke_width=2,stroke_fill='#76dda1')
d.text((68,652),'Smart. Zuverlässig. Nachhaltig.',font=F(bold,19),fill='#fff')
d.text((68,690),'Ihr B2B-Partner für den An- und Verkauf gebrauchter, funktionstüchtiger',font=F(regular,13),fill='#cfe0d1')
d.text((68,710),'IT-Hardware in Deutschland und Europa.',font=F(regular,13),fill='#cfe0d1')
d.rounded_rectangle((68,745,253,785),radius=1,fill='#187849');d.text((84,757),'Hardware anbieten  ↗',font=F(bold,13),fill='#fff')
d.rounded_rectangle((265,745,461,785),radius=1,outline='#a7c3ae',width=1);d.text((280,757),'Produkte entdecken  →',font=F(bold,13),fill='#fff')
d.text((70,807),'MORVENTIC / REMARKETING',font=F(bold,10),fill='#accbb1')
d.text((1220,807),'B2B / EUROPE',font=F(bold,10),fill='#accbb1')
# trustbar
d.rectangle((0,842,w,924),fill='#eaf3ec')
trust=['✓  FOKUS AUF B2B','✓  ANKAUF & VERKAUF','✓  EUROPAWEITER HANDEL','✓  TRANSPARENTE PRODUKTANGABEN']
for i,t in enumerate(trust):
 x=70+i*340
 d.text((x,874),t,font=F(bold,12),fill='#28593a')
 if i<3:d.line((x+310,863,x+310,897),fill='#cfdfd0',width=1)
d.text((69,987),'01 / 04',font=F(heading,49),fill='#d1e0d4')
d.text((520,979),'■  WAS WIR TUN',font=F(bold,11),fill='#187849')
d.text((516,1013),'HANDEL, DER HARDWARE WEITERBRINGT.',font=F(heading,39),fill='#151515')
im.save(out/'morventic-visual-preview.png',optimize=True)
print(out/'morventic-visual-preview.png')
