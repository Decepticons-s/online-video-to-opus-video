#!/bin/sh
# Fonts (all SIL OFL 1.1): Zhuque Fangsong (朱雀仿宋, the long-Fangsong lettering of Chinese technical drawings) subset to every
# character the film draws; Architects Daughter and B612 for Latin labels and the title block. Run after any text change in story.js
# or voice/lines.json. Needs the network; fonttools goes into a private venv in tools/.fontvenv (not the library's .venv).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
if [ ! -x "$HERE/tools/.fontvenv/bin/pyftsubset" ]; then
  if command -v uv >/dev/null; then uv venv -q "$HERE/tools/.fontvenv" && uv pip install -q --python "$HERE/tools/.fontvenv/bin/python" fonttools brotli
  else python3 -m venv "$HERE/tools/.fontvenv" && "$HERE/tools/.fontvenv/bin/pip" -q install fonttools brotli; fi
fi
CHARS=$(cd "$HERE" && node -e "import('./story.js').then(S => { const L = JSON.parse(require('fs').readFileSync('voice/lines.json', 'utf8')); process.stdout.write([...new Set(S.allText(L))].join('')); })")
DL=$(mktemp -d)   # downloads live in their own empty folder
curl -sSfL -o "$DL/zq.zip" https://github.com/TrionesType/zhuque/releases/download/v0.212/ZhuqueFangsong-v0.212.zip
(cd "$DL" && unzip -q zq.zip)
curl -sSfL -o "$HERE/fonts/OFL-ZhuqueFangsong.txt" https://raw.githubusercontent.com/TrionesType/zhuque/master/LICENSE.txt
"$HERE/tools/.fontvenv/bin/pyftsubset" "$DL/ZhuqueFangsong-Regular.ttf" --text="$CHARS" --flavor=woff2 --output-file="$HERE/fonts/ZhuqueFangsong-subset.woff2" --layout-features='*'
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
@font-face{font-family:'Zhuque';src:url(ZhuqueFangsong-subset.woff2) format('woff2');font-weight:400}
@font-face{font-family:'Architects';src:url(ArchitectsDaughter.woff2) format('woff2');font-weight:400}
@font-face{font-family:'B612';src:url(B612-Regular.woff2) format('woff2');font-weight:400}
@font-face{font-family:'B612';src:url(B612-Bold.woff2) format('woff2');font-weight:700}
CSS
rm -rf "$DL"
echo "$(printf %s "$CHARS" | wc -m) characters → fonts/ZhuqueFangsong-subset.woff2 ($(wc -c < "$HERE/fonts/ZhuqueFangsong-subset.woff2") bytes)"
