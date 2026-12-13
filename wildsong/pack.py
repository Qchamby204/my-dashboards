from pathlib import Path
from zipfile import ZipFile, ZipInfo
import re, json, hashlib, sys, shutil
from collections import defaultdict

# Prepare the Wildsong Pages edition. Preserve unmodified WebPs, group by scene,
# and index their byte spans so a worker can read just one sprite at a time.
src, dest = map(Path,sys.argv[1:3])
def natural(s):
    return [int(w) if w.isdecimal() else w for w in re.split(r'(\d+)',s)]
def group(s):
    d, f = s.split('/') if '/' in s else ('splash', s)
    if d in ['walk','rides'] or d=='first' and f.startswith('swim-'): return 'travel'
    if d=='obj' and f in ['10.webp','13.webp']:return 'travel'
    if d=='surge' and f in ('arch.webp','terrace.webp','captain.webp','fountain.webp'):return 'village'
    if d=='dawn':
        if re.match('arena', f):return 'arenas'
        if re.match('ic-',f):return 'travel'
        if re.match('festival|starter|study|squall|partner', f):return 'prologue'
        return 'village'
    if d=='first':
        n=int(re.search(r'\d+',f)[0])
        return 'starter-'+['grove','flame','tide'][(n-1)//3]
    if d in ['cinder','coral','fern','haven'] and re.match(r'[acpi]\d',f):
        return d+'-town'
    return d

direct={'dawn/logo.webp','dawn/cover-wide.webp','dawn/cover-tall.webp'}
groups=defaultdict(list)
for p in sorted(src.rglob('*')):
    if not p.is_file():continue
    k=p.relative_to(src).as_posix()
    if p.suffix!='.webp' or k in direct:
        (dest/k).parent.mkdir(exist_ok=True,parents=True)
        shutil.copyfile(p,dest/k)
    else:
        groups[group(k)].append(k)
packs={}
art={}
out=dest/'art'
out.mkdir(exist_ok=True)
def pack(stem,keys):
    with ZipFile(out/'building.zip','w') as z:
        for s in keys:
            z.writestr(ZipInfo(s,date_time=(2026,12,12,0,0,0)),(src/s).read_bytes())
    blob=(out/'building.zip').read_bytes()
    h=hashlib.sha256(blob).hexdigest()
    name='art/'+stem+'-'+h[:10]+'.zip'
    (out/'building.zip').replace(dest/name)
    packs[name]=[len(blob),h]
    with ZipFile(dest/name) as z:
        for f in z.infolist():
            offset=f.header_offset+30+len(f.filename)
            assert blob[offset:offset+f.file_size]==(src/f.filename).read_bytes()
            art[f.filename]=[name,offset,f.file_size]
for g,files in sorted(groups.items()):
    batch=[]; length=0; n=1
    for k in sorted(files,key=natural):
        size=(src/k).stat().st_size
        if length+size>1950000 and batch:
            pack(f'{g}-{n}',batch)
            n+=1;length=0;batch=[]
        length+=size;batch.append(k)
    if batch:pack(f'{g}-{n}',batch)
for p in out.glob('*.zip'):
    if p.relative_to(dest).as_posix() not in packs:p.unlink()
(dest/'art-index.json').write_text(json.dumps({'packs':packs,'art':art},indent=1)+'\n')
print(len(packs),len(art),sum(x[0] for x in packs.values()))
