"""Pack the four-cel animation sheets. Pass the folder of new WebPs.

The original nine starter cycles live in the world packs. This catalogue
adds their three Awakened forms, the rest of the roster and the Crowns.
"""
import hashlib
import json
from pathlib import Path
from runpy import run_path
import sys

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / 'art-index.json'
ROSTER = run_path(str(ROOT / 'pack-roster.py'))
CROWNS = (3, 6, 9, *ROSTER['MYTHS'])
MAX_BYTES = 540000


def bundles():
    # Never download an extra legendary along with a player’s chosen one.
    for number in CROWNS:
        if number > 9:
            yield [str(number)]
        yield [f'{number}-crown']
    ordinary = [str(i) for i in range(10, 283) if i not in CROWNS]
    for i in range(0, len(ordinary), 2):
        yield ordinary[i:i + 2]


def encode(index, folder, build=bundles):
    seen = set()
    for group in build():
        entries = []
        size = 22
        for key in group:
            name = f'presence/{key}.webp'
            data = (folder / (key + '.webp')).read_bytes()
            digest = hashlib.sha256(data).digest()
            if digest in seen:
                raise ValueError(f'Duplicate sheet {key}')
            seen.add(digest)
            w = int.from_bytes(data[24:27], 'little') + 1
            h = int.from_bytes(data[27:30], 'little') + 1
            if (data[:4] != b'RIFF' or data[8:16] != b'WEBPVP8X' or
                    not data[20] & 16 or w != h or w % 2 or w < 600):
                raise ValueError(f'Expected a square 2 by 2 alpha WebP for {key}')
            item_size = len(data) + 76 + 2 * len(name)
            if 22 + item_size > MAX_BYTES:
                raise ValueError(f'Oversize sheet {key}')
            if entries and size + item_size > MAX_BYTES:
                ROSTER['pack'](index, 'presence', entries)
                entries, size = [], 22
            entries.append((name, data))
            size += item_size
        ROSTER['pack'](index, 'presence', entries)
    return len(seen)


def main(folder):
    index = json.loads(INDEX.read_text())
    prior = {k for k in index['packs'] if k.startswith('art/presence-')}
    index['packs'] = {k:v for k,v in index['packs'].items() if k not in prior}
    index['art'] = {k:v for k,v in index['art'].items() if v[0] not in prior}
    count = encode(index, folder)
    missing = [i for i in range(1, 283) if f'presence/{i}.webp' not in index['art']]
    if missing or count != 292:
        raise ValueError(f'Incomplete roster. Missing {missing}')
    INDEX.write_text(json.dumps(index, indent=1) + '\n')
    print('Packed', count, 'new four-pose sheets')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python3 pack-presence.py NEW_SHEETS_FOLDER')
    main(Path(sys.argv[1]))
