"""Pack transparent directional NPC movement cels by four-character groups."""
from pathlib import Path
import hashlib, importlib.util, json, sys
root=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('pack_roster',root/'pack-roster.py')
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
source=Path(sys.argv[1])
partial='--partial' in sys.argv
index=json.loads((root/'art-index.json').read_text())
index['art']={k:v for k,v in index['art'].items() if not k.startswith('people-motion/')}
index['packs']={k:v for k,v in index['packs'].items() if not k.startswith('art/people-motion-')}
seen=set()
for group in range(4,84,4):
 names=[[f'{id}-{pose}.webp' for pose in ('front-step','side-idle','back','back-step')] for id in range(group,group+4)]
 if partial and not all((source/name).is_file() for row in names for name in row):continue
 pending=[];size=0
 for row in names:
  items=[]
  for file in row:
   data=(source/file).read_bytes()
   assert data[:4]==b'RIFF' and data[8:16]==b'WEBPVP8X' and data[20]&16,file
   sign=hashlib.sha256(data).digest();assert sign not in seen,file;seen.add(sign)
   items.append(('people-motion/'+file,data))
  n=sum(len(b)+128 for _,b in items)
  if pending and size+n>460000:
   mod.pack(index,'people-motion',pending);pending=[];size=0
  pending.extend(items);size+=n
 if pending:mod.pack(index,'people-motion',pending)
if not partial:
 assert len(seen)==320
 (root/'art-index.json').write_text(json.dumps(index,indent=1)+'\n')
print(len(seen),'directional movement illustrations;',sum(v[0] for k,v in index['packs'].items() if k.startswith('art/people-motion-')),'packed bytes')
