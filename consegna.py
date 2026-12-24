"""consegna.py PRIMA DOPO USCITA.jpg vista=Titolo ...: fogli puliti con il prima a sinistra e il dopo a destra"""
import sys
from PIL import Image, ImageDraw, ImageFont
A, B, O = sys.argv[1:4]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 27)  # serve un carattere con le lettere accentate
W, H, G, T = 800, 556, 10, 54
P = [a.split('=') for a in sys.argv[4:]]
out = Image.new('RGB', (W * 2 + G * 3, (H + T) * len(P) + G), (18, 20, 28))
d = ImageDraw.Draw(out)
for r, (n, t) in enumerate(P):
    y = r * (H + T)
    for c, (k, s) in enumerate(((A, 'prima'), (B, 'dopo'))):
        x = G + c * (W + G)
        out.paste(Image.open(f'{k}/{n}.jpg').convert('RGB').resize((W, H), Image.LANCZOS), (x, y + T))
        d.text((x + 6, y + 10), f'{t}, {s}', font=F, fill=(235, 232, 220) if c else (160, 165, 180))
out.save(O, quality=88)
print(O, out.size)
