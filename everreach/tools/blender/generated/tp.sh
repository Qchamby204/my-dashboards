# tp.sh TREE FILE : lighter copies, pack, no shine picture
cd /tmp/hf; /tmp/w/bv/bin/python lods.py out/$1.glb out/l-$1.glb .26 .42 .1 > out/lod-$1.log 2>&1 && PACK=/tmp/pack25 node pack.mjs out/l-$1.glb packed/$2.glb --tris 99999 --size 1024 --lods 0 | tail -1 | cut -c1-140 && node /tmp/slim.cjs packed/$2.glb || tail -4 out/lod-$1.log
