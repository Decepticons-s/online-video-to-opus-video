# send.sh <page> <file>: pass a big file to the page in 8 MB parts, verify SHA-256, hand it to the site's file input
P=$1; F=$2; F=$(realpath "$F"); R0=$(cd "$(dirname "$0")/../.." && pwd); W=${W:-$R0/runs/_work/pub}; mkdir -p "$W"; N=$(basename "$F"); C=$W/c_$N; cd "$R0"
ev(){ timeout 40 orca browser eval --page $P --expression "$1" 2>&1; }
rm -rf $C; mkdir $C; split -b 8000000 -d "$F" $C/p; SHA=$(sha256sum "$F" | cut -d' ' -f1)
ev 'window.__p=[];document.getElementById("__f")?.remove();{const i=document.createElement("input");i.type="file";i.id="__f";document.body.append(i)};"ready"' | grep -q ready || { echo "setup failed"; exit 1; }
for c in $C/p*; do n=$(basename $c)
 timeout 50 orca browser upload --page $P --element '#__f' --files $c >/dev/null 2>&1
 r=$(ev "(async()=>{const f=document.getElementById('__f').files[0];if(!f||f.name!=='$n'||f.size!==$(stat -c %s $c))return 'BAD';window.__p.push(await f.arrayBuffer());return 'OK '+window.__p.length})()"); echo "$n $r"; case "$r" in *OK*) ;; *) exit 1;; esac; done
r=$(ev "(async()=>{const b=new Blob(window.__p);const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');window.__file=new File([b],'$N',{type:'video/mp4'});window.__p=[];document.getElementById('__f').remove();return h+' '+b.size})()"); echo "$r"
echo "$r" | grep -q $SHA || { echo "HASH MISMATCH"; exit 1; }
echo "hash ok"
ev "(()=>{const i=[...document.querySelectorAll('input[type=file]')].find(e=>/video|mp4/.test(e.accept))||document.querySelector('input[type=file]');const d=new DataTransfer();d.items.add(window.__file);i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));return 'given '+i.accept.slice(0,60)})()"
rm -rf $C; echo DONE
