# TAGS="反诈 AI 科普 vide知识大赏" fill.sh <page> <NN> <title> <desc>   (covers: $W/<NN>-cover.jpg 3:4, $W/<NN>-cover-h.jpg 4:3): title, description, topics, AI declaration, covers. Never presses publish.
P=$1; N=$2; R0=$(cd "$(dirname "$0")/../.." && pwd); W=${W:-$R0/runs/_work/pub}; mkdir -p "$W"; cd "$R0"
b(){ timeout 40 orca browser "$@" --page $P 2>&1; }
snap(){ b snapshot > $W/s.txt; }
ref(){ snap; grep -E "$1" $W/s.txt | grep -o 'ref=e[0-9]*' | ${2:-head} -1 | cut -d= -f2; }
need(){ [ -n "$1" ] || { echo "STOP: no $2"; exit 1; }; }
R=$(ref 'textbox "填写作品标题'); need "$R" title; b fill --element @$R --value "$3" >/dev/null
R=$(ref contenteditable); need "$R" desc; b click --element @$R >/dev/null; b inserttext --text "$4 " >/dev/null
for t in ${TAGS:-AI 科普 vide知识大赏}; do b type --input "#$t" >/dev/null; sleep 3; b keypress --key Space >/dev/null; sleep 1; done
snap; R=$(grep -B1 'StaticText "自主声明"' $W/s.txt | grep -o 'ref=e[0-9]*' | head -1 | cut -d= -f2); need "$R" declaration; b click --element @$R >/dev/null; sleep 2
R=$(ref 'radio "内容由AI生成"'); need "$R" ai-radio; b click --element @$R >/dev/null; sleep 1; R=$(ref 'button "确定"' tail); need "$R" ok; b click --element @$R >/dev/null; sleep 2
snap; R=$(grep -B4 'StaticText "竖封面3:4"' $W/s.txt | grep -o 'ref=e[0-9]*' | tail -1 | cut -d= -f2); need "$R" cover; b click --element @$R >/dev/null; sleep 4
up(){ snap; R=$(grep -B1 '点击上传文件或拖拽' $W/s.txt | grep -o 'ref=e[0-9]*' | tail -1 | cut -d= -f2); need "$R" cover-input; b upload --element @$R --files $1 | head -1 | cut -c1-60; sleep 4; }
up $W/$N-cover.jpg; R=$(ref 'button "设置横封面"' tail); need "$R" h-cover; b click --element @$R >/dev/null; sleep 3
up $W/$N-cover-h.jpg; b screenshot | grep -o '/tmp[^ ]*png' | head -1 | xargs -I{} cp {} $W/$N-dlg.png
R=$(ref 'button "完成"' tail); need "$R" done; b click --element @$R >/dev/null; sleep 5
snap; grep -E 'textbox "填写|contenteditable|内容由AI生成"|已上传|checked=true' $W/s.txt | cut -c1-190; echo FILLED
