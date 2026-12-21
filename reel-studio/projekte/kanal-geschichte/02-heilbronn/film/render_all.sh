#!/bin/bash
# 3 parallele Worker, Teile zu 60 Bildern, fertige Teile werden übersprungen (fortsetzbar nach Neustart)
cd "$(dirname "$0")"
N=$(node -e "const w=require('./src/words.json');console.log(Math.round((w[w.length-1].e+1.4)*30))")
mkdir -p out/parts
worker() { for ((a=$1*60; a<N; a+=180)); do b=$((a+59)); [ $b -ge $N ] && b=$((N-1))
  f=out/parts/p_$(printf %05d $a).mp4; [ -s $f ] && continue
  node tools/part.mjs $a $b $f.tmp.mp4 >/dev/null 2>&1 && mv $f.tmp.mp4 $f && echo "fertig $a"; done; }
worker 0 & worker 1 & worker 2 & wait
n=$(ls out/parts/p_*.mp4 | wc -l); echo "Teile: $n von $(( (N+59)/60 ))"
[ $n -eq $(( (N+59)/60 )) ] || exit 1
ls out/parts/p_*.mp4 | sed "s#^#file '$(pwd)/#; s#\$#'#" > out/parts/list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i out/parts/list.txt -c copy out/film_stumm.mp4 && echo FERTIG
