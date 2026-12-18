#!/usr/bin/env bash
# Round-4 UI screenshots (calm layout): every screen at 390×844 and 1440×900, the core screens at
# 320×568 and 844×390 too.   bash tools/ui-shots.sh [filter]   (filter = substring of the shot name)
cd "$(dirname "$0")/.." || exit 1
CLOCK="2026-12-17T15:00:00-05:00"
L="const t=await import('/tools/ui-lib.js');await t.boot();"
shot() { # name w h eval [extra args]
  local name=$1 w=$2 h=$3 ev=$4; shift 4
  [[ -n "$FILTER" && "$name" != *"$FILTER"* ]] && return
  out=$(node tools/shot.mjs --page index.html --out "shots/ui4-$name.png" --w "$w" --h "$h" --wait 1500 --clock "$CLOCK" --eval "$L$ev" "$@" 2>&1)
  errs=$(echo "$out" | grep -E "pageerror|eval failed|console.error" | grep -v "ERR_FAILED")
  echo "ui4-$name.png ${errs:+  !! $errs}"
}
FILTER=$1
REVIEW="await t.playDaily([5,1,3,2,0,4,1]);const d=document.querySelector('.res-review details.rv');d.open=true;await t.sleep(200);window.scrollTo(0,d.getBoundingClientRect().top+scrollY-12)"
for s in "390 844 390" "1440 900 1440" "320 568 320" "844 390 land"; do set -- $s; W=$1; H=$2; N=$3
  shot "home-$N" $W $H "await t.home()"
  shot "question-$N" $W $H "await t.startDaily()"
  shot "wrong-$N" $W $H "await t.startDaily();await t.type('laurier');await t.sleep(250)"
  shot "reveal-$N" $W $H "await t.reveal(3)"
  shot "timeout-$N" $W $H "await t.reveal(0)"
  shot "results-$N" $W $H "await t.playDaily([5,1,3,2,0,4,1]);window.scrollTo(0,0)" --full
  [[ $N == land || $N == 320 ]] && continue
  shot "review-$N" $W $H "$REVIEW"
  shot "how-$N" $W $H "location.hash='how';await t.sleep(300)"
  shot "rides-$N" $W $H "await t.playDaily([5,5,5,5,5,4,4]);location.hash='rides';await t.sleep(300)"
  shot "practice-results-$N" $W $H "await t.playPractice([3,1,5,0,2,4,1],'lore');const r=document.querySelector('.res-review');window.scrollTo(0,r.getBoundingClientRect().top+scrollY-60)"
  shot "lore-$N" $W $H "await t.seedLore(2);location.hash='lore';await t.sleep(300)"
done
shot "close-390" 390 844 "await t.startDaily();const e=window.__wl.engine;const g=e.guess;e.guess=()=>{e.guess=g;return {ok:false,reason:'close'}};await t.type('stebil');await t.sleep(250)"
shot "reveal-t5-390" 390 844 "await t.startDaily();await t.type('Tony Leggett');await t.sleep(1500)"
shot "lowtime-390" 390 844 "await t.startDaily();const r=Date.now.bind(Date);Date.now=()=>r()+21500;await t.sleep(400)"
shot "home-done-390" 390 844 "await t.playDaily([5,1,3,2,0,4,1]);await t.home()"
shot "copied-390" 390 844 "await t.playDaily([5,1,3,2,0,4,1]);navigator.clipboard.writeText=async()=>{};const b=document.querySelector('.btn-copy');b.click();await t.sleep(200);window.scrollTo(0,b.getBoundingClientRect().top+scrollY-300)"
