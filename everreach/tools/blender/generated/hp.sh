n=$1; cd /tmp/hf; o=house-$n; case $n in inn-*) o=$n;; esac
/tmp/w/bv/bin/python lods.py out/m-$n.glb out/l-$o.glb .16 .34 .1 > out/lod-$n.log 2>&1 && PACK=/tmp/pack25 node pack.mjs out/l-$o.glb packed/$o.glb --tris 99999 --size 1024 --lods 0 | tail -1 >/dev/null && node /tmp/slim.cjs packed/$o.glb || tail -4 out/lod-$n.log
