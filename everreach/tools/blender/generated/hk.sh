# hk.sh QN FILE : lighter copies and packing for entrances, lairs and the chest
cd /tmp/hf; /tmp/w/bv/bin/python lods.py out/$1.glb out/l-$2.glb .16 .34 .1 > out/lod-$2.log 2>&1 && PACK=/tmp/pack25 node pack.mjs out/l-$2.glb packed/$2.glb --tris 99999 --size ${3:-1024} --lods 0 | tail -1 | cut -c1-120 && node /tmp/slim.cjs packed/$2.glb || { echo FAIL $2; tail -4 out/lod-$2.log; }
ls -la packed/$2.glb | awk '{print $5,$9}'
