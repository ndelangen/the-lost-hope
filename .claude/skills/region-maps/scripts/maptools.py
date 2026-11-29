"""Region map tools: crop a region from the world art, cut and stitch refinement tiles, and check a
region map against the world map. Run with a Python that has numpy, scipy and pillow (see SKILL.md).

  maptools.py crop    <slug> <workdir>                 base.png + guide.png from the world art
  maptools.py tiles   <slug> <map.png> <workdir> <cols> <rows> <core> <overlap> [--shift]
  maptools.py stitch  <workdir> <out.png>
  maptools.py overlay <slug> <map.png> <outdir>        agreement score + overlay images
"""

import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
SKILL = os.path.join(REPO, '.claude/skills/region-maps')
WORLD = os.path.join(REPO, 'assets/images/maps/world.png')
DATA = json.load(open(os.path.join(SKILL, 'data/regions.json')))
LABELS = np.asarray(Image.open(os.path.join(SKILL, 'data/realm-labels.png')))
W2, H2 = 3072, 2048


def box_of(slug):
    if slug not in DATA['boxes']:
        sys.exit(f'No crop box for {slug}. Known: {", ".join(sorted(DATA["boxes"]))}')
    return DATA['boxes'][slug]


def world_crop(box, size=(1536, 1024)):
    world = Image.open(WORLD).convert('RGB')
    w, h = world.size
    x0, y0, x1, y1 = box
    return world.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h))).resize(size, Image.LANCZOS)


def region_mask(slug, box, size=(1536, 1024)):
    index = next((l['index'] for l in DATA['labels'] if l['slug'] == slug), None)
    if index is None:
        return None
    h, w = LABELS.shape
    x0, y0, x1, y1 = box
    crop = (LABELS[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)] == index).astype(np.uint8) * 255
    return np.asarray(Image.fromarray(crop).resize(size, Image.BILINEAR)) > 127


def crop(slug, workdir):
    os.makedirs(workdir, exist_ok=True)
    box = box_of(slug)
    base = world_crop(box)
    base.save(os.path.join(workdir, 'base.png'))
    guide = base.convert('RGBA')
    mask = region_mask(slug, box)
    if mask is not None:
        overlay = np.zeros((1024, 1536, 4), np.uint8)
        overlay[mask] = [255, 0, 255, 45]
        overlay[mask ^ nd.binary_erosion(mask, iterations=4)] = [255, 0, 255, 255]
        guide = Image.alpha_composite(guide, Image.fromarray(overlay))
    guide.convert('RGB').save(os.path.join(workdir, 'guide.png'))
    print(f'{workdir}/base.png and guide.png for {slug} (box {box})')


def tiles(slug, map_path, workdir, cols, rows, core, overlap, shift):
    os.makedirs(workdir, exist_ok=True)
    big = Image.open(map_path).convert('RGB').resize((W2, H2), Image.LANCZOS)
    big.save(os.path.join(workdir, 'base-3072.png'))
    world = Image.open(WORLD).convert('RGB')
    ww, wh = world.size
    bx0, by0, bx1, by1 = box_of(slug)
    thumb = big.resize((768, 512))
    xs = [min(W2, c * core + (core // 2 if shift and c else 0)) for c in range(cols + 1)]
    ys = [min(H2, r * core + (core // 2 if shift and r else 0)) for r in range(rows + 1)]
    xs[-1], ys[-1] = W2, H2
    meta = []
    for r in range(rows):
        for c in range(cols):
            x0, x1 = max(0, xs[c] - overlap), min(W2, xs[c + 1] + overlap)
            y0, y1 = max(0, ys[r] - overlap), min(H2, ys[r + 1] + overlap)
            side = min(max(x1 - x0, y1 - y0), H2)
            cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
            x0, y0 = max(0, min(W2 - side, cx - side // 2)), max(0, min(H2 - side, cy - side // 2))
            x1, y1 = x0 + side, y0 + side
            name = f't{r}{c}'
            d = os.path.join(workdir, name)
            os.makedirs(d, exist_ok=True)
            big.crop((x0, y0, x1, y1)).resize((1024, 1024), Image.LANCZOS).save(os.path.join(d, 'tile.png'))
            wx0, wx1 = (bx0 + x0 / W2 * (bx1 - bx0)) * ww, (bx0 + x1 / W2 * (bx1 - bx0)) * ww
            wy0, wy1 = (by0 + y0 / H2 * (by1 - by0)) * wh, (by0 + y1 / H2 * (by1 - by0)) * wh
            world.crop((round(wx0), round(wy0), round(wx1), round(wy1))).resize((1024, 1024), Image.LANCZOS).save(
                os.path.join(d, 'world-ref.png'))
            t = thumb.copy()
            ImageDraw.Draw(t).rectangle((x0 / 4, y0 / 4, x1 / 4, y1 / 4), outline=(255, 0, 255), width=2)
            t.save(os.path.join(d, 'overview.png'))
            meta.append({'name': name, 'box': [x0, y0, x1, y1]})
    json.dump(meta, open(os.path.join(workdir, 'meta.json'), 'w'))
    print(f'{len(meta)} tiles in {workdir}')


def stitch(workdir, out):
    big = np.asarray(Image.open(os.path.join(workdir, 'base-3072.png')).convert('RGB')).astype(float)
    acc = np.zeros_like(big)
    wsum = np.zeros(big.shape[:2])
    done = 0
    for t in json.load(open(os.path.join(workdir, 'meta.json'))):
        f = os.path.join(workdir, t['name'], 'refined.png')
        if not os.path.exists(f):
            continue
        x0, y0, x1, y1 = t['box']
        im = np.asarray(Image.open(f).convert('RGB').resize((x1 - x0, y1 - y0), Image.LANCZOS)).astype(float)
        h, w = y1 - y0, x1 - x0
        ramp = 128.0
        wy = np.clip(np.minimum(np.arange(h) + 1, h - np.arange(h)) / ramp, 0, 1)
        wx = np.clip(np.minimum(np.arange(w) + 1, w - np.arange(w)) / ramp, 0, 1)
        if y0 == 0: wy[: h // 2] = 1
        if y1 == H2: wy[h // 2:] = 1
        if x0 == 0: wx[: w // 2] = 1
        if x1 == W2: wx[w // 2:] = 1
        weight = np.outer(wy, wx)
        acc[y0:y1, x0:x1] += im * weight[..., None]
        wsum[y0:y1, x0:x1] += weight
        done += 1
    blended = np.where(wsum[..., None] > 0, acc / np.maximum(wsum, 1e-6)[..., None], big)
    mix = np.clip(wsum, 0, 1)[..., None]
    Image.fromarray((big * (1 - mix) + blended * mix).astype(np.uint8)).save(out)
    print(f'{done} tiles stitched into {out}')


def water(image):
    """Sea and lakes only: blue-shadowed snow and thin rivers would otherwise count as water."""
    a = np.asarray(image.resize((600, 400))).astype(float)
    raw = (a[..., 2] > a[..., 0] + 25) & (a[..., 2] >= a[..., 1] - 12)
    opened = nd.binary_opening(raw, iterations=2)
    labels, count = nd.label(opened)
    if count == 0:
        return opened
    sizes = nd.sum(opened, labels, range(1, count + 1))
    return np.isin(labels, np.where(sizes >= 40)[0] + 1)


def overlay(slug, map_path, outdir):
    os.makedirs(outdir, exist_ok=True)
    world = Image.open(WORLD).convert('RGB')
    w, h = world.size
    x0, y0, x1, y1 = box_of(slug)
    box = (round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h))
    crop = world.crop(box)
    region = Image.open(map_path).convert('RGB').resize(crop.size, Image.LANCZOS)
    pasted = world.copy()
    pasted.paste(region, box[:2])
    ImageDraw.Draw(pasted).rectangle(box, outline=(255, 0, 255), width=6)
    pasted.resize((1536, 1024), Image.LANCZOS).save(os.path.join(outdir, f'{slug}-on-world.png'))
    strip = Image.new('RGB', (crop.width * 3, crop.height))
    strip.paste(crop, (0, 0))
    strip.paste(region, (crop.width, 0))
    strip.paste(Image.blend(crop, region, 0.5), (crop.width * 2, 0))
    strip.resize((strip.width // 2, strip.height // 2), Image.LANCZOS).save(os.path.join(outdir, f'{slug}-vs-world.png'))
    agree = (water(crop) == water(region)).mean()
    print(f'land/water agreement with the world map: {agree:.1%} (aim for 97% or more)')


if __name__ == '__main__':
    command, *args = sys.argv[1:] or ['help']
    if command == 'crop':
        crop(args[0], args[1])
    elif command == 'tiles':
        tiles(args[0], args[1], args[2], int(args[3]), int(args[4]), int(args[5]), int(args[6]), '--shift' in args)
    elif command == 'stitch':
        stitch(args[0], args[1])
    elif command == 'overlay':
        overlay(args[0], args[1], args[2])
    else:
        print(__doc__)
