#!/bin/sh
# Subset Ma Shan Zheng (OFL) to every character the film shows: run after any text change in story.js.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
CHARS=$(node -e "import('$HERE/story.js').then(S => { const all = [...S.VO.map(v => v.text), ...S.NOTES.map(n => n.text), ...S.TITLE, S.SEAL_TEXT, ...S.CREDITS].join(''); process.stdout.write([...new Set(all)].join('')); })")
ENC=$(node -e "process.stdout.write(encodeURIComponent(process.argv[1]))" "$CHARS")
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'
URL=$(curl -sfA "$UA" "https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&text=$ENC" | grep -o 'https://[^)]*' | head -1)
[ -n "$URL" ] || { echo "no font URL from Google Fonts"; exit 1; }
curl -sfA "$UA" -o "$HERE/fonts/MaShanZheng-subset.woff2" "$URL"
echo "@font-face{font-family:'MaShanZheng';src:url(MaShanZheng-subset.woff2) format('woff2')}" > "$HERE/fonts/fonts.css"
echo "$(printf %s "$CHARS" | wc -m) characters → fonts/MaShanZheng-subset.woff2 ($(wc -c < "$HERE/fonts/MaShanZheng-subset.woff2") bytes)"
