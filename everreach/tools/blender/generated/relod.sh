# relod.sh NAME SIZE SHARE MID FAR EXTRA : new lighter copies for a packed model
cd /tmp/hf; M=/home/user/my-dashboards/everreach/models; n=$1; [ -f pl/s-$n.glb ] || node plain.mjs $M/$n.glb pl/s-$n.glb
/tmp/w/bv/bin/python lods.py pl/s-$n.glb out/l-$n.glb $3 $4 $5 > out/lod-$n.log 2>&1 && PACK=/tmp/pack25 node pack.mjs out/l-$n.glb packed/$n.glb --tris 99999 --size $2 --lods 0 --paint 88 $6 | tail -1 | cut -c1-200 || { echo FAIL $n; tail -4 out/lod-$n.log; }
