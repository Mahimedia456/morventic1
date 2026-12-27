from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from pathlib import Path
r=Path(__file__).resolve().parents[1];out=r/'branding/morventic-brand-guide.pdf'
c=canvas.Canvas(str(out),pagesize=(595,842));blk=HexColor('#151515');green=HexColor('#187849');grey=HexColor('#637367');
c.setFillColor(blk);c.rect(0,0,595,842,fill=1,stroke=0)
c.setFillColor(green);c.rect(0,815,595,27,fill=1,stroke=0)
c.setFillColor(HexColor('#93d4aa'));c.setFont('Helvetica-Bold',11);c.drawString(44,780,'BRAND GUIDELINES  /  VERSION 01')
c.setFillColorRGB(1,1,1);c.setFont('Helvetica-Bold',34);c.drawString(43,730,'MORVENTIC')
c.setFont('Helvetica-Bold',16);c.setFillColor(HexColor('#62c88e'));c.drawString(45,700,'REMARKETING')
c.setFillColor(HexColor('#a8b5a9'));c.setFont('Helvetica',12);c.drawString(44,657,'Business identity for B2B IT hardware remarketing')
c.drawImage(ImageReader(str(r/'branding/morventic-logo-on-dark.png')),38,450,width=520,height=115,mask='auto',preserveAspectRatio=True)
c.setFillColorRGB(1,1,1);c.setFont('Helvetica-Bold',15);c.drawString(44,408,'CORPORATE PALETTE')
for x,color,label,code in [(44,blk,'BLACK','#151515'),(219,green,'DARK GREEN','#187849'),(394,HexColor('#FFFFFF'),'WHITE','#FFFFFF')]:
 c.setFillColor(color);c.rect(x,289,153,91,fill=1,stroke=0)
 if label=='WHITE':c.setStrokeColor(HexColor('#cfd8d0'));c.rect(x,289,153,91,fill=0,stroke=1)
 c.setFillColorRGB(1,1,1);c.setFont('Helvetica-Bold',9);c.drawString(x,264,label)
 c.setFillColor(HexColor('#acd8b6'));c.setFont('Helvetica',11);c.drawString(x,245,code)
c.setFillColorRGB(1,1,1);c.setFont('Helvetica-Bold',15);c.drawString(44,203,'VISUAL & CONTENT RULES')
c.setFont('Helvetica',11);c.setFillColor(HexColor('#c8ddce'))
for i,text in enumerate(['M: Black on light backgrounds; white on dark backgrounds. R: Green.','Modern, minimal and industrial. Strong spacing, clear navigation.','Only state verified manufacturer, condition, stock and trade terms.','No claims of repair, refurbishment, certification, or guaranteed availability.','Languages: Deutsch, English, Traditional Chinese (Hant).']):c.drawString(44,175-23*i,text)
c.setFont('Helvetica',9);c.setFillColor(HexColor('#9db9a6'));c.drawString(44,28,'MORVENTIC REMARKETING  /  BRAND SYSTEM W01  /  OWNER APPROVAL PENDING')
c.showPage();c.save();print(out)
