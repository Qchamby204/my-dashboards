cd /tmp/hf; n=$1; P=/tmp/w/bv/bin/python; shift; cp out/set-$n-plain.blend out/set-$n-gen.blend
$P backs.py set-$n-gen "$@" > out/k-$n.log 2>&1; grep "warm\|laid\|Error" out/k-$n.log | tr '\n' ' '; echo $n
$P bindh.py set-$n-gen set-$n > out/$n.log 2>&1; grep "Error" out/$n.log
