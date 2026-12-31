n=$1; s=$(/tmp/w/bv/bin/python - $n <<'P'
import sys,json,struct,io
from PIL import Image
b=open('/home/user/my-dashboards/everreach/models/%s.glb'%sys.argv[1],'rb').read();L=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+L]);o=28+L
z=[];
for m in j['materials']:
    t=j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']];i=t.get('source',t.get('extensions',{}).get('EXT_texture_webp',{}).get('source'));v=j['bufferViews'][j['images'][i]['bufferView']];z.append(Image.open(io.BytesIO(b[o+v.get('byteOffset',0):][:v['byteLength']])).size[0])
print(max(z))
P
); sh /tmp/hf/relod.sh $n $s .13 $2 $3
