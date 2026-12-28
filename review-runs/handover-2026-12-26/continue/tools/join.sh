#!/usr/bin/env bash
# join.sh   makes join/root new: repository + measuring of agent M (proto2) + checks and words of agent C (w2) + merged review.mjs + final frozen copies
S=/tmp/claude-1000/s/201658195381/scratchpad; R=/home/bartosz/Concrete-To-Framer-Migration-Tool; J=$S/join/root
rm -rf $J.old; mv $J $J.old 2>/dev/null; mkdir -p $J/scripts $J/Database; cp -r $R/scripts/review $J/scripts/; cp $R/scripts/browser-args.mjs $J/scripts/; cp $R/package.json $J/; ln -s $R/node_modules $J/node_modules; cp -r $S/refreeze $J/Database/review
cp $S/proto2/scripts/review/lib/{collect,pixels,graphics}.mjs $J/scripts/review/lib/; cp $S/w2/scripts/review/lib/{checks,match,measures,report}.mjs $J/scripts/review/lib/; cp $S/w2/scripts/review/CONTRACT.md $J/scripts/review/; cp $S/join/review.mjs $J/scripts/review/review.mjs
for f in $(cd $J/scripts/review && find . -type f); do cmp -s $J/scripts/review/$f $R/scripts/review/$f || echo "differs from the repository: $f"; done
for f in collect pixels graphics; do cmp $S/w2/scripts/review/lib/$f.mjs $J/scripts/review/lib/$f.mjs || echo "agent C worked with another $f.mjs"; done
cmp $S/w2/scripts/review/review.mjs $J/scripts/review/review.mjs || echo "agent C has another review.mjs"
