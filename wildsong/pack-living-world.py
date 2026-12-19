"""Pack the paired rest/active illustrated island discovery props."""
from pathlib import Path
import hashlib, importlib.util, json, sys
root=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('pack_roster',root/'pack-roster.py')
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
source=Path(sys.argv[1]);partial='--partial' in sys.argv
index=json.loads((root/'art-index.json').read_text())
index['art']={k:v for k,v in index['art'].items() if not k.startswith('living/')}
index['packs']={k:v for k,v in index['packs'].items() if not k.startswith('art/living-world-')}
seen=set()
for i in range(8):
 groups=[[f'{i}-{j}-{k}.webp' for k in (0,1)] for j in range(3)]
 if partial and not all((source/file).exists() for group in groups for file in group):continue
 pending=[];size=0
 for group in groups:
  pair=[]
  for file in group:
   data=(source/file).read_bytes()
   assert data[:4]==b'RIFF' and data[8:16]==b'WEBPVP8X' and data[20]&16,file
   sign=hashlib.sha256(data).digest();assert sign not in seen,file;seen.add(sign)
   pair.append(('living/'+file,data))
  n=sum(len(b)+128 for _,b in pair)
  if pending and size+n>460000:
   mod.pack(index,'living-world',pending);pending=[];size=0
  pending.extend(pair);size+=n
 if pending:mod.pack(index,'living-world',pending)
if not partial:
 assert len(seen)==48
 (root/'art-index.json').write_text(json.dumps(index,indent=1)+'\n')
print(len(seen),'illustrated discovery cels;',sum(v[0] for k,v in index['packs'].items() if k.startswith('art/living-world-')),'packed bytes')
