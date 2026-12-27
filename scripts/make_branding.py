from pathlib import Path
from PIL import Image,ImageDraw
import cairosvg
root=Path(__file__).resolve().parents[1]
out=root/'branding'; out.mkdir(exist_ok=True)
# Handmade monogram: clear independent letterforms, M black and R company green.
icon='''<path fill="#151515" d="M12 82V16h16l25 32 25-32h14v66H77V40L53 70 28 40v42Z"/><path fill="#187849" d="M105 82V16h31c18 0 29 9 29 24 0 11-6 19-16 22l20 20h-21l-18-19h-9v19Zm16-33h15c9 0 13-3 13-10 0-6-5-9-13-9h-15Z"/>'''
logo=f'''<svg xmlns="http://www.w3.org/2000/svg" width="760" height="155" viewBox="0 0 760 155" role="img" aria-label="MR Morventic Remarketing"><g transform="translate(8 24) scale(.86)">{icon}</g><rect x="176" y="31" width="1.5" height="84" fill="#d8dfdb"/><text x="201" y="80" font-family="Arial, Helvetica, sans-serif" font-size="51" font-weight="800" letter-spacing="2.3" fill="#151515">MORVENTIC</text><text x="205" y="113" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" letter-spacing="9.5" fill="#187849">REMARKETING</text></svg>'''
(out/'morventic-logo-horizontal.svg').write_text(logo)
mark=f'<svg xmlns="http://www.w3.org/2000/svg" width="220" height="128" viewBox="0 0 185 100" role="img" aria-label="MR Morventic"><g transform="translate(0 0)">{icon}</g></svg>'
(out/'morventic-mark.svg').write_text(mark)
stack=f'''<svg xmlns="http://www.w3.org/2000/svg" width="500" height="300" viewBox="0 0 500 300"><g transform="translate(168 30) scale(.9)">{icon}</g><text x="250" y="201" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="45" font-weight="800" letter-spacing="3" fill="#151515">MORVENTIC</text><text x="250" y="246" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="18" font-weight="700" letter-spacing="9" fill="#187849">REMARKETING</text></svg>'''
(out/'morventic-logo-stacked.svg').write_text(stack)
for name,src in [('horizontal',logo),('stacked',stack),('mark',mark)]:
 (out/f'morventic-logo-{name}.pdf').write_bytes(cairosvg.svg2pdf(bytestring=src.encode('utf-8')))
 (out/f'morventic-logo-{name}.png').write_bytes(cairosvg.svg2png(bytestring=src.encode('utf-8'),scale=2))
# transparent favicon initials, 512x512 icon plus ICO
fav=f'<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="108" fill="#fff"/><g transform="translate(44 132) scale(2.44)">{icon}</g></svg>'
(out/'favicon.svg').write_text(fav)
(out/'favicon.png').write_bytes(cairosvg.svg2png(bytestring=fav.encode()))
im=Image.open(out/'favicon.png').convert('RGBA');im.save(out/'favicon.ico',sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
import shutil
shutil.copyfile(out/'morventic-logo-horizontal.svg',root/'frontend/public/assets/morventic-logo.svg')
shutil.copyfile(out/'favicon.ico',root/'frontend/public/favicon.ico')
shutil.copyfile(out/'favicon.svg',root/'frontend/public/favicon.svg')
print('Brand assets ready',list(x.name for x in out.iterdir()))
