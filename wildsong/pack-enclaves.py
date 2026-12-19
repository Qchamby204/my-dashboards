"""Pack sixteen interior paintings and nine transparent puzzle props."""
from pathlib import Path
import hashlib, importlib.util, json, sys
root=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('pack_roster',root/'pack-roster.py')
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
source=Path(sys.argv[1])
index=json.loads((root/'art-index.json').read_text())
index['art']={k:v for k,v in index['art'].items() if not k.startswith('enclaves/')}
index['packs']={k:v for k,v in index['packs'].items() if not k.startswith('art/enclaves-')}
files=[f'{i}-{j}.webp' for i in range(8) for j in range(2)]+[f'prop-{n}.webp' for n in ('lever','valve','plate','capacitor','pillar','chest','lectern','bench','seal')]
seen=set();pending=[];size=0
for name in files:
 data=(source/name).read_bytes();assert data[:4]==b'RIFF' and data[8:12]==b'WEBP',name
 if name.startswith('prop-'):assert data[12:16]==b'VP8X' and data[20]&16,name
 sign=hashlib.sha256(data).digest();assert sign not in seen,name;seen.add(sign)
 n=len(data)+128
 if pending and size+n>460000:
  mod.pack(index,'enclaves',pending);pending=[];size=0
 pending.append(('enclaves/'+name,data));size+=n
if pending:mod.pack(index,'enclaves',pending)
assert len(seen)==25
(root/'art-index.json').write_text(json.dumps(index,indent=1)+'\n')
print(len(seen),'interior and prop illustrations')
