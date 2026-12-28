#!/usr/bin/env bash
# final.sh <new out folder> [with-selftest]   all final checks on the code of the repository, in one go
S=/tmp/claude-1000/s/201658195381/scratchpad; R=/home/bartosz/Concrete-To-Framer-Migration-Tool; C=$R/review-runs/handover-2026-12-26/checks; O=$1; mkdir -p "$O"; cd $R || exit 1
sha() { cat scripts/review/*.mjs scripts/review/lib/*.mjs | sha256sum | cut -c1-12; }
A0=$(sha); T0=$(date +%s); echo "code $A0"
KEEP=1 $S/tools/heavy.sh -m 4 node $S/tools/six.mjs "$O/six" > "$O/six.log" 2>&1 & P1=$!
mkdir -p "$O/verify"; $S/tools/heavy.sh -m 3 node $C/verify-collect.mjs "$O/verify" > "$O/verify.log" 2>&1 &
wait $P1; echo "six reviews after $(( $(date +%s) - T0 )) s: $(grep -c 'Valid review' $O/six.log) of 6 valid"
node scripts/review/compare.mjs --self-test > "$O/compare.log" 2>&1 &
node $C/move.mjs towmotive -30 > "$O/move-tow.log" 2>&1 &
node $C/move.mjs zeppelin-cat 12 > "$O/move-zep.log" 2>&1 &
node $C/swap.mjs towmotive > "$O/swap-tow.log" 2>&1 &
node $C/onecard.mjs "$O/six/A/build.json" > "$O/onecard.log" 2>&1 &
node $C/luck.mjs "$O/six" --count > "$O/luck.log" 2>&1 &
wait
for f in compare move-tow move-zep swap-tow onecard verify; do echo "== $f"; tail -$([ $f = verify ] && echo 20 || echo 4) "$O/$f.log" | cut -c1-300; done; grep '#####' "$O/luck.log"
echo "== same checks in every build"; node $S/tools/sameids.mjs "$O/six"
echo "== compare as the skill says: the same builds as old and new must give NO PROOF, exit 3"; node scripts/review/compare.mjs --old "$O/six/tow-1,$O/six/tow-2" --new "$O/six/tow-1,$O/six/tow-2" --target font-weight --in 04 --out "$O/cmp-same.md" > "$O/cmp-same.log" 2>&1; echo "exit $?: $(grep -m1 -E 'KEEP|REVERT|NO PROOF|NOT COMP' $O/cmp-same.log | cut -c1-200)"
[ "$2" = with-selftest ] && { $S/tools/heavy.sh -m 4 -all node scripts/review/selftest.mjs > "$O/selftest.log" 2>&1; echo "self-test exit $?"; grep -E "FAIL|limit|OK|seconds" "$O/selftest.log" | tail -25 | cut -c1-260; }
echo "code now $(sha), $(( $(date +%s) - T0 )) s"
