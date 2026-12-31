n=$1; t=3500; case $n in inn-copperwood|inn-frostmere|inn-starfall|inn-goldsteppe) t=3500;; inn*) t=5000;; esac
g='42,14,.45,.72,.9'; case $n in *goldsteppe) g=-;; *dawnspire) g='24,14,.6,.85,.7';; *starfall) g='268,18,.16,.86,.9';; *ashenrift) g='20,16,.7,.6,1.1';; *sunvale) g='44,8,.5,.86,.8';; esac
/tmp/w/bv/bin/python /tmp/hf/house.py /tmp/hf/rawf/b-$n.glb h-$n ${2:--90} $t "$g" 2>&1 | grep "fit\|rror"
