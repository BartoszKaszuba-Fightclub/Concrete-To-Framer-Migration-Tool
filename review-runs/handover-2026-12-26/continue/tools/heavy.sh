#!/usr/bin/env bash
# heavy.sh [-m <GB, default 3>] [-all] <command ...>
# Runs a command that uses browsers or much memory. At most two such commands run at the same time, each in its own
# memory box: when a command needs more, only that command is stopped, not the app. -all takes both places.
S=/tmp/claude-1000/s/201658195381/scratchpad; GB=3; ALL=0
while true; do case "$1" in -m) GB="$2"; shift 2;; -all) ALL=1; shift;; *) break;; esac; done
exec 8>"$S/locks/a" 9>"$S/locks/b"
if [ $ALL = 1 ]; then flock -w 100 8 && flock -w 100 9 || { echo "BUSY: other heavy commands are running, try again"; exit 75; }
else
  for i in $(seq 1 200); do flock -n 8 && { SLOT=a; break; }; flock -n 9 && { SLOT=b; break; }; sleep 0.5; done
  [ -n "$SLOT" ] || { echo "BUSY: other heavy commands are running, try again"; exit 75; }
fi
AVAIL=$(awk '/MemAvailable/{print int($2/1048576)}' /proc/meminfo)
[ "$AVAIL" -lt $((GB + 1)) ] && { echo "NOT STARTED: only $AVAIL GB of memory is free, this command may use $GB GB"; exit 76; }
systemd-run --user --scope --quiet --collect -p MemoryMax=${GB}G -p MemorySwapMax=256M -p OOMPolicy=continue -- bash -c '"$@"; c=$?; echo "memory peak: $(( $(cat /sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup)/memory.peak) / 1048576 )) MB, exit $c" >&2; exit $c' _ "$@"
CODE=$?
[ $CODE = 137 ] && echo "STOPPED: the command wanted more than $GB GB of memory"
exit $CODE
