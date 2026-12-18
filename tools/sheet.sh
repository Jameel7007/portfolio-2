#!/bin/zsh
# Contact sheet: tools/sheet.sh out.jpg cols cellW cellH file...
out=$1; cols=$2; cw=$3; ch=$4; shift 4
args=(); filt=""; ins=""; layout=""; i=0
for f in "$@"; do
  args+=(-i "$f")
  filt+="[$i:v]scale=${cw}:${ch}:force_original_aspect_ratio=decrease,pad=${cw}:${ch}:(ow-iw)/2:(oh-ih)/2:white[v$i];"
  ins+="[v$i]"
  x=$(( (i % cols) * cw )); y=$(( (i / cols) * ch ))
  layout+="${x}_${y}|"
  i=$((i+1))
done
ffmpeg -y -loglevel error "${args[@]}" -filter_complex "${filt}${ins}xstack=inputs=${i}:layout=${layout%|}:fill=white" -frames:v 1 "$out"
