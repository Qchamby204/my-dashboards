k=$1; cd /tmp/work
/tmp/bl/bin/python make.py $k 23000 v > mk_$k.log 2>&1; SHE=1 /tmp/bl/bin/python make.py $k 23000 v > mkw_$k.log 2>&1; /tmp/bl/bin/python icons.py $k > ic_$k.log 2>&1
n=$(echo $k | tr _ -); cd /home/user/my-dashboards/everreach
for w in "" -w; do PACK=/tmp/pack node tools/pack.mjs /tmp/work/out/$k$w.glb models/set-$n$w.glb --tris 20000 | tail -1; done; cp /tmp/work/out/icons-$k.webp items-$n.webp
