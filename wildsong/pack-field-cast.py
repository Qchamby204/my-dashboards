"""Pack original, transparent front and side overworld NPC illustrations."""
from pathlib import Path
import hashlib, importlib.util,json,sys
root=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('pack_roster',root/'pack-roster.py')
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
source=Path(sys.argv[1])
index=json.loads((root/'art-index.json').read_text())
assert len(list(source.glob('*.webp')))==160
index['art']={k:v for k,v in index['art'].items() if not k.startswith('people-map/')}
index['packs']={k:v for k,v in index['packs'].items() if not k.startswith('art/field-cast-')}
pending=[];size=0;seen=set()
for id in range(4,84):
 pair=[]
 for suffix in ('','-side'):
  file=f'{id}{suffix}.webp';data=(source/file).read_bytes()
  assert data[:4]==b'RIFF' and data[8:16]==b'WEBPVP8X' and data[20]&16,file
  sign=hashlib.sha256(data).digest();assert sign not in seen,file;seen.add(sign)
  pair.append(('people-map/'+file,data))
 n=sum(len(b)+128 for _,b in pair)
 if pending and size+n>460000:
  mod.pack(index,'field-cast',pending);pending=[];size=0
 pending.extend(pair);size+=n
if pending:mod.pack(index,'field-cast',pending)
(root/'art-index.json').write_text(json.dumps(index,indent=1)+'\n')
print(len(seen),'field character illustrations; bytes',sum(v[0] for k,v in index['packs'].items() if k.startswith('art/field-cast-')))
