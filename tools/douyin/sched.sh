# TAGS=… sched.sh <page> <title> <Beijing "YYYY-MM-DD HH:MM">: set the schedule, verify everything, submit, verify the listing
P=$1; T=$2; BJ=$3; R0=$(cd "$(dirname "$0")/../.." && pwd); W=${W:-$R0/runs/_work/pub}; mkdir -p "$W"; cd "$R0"
b(){ timeout 40 orca browser "$@" --page $P 2>&1; }
LA=$(TZ=America/Los_Angeles date -d "TZ=\"Asia/Shanghai\" $BJ" '+%Y-%m-%d %H:%M'); echo "Beijing $BJ = page $LA"
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do b snapshot > $W/s.txt; grep -q '作品未见异常' $W/s.txt && break; sleep 4; done
if ! grep -q 'textbox "日期和时间"' $W/s.txt; then R=$(grep 'checkbox "定时发布"' $W/s.txt | grep -o 'ref=e[0-9]*' | cut -d= -f2); b check --element @$R >/dev/null; sleep 2; b snapshot > $W/s.txt; fi
R=$(grep 'textbox "日期和时间"' $W/s.txt | grep -o 'ref=e[0-9]*' | cut -d= -f2); [ -n "$R" ] || { echo "STOP no time field"; exit 1; }
b click --element @$R >/dev/null; sleep 1; b fill --element @$R --value "$LA" >/dev/null; b keypress --key Enter >/dev/null; sleep 2
b snapshot > $W/s.txt; ok=1
for k in "日期和时间\".*: $LA" 'checkbox "定时发布" \[checked=true' 'checkbox "公开" \[checked=true' '内容由AI生成"' '作品未见异常' '封面检测通过' "作品标题.*: $T\$" $(for t in ${TAGS:-AI 科普 vide知识大赏}; do printf '#%s ' $t; done); do grep -qE -- "$k" $W/s.txt || { echo "MISSING $k"; ok=0; }; done
grep -E '日期和时间|已上传|检测中' $W/s.txt | cut -c1-120
[ $ok = 1 ] || { echo "STOP not submitted"; exit 1; }
[ "$4" = check ] && { echo "CHECK ONLY"; exit 0; }
R=$(grep 'button "发布"' $W/s.txt | grep -o 'ref=e[0-9]*' | cut -d= -f2); b click --element @$R >/dev/null; sleep 7
b get --what url | grep url; b snapshot | cut -c1-170 | grep -A6 "button \"$T " | head -9
