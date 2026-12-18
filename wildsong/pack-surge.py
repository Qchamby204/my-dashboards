"""Bundle each form's two transparent attack drawings for on-demand loading."""
import hashlib
import json
from pathlib import Path
from runpy import run_path
import sys

root = Path(__file__).resolve().parent
roster = run_path(str(root / 'pack-roster.py'))


def main(folder):
    path = root / 'art-index.json'
    index = json.loads(path.read_text())
    previous = {k for k in index['packs'] if k.startswith('art/surge-poses-')}
    index['packs'] = {k:v for k,v in index['packs'].items() if k not in previous}
    index['art'] = {k:v for k,v in index['art'].items() if v[0] not in previous}
    hashes = set()
    for number in (3, 6, 9, *roster['MYTHS']):
        entries = []
        for exposure in ('coil', 'attack'):
            name = f'{number}-{exposure}.webp'
            data = (folder / name).read_bytes()
            sha = hashlib.sha256(data).digest()
            if (sha in hashes or data[:4] != b'RIFF' or data[8:16] != b'WEBPVP8X'
                    or not data[20] & 16):
                raise ValueError(f'Expected a unique transparent WebP for {name}')
            entries.append(('surge-poses/' + name, data))
            hashes.add(sha)
        roster['pack'](index, 'surge-poses', entries)
    path.write_text(json.dumps(index, indent=1) + '\n')
    print(len(hashes), 'alternate attack drawings')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
