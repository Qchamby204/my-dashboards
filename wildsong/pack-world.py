"""Build the world illustration packs. Supply the root of the WebP folders."""
import json
from pathlib import Path
import re
from runpy import run_path
import sys

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / 'art-index.json'
pack = run_path(str(ROOT / 'pack-roster.py'))['pack']


def order(path):
    return [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', path.name)]


def main(root):
    index = json.loads(INDEX.read_text())
    prefix = 'art/world-'
    old = {path for path, (key, *_) in index['art'].items() if key.startswith(prefix)}
    index['packs'] = {k:v for k,v in index['packs'].items() if not k.startswith(prefix)}
    art = index['art']
    for path in old:
        del art[path]
    for folder in sorted(root.iterdir()):
        if not folder.is_dir():
            continue
        pending, size = [], 22
        paths = sorted(folder.glob('*.webp'), key=order)
        for path in paths:
            name = path.relative_to(root).as_posix()
            data = path.read_bytes()
            n = len(data) + 76 + 2 * len(name)
            if n > 539978 or data[:4] != b'RIFF' or data[8:12] != b'WEBP':
                raise ValueError(f'Check size and format of {path}')
            if n + size > 540000:
                pack(index, 'world-'+folder.name, pending)
                pending, size = [], 22
            pending.append((name, data))
            size += n
        if pending:
            pack(index, 'world-'+folder.name, pending)
        print(folder.name, len(paths))
    for k in range(9):
        art[f'walk/{k}.webp'] = art[f'travellers/w{k}.webp']
    for ride in ['run', 'swim', 'fly']:
        for k in range(3):
            frame = art[f'travellers/{ride}-{k}.webp']
            art[f'rides/{ride}-{k}.webp'] = frame
            if ride == 'swim':
                art[f'first/swim-{k}.webp'] = frame
    if old.difference(art):
        raise ValueError(f'Incomplete input, missing {sorted(old.difference(art))}')
    INDEX.write_text(json.dumps(index, indent=1)+'\n')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python3 pack-world.py WORLD_ART_DIRECTORY')
    main(Path(sys.argv[1]))
