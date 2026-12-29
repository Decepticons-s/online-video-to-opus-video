#!/bin/sh
# 像素字体（Fusion Pixel 12px，OFL）按片中用字取子集：改过台词或画面文字后重跑。full.ttf 不进仓库
F=$(cd "$(dirname "$0")/.." && pwd); cd "$F"
cat voice/lines.json *.js | uv run -q --with fonttools --with brotli python -c "
import sys; from fontTools import subset
t=''.join(sorted(set(sys.stdin.read())))+''.join(map(chr,range(32,127)))+'¥×→←↑↓…—“”‘’'
o=subset.Options(); o.flavor='woff2'; f=subset.load_font('fonts/full.ttf',o); s=subset.Subsetter(o); s.populate(text=t); s.subset(f); subset.save_font(f,'fonts/px.woff2',o)
c=set(subset.load_font('fonts/full.ttf',subset.Options()).getBestCmap()); print('缺字：',[x for x in t if ord(x) not in c and ord(x)>32])"
