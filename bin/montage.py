# montage.py out.jpg a.jpg b.jpg ... : tiles stills two per row at half size, labelled with their file name
import sys
from PIL import Image, ImageDraw
out, ims = sys.argv[1], sys.argv[2:]
w, h = 960, 540
rows = (len(ims) + 1) // 2
M = Image.new('RGB', (2 * w, rows * h), 'black'); d = ImageDraw.Draw(M)
for i, p in enumerate(ims):
    im = Image.open(p).convert('RGB').resize((w, h)); x, y = (i % 2) * w, (i // 2) * h
    M.paste(im, (x, y)); d.rectangle([x, y, x + 150, y + 26], fill='black'); d.text((x + 6, y + 6), p.rsplit('/', 1)[-1], fill='yellow')
M.save(out, quality=85)
