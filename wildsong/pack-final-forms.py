"""Replace the drawings of one final evolution from a single pose sheet.

python3 pack-final-forms.py 93 /path/to/sheet.png [attack=/path/to/pose.png:0.62]

The sheet is a transparent 2 x 2 PNG: rest, breath, wind-up, attack. Every
pose keeps the same scale and stands on the same floor. A single pose can be
swapped for its own drawing, with its size relative to the sheet. The packs that held
the retired drawings are rebuilt, so nobody downloads both.
"""
import io
import json
from pathlib import Path
from runpy import run_path
import sys
from zipfile import ZipFile

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / 'art-index.json'
NAMES = ['rest', 'breath', 'coil', 'attack']
PACK = run_path(str(ROOT / 'pack-roster.py'))['pack']


def poses(sheet):
    """Cut by connected shape, so a tail may reach past the centre line."""
    sheet = sheet.convert('RGBA')
    px = np.array(sheet)
    h, w = px.shape[:2]
    labels, count = ndimage.label(px[..., 3] > 24, np.ones((3, 3)))
    if not count:
        raise ValueError('Empty sheet')
    index = range(1, count + 1)
    area = ndimage.sum(np.ones_like(labels), labels, index)
    centre = ndimage.center_of_mass(np.ones_like(labels), labels, index)
    big = [int(i) for i in np.argsort(area)[::-1][:4]]
    quarter = [int(centre[i][0] > h / 2) * 2 + int(centre[i][1] > w / 2) for i in big]
    if sorted(quarter) != [0, 1, 2, 3]:
        raise ValueError('Poses touch or are missing: ' + str(quarter))
    # Loose sparks and feathers go with the closest body.
    away = [ndimage.distance_transform_edt(labels != i + 1) for i in big]
    owner = np.argmin(away, axis=0)
    out = [None] * 4
    for n, q in enumerate(quarter):
        part = px.copy()
        part[..., 3] = np.where((owner == n) & (away[n] < 90), part[..., 3], 0)
        part[part[..., 3] < 6] = 0
        ys, xs = np.nonzero(part[..., 3] > 24)
        out[q] = Image.fromarray(part[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return out


def shrink(image, scale):
    # Premultiplied, so transparent pixels never darken an outline.
    size = tuple(max(1, round(v * scale)) for v in image.size)
    return image.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')


def webp(image, quality=90):
    stream = io.BytesIO()
    image.save(stream, 'WEBP', quality=quality, method=6, alpha_quality=95)
    data = stream.getvalue()
    if data[8:16] != b'WEBPVP8X' or not data[20] & 16:
        raise ValueError('Expected transparency')
    return data


def framed(image, longest, margin):
    small = shrink(image, longest / max(image.size))
    canvas = Image.new('RGBA', (small.width + 2 * margin, small.height + 2 * margin))
    canvas.paste(small, (margin, margin))
    return canvas


def coiled(pose, rest):
    """A pose much smaller than the rest pose keeps its true size on screen."""
    want = max(rest.size)
    if max(pose.size) > want * .88:
        return framed(pose, 440, 4)
    canvas = Image.new('RGBA', (max(pose.width, round(want * .9)), want))
    canvas.paste(pose, ((canvas.width - pose.width) // 2, want - pose.height))
    return framed(canvas, 440, 4)


def drawings(number, sheet, swaps):
    cut = poses(sheet)
    for swap in swaps:
        name, source = swap.split('=')
        path, size = source.rsplit(':', 1)
        pose = Image.open(path).convert('RGBA')
        box = pose.getchannel('A').point(lambda a: 255 * (a > 24)).getbbox()
        cut[NAMES.index(name)] = shrink(pose.crop(box), float(size))
    atlas = Image.new('RGBA', (704, 704))
    scale = min(326 / max(max(p.size) for p in cut), 1)
    for i, pose in enumerate(cut):
        small = shrink(pose, scale)
        atlas.paste(small, (i % 2 * 352 + (352 - small.width) // 2, i // 2 * 352 + 338 - small.height))
    return {
        f'roster/{number}.webp': webp(framed(cut[0], 440, 4)),
        f'roster/{number}-coil.webp': webp(coiled(cut[2], cut[0])),
        f'roster/{number}-attack.webp': webp(framed(cut[3], 440, 4)),
        f'cards/{number}.webp': webp(framed(cut[0], 196, 2)),
        f'presence/{number}.webp': webp(atlas, 88),
    }


def main(number, sheet, *swaps):
    index = json.loads(INDEX.read_text())
    fresh = drawings(int(number), Image.open(sheet), swaps)
    old = {index['art'][name][0] for name in fresh}
    for key in sorted(old):
        with ZipFile(ROOT / key) as archive:
            items = [(n, fresh.get(n) or archive.read(n)) for n in archive.namelist()]
        del index['packs'][key]
        (ROOT / key).unlink()
        PACK(index, 'ascendant', items)
    INDEX.write_text(json.dumps(index, indent=1) + '\n')
    for name, data in fresh.items():
        print(name, len(data))


if __name__ == '__main__':
    main(*sys.argv[1:])
