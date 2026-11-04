#!/bin/sh
# Fonts (all SIL OFL 1.1): Architects Daughter (the hand lettering, labels, notes and subtitles of the English cut) and B612
# (title-block fields, the NOTE cell, the stamp). Latin subsets from Google Fonts; every character the film draws is in them
# (check: story.js allText). Needs the network.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'
get() {   # family, weight, file: the Latin subset of a Google font
  URL=$(curl -sfA "$UA" "https://fonts.googleapis.com/css2?family=$1:wght@$2&subset=latin" | grep -A3 '/\* latin \*/' | grep -o 'https://[^)]*' | head -1)
  [ -n "$URL" ] || URL=$(curl -sfA "$UA" "https://fonts.googleapis.com/css2?family=$1:wght@$2" | grep -o 'https://[^)]*' | tail -1)
  curl -sSfA "$UA" -o "$HERE/fonts/$3" "$URL"
}
get Architects+Daughter 400 ArchitectsDaughter.woff2
get B612 400 B612-Regular.woff2
get B612 700 B612-Bold.woff2
curl -sSfL -o "$HERE/fonts/OFL-ArchitectsDaughter.txt" https://raw.githubusercontent.com/google/fonts/main/ofl/architectsdaughter/OFL.txt
curl -sSfL -o "$HERE/fonts/OFL-B612.txt" https://raw.githubusercontent.com/google/fonts/main/ofl/b612/OFL.txt
cat > "$HERE/fonts/fonts.css" <<'CSS'
@font-face{font-family:'Architects';src:url(ArchitectsDaughter.woff2) format('woff2');font-weight:400}
@font-face{font-family:'B612';src:url(B612-Regular.woff2) format('woff2');font-weight:400}
@font-face{font-family:'B612';src:url(B612-Bold.woff2) format('woff2');font-weight:700}
CSS
echo "fonts ok"
