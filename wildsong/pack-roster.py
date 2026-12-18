"""Build the on-demand creature packs from flat roster and card WebP folders."""
import hashlib
import io
import json
from pathlib import Path
import sys
from zipfile import ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
INDEX = ROOT/'art-index.json'
MYTHS = (49,50,51,52,53,54,123,132,141,276,277,278,279,280,281,282)
CAP = 545_000

def pack(index, family, items):
    stream = io.BytesIO()
    spans = {}
    with ZipFile(stream, 'w', ZIP_STORED) as archive:
        for name, data in items:
            entry = ZipInfo(name, (2026,12,18,0,0,0))
            archive.writestr(entry, data)
            start = entry.header_offset + 30 + len(name.encode('ascii'))
            spans[name] = [start,len(data)]
    buf = stream.getvalue()
    sha = hashlib.sha256(buf).hexdigest()
    key = 'art/'+family+'-'+sha[:16]+'.zip'
    for name, (start, size) in spans.items():
        if buf[start:start+size] != dict(items)[name]:
            raise ValueError('Range error for '+name)
        index['art'][name] = [key,start,size]
    index['packs'][key] = [len(buf),sha]
    path = ROOT/key
    if not path.exists() or path.read_bytes()!=buf:
        path.write_bytes(buf)

def encode(index, family, source, groups):
    pending, n = [],0
    seen = set()
    for group in groups:
        for label in group:
            items = []
            poses = [''] if family=='cards' else (['','-coil','-attack','-radiance'] if label in MYTHS else ['','-attack'])
            for pose in poses:
                filename = str(label)+pose+'.webp'
                data = (source/filename).read_bytes()
                if data[:4]!=b'RIFF' or data[8:16]!=b'WEBPVP8X' or not (data[20]&16):
                    raise ValueError('Expected a transparent WebP for '+filename)
                signature = hashlib.sha256(data).digest()
                if signature in seen:
                    raise ValueError('Duplicate artwork for '+filename)
                seen.add(signature)
                items.append((family+'/'+filename,data))
            size = sum(len(b)+128 for _,b in items)
            if pending and n+size>CAP:
                pack(index,family,pending)
                pending, n = [],0
            pending.extend(items)
            n+=size
        if pending:
            pack(index,family,pending)
            pending, n = [],0
    print(family,len(seen),'images')

def main(art, cards):
    index=json.loads(INDEX.read_text())
    index['packs']={k:v for k,v in index['packs'].items() if not k.startswith(('art/roster-','art/cards-'))}
    index['art']={k:v for k,v in index['art'].items() if not k.startswith(('roster/','cards/'))}
    groups=[MYTHS,range(55,109),range(142,206),range(10,49),
            [i for i in range(109,141) if i not in MYTHS],range(206,276)]
    encode(index,'roster',art,groups)
    encode(index,'cards',cards,[MYTHS,[i for i in range(1,283) if i not in MYTHS]])
    INDEX.write_text(json.dumps(index,indent=1)+'\n')

if __name__=='__main__':
    if len(sys.argv)!=3:
        raise SystemExit('Usage: python3 pack-roster.py ROSTER_DIR CARDS_DIR')
    main(Path(sys.argv[1]), Path(sys.argv[2]))
