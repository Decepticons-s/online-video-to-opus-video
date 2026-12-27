D=$(cd "$(dirname "$0")" && pwd); . "$D/env.sh"; F=$1; shift; O=$S/$1; shift; mkdir -p $O; cd $LIB
node core/render/still.mjs $F "$@" --size 1080x1920 --out $O --prefix t_ 2>&1 | grep -iE "error|fail" | head
