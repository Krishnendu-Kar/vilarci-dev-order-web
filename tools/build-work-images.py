"""Builds the screenshots for /work from assets/<project>/ folders.

    python tools/build-work-images.py

For every folder in assets/ it takes up to 7 images (jpg, jpeg, png, webp) and writes, into
img/work/<project>/, one web copy each: NN.jpg (phone: 420 px wide, website: 1000 px wide),
and lists them all in img/work/manifest.json, which js/work.js reads.

Order and choice: by default the images in file-name order (put 1-, 2-, ... in front of a
name to choose the order). Or add assets/<project>/_order.txt, one file name per line, in
the order to show; only the files listed there are used. "file name | Caption" sets the
caption shown in the viewer; otherwise it comes from the file name. Lines starting with #
are notes.

Phone screenshots that still include the status bar (very tall: height at least 2.1 times
the width) have the top 4.5% (time, network, battery) trimmed off.

Needs Pillow (pip install pillow). The originals in assets/ are never changed.
"""
import json
import os
import re
import shutil
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, 'assets')
OUT = os.path.join(ROOT, 'img', 'work')
MAX = 7
EXTS = ('.jpg', '.jpeg', '.png', '.webp')
WIDTH = {'phone': 420, 'wide': 1000}


def natural(name):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', name)]


def pick(folder):
    """[(file, caption or None)] in the order to show, at most MAX."""
    files = sorted((f for f in os.listdir(folder) if f.lower().endswith(EXTS)), key=natural)
    order = os.path.join(folder, '_order.txt')
    if os.path.exists(order):
        chosen = []
        for line in open(order, encoding='utf-8'):
            line = line.strip()
            if not line or line.startswith('#'):
                continue
            name, _, caption = (part.strip() for part in line.partition('|'))
            if name not in files:
                print(f'  ! {name}: listed in _order.txt but not in the folder, skipped')
                continue
            chosen.append((name, caption or None))
    else:
        chosen = [(f, None) for f in files]
    if len(chosen) > MAX:
        print(f'  ! {len(chosen)} images, only the first {MAX} are used')
    return chosen[:MAX]


def captions(names):
    """Captions from file names: number prefixes and the words every name shares are dropped,
    so "bring for me phone buyer app page.jpg" and "home phone buyer app page.png" become
    "Bring for me" and "Home"."""
    words = [re.sub(r'^\d+[\s._-]*', '', os.path.splitext(n)[0]).replace('_', ' ').replace('-', ' ').split()
             for n in names]
    if len(words) > 1:
        tail = 0
        while all(len(w) > tail + 1 for w in words) and len({tuple(w[len(w) - tail - 1:]) for w in words}) == 1:
            tail += 1
        if tail:
            words = [w[:len(w) - tail] for w in words]
    out = []
    for w in words:
        text = ' '.join(w).strip() or 'Screenshot'
        out.append(text[0].upper() + text[1:])
    return out


def build(project):
    folder = os.path.join(ASSETS, project)
    chosen = pick(folder)
    target = os.path.join(OUT, project)
    if os.path.isdir(target):
        shutil.rmtree(target)
    if not chosen:
        return None
    os.makedirs(target)
    auto = captions([name for name, _ in chosen])
    images, shapes = [], []
    for i, ((name, caption), fallback) in enumerate(zip(chosen, auto), start=1):
        im = Image.open(os.path.join(folder, name)).convert('RGB')
        w, h = im.size
        shape = 'phone' if h > w else 'wide'
        if shape == 'phone' and h >= 2.1 * w:
            im = im.crop((0, round(h * 0.045), w, h))
        width = min(WIDTH[shape], im.size[0])
        height = round(im.size[1] * width / im.size[0])
        file = f'{i:02d}.jpg'
        im.resize((width, height), Image.LANCZOS).save(
            os.path.join(target, file), 'JPEG', quality=82, optimize=True, progressive=True)
        entry = {'label': caption or fallback, 'sm': f'/img/work/{project}/{file}', 'w': width, 'h': height}
        images.append(entry)
        shapes.append(shape)
        print(f'  {i}. {name} -> {entry["label"]} ({shape})')
    return {'shape': max(set(shapes), key=shapes.count), 'images': images}


def main():
    if not os.path.isdir(ASSETS):
        sys.exit('No assets/ folder.')
    os.makedirs(OUT, exist_ok=True)
    manifest = {}
    for project in sorted(os.listdir(ASSETS)):
        if not os.path.isdir(os.path.join(ASSETS, project)) or project.startswith('.'):
            continue
        print(project)
        result = build(project)
        if result:
            manifest[project] = result
        else:
            print('  (no images yet)')
    with open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
    print(f'\nimg/work/manifest.json: {len(manifest)} project(s) with screenshots.')


if __name__ == '__main__':
    main()
