# Side-by-side sheets: each Seatillion reference next to our 390-wide screen (and 1440 below).
#   python3 tools/ui-sheet.py   → shots/ui4-vs-<name>.png
from PIL import Image
pairs = [('home', 'seatillion-home.jpg'), ('question', 'seatillion-question.jpg'), ('wrong', 'seatillion-question.jpg'),
         ('reveal', 'seatillion-reveal.jpg'), ('timeout', 'seatillion-reveal.jpg'), ('results', 'seatillion-results.jpg'),
         ('review', 'seatillion-review.jpg'), ('how', None), ('rides', None)]
for name, ref in pairs:
    ims = []
    if ref: ims.append(Image.open(f'ref/{ref}').convert('RGB'))
    ims.append(Image.open(f'shots/ui4-{name}-390.png').convert('RGB'))
    ims = [i.resize((390, round(i.height * 390 / i.width))) for i in ims]
    d = Image.open(f'shots/ui4-{name}-1440.png').convert('RGB')
    d = d.resize((800, round(d.height * 800 / d.width)))
    W = sum(i.width for i in ims) + 20 * len(ims) + d.width
    H = max([i.height for i in ims] + [d.height])
    sheet = Image.new('RGB', (W, H), (240, 240, 240)); x = 0
    for i in ims + [d]: sheet.paste(i, (x, 0)); x += i.width + 20
    sheet.save(f'shots/ui4-vs-{name}.png')
    print(f'shots/ui4-vs-{name}.png')
