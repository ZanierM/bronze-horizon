#!/bin/sh
# Runs every playtest against a local server. Usage: tests/run-all.sh
cd "$(dirname "$0")/.." || exit 1
if ! curl -s -o /dev/null http://localhost:8123/; then
  python3 -m http.server 8123 >/dev/null 2>&1 & SERVER=$!
  trap 'kill $SERVER' EXIT
  sleep 1
fi
export NODE_PATH="$(npm root -g)" CHECK=1 # CHECK makes the balance simulator fail when a fight is off target
FAIL=0
for t in "chapter1-route.js A" chapters2-3-route.js chapter3-end.js old-saves.js defeat-retry.js battles-unaided.js battle-layout.js panel-height.js saltmere-route.js "saltmere-route.js ip13L" saltmere-layout.js prologue-layout.js saltmere-unaided.js rotation.js world-map.js field-menu.js progression.js guidance.js battle-readability.js battle-intent.js quick-attacks.js local-guidance.js counters.js levelup-shortcut.js panel-anchor.js recruits.js keepsakes.js drowned-fights.js "drowned-route.js desk grain silence" "drowned-route.js ip13L family answer" concord-route.js concord-layout.js new-adventure.js foldable-layout.js save-protection.js equipment.js skills-gear.js break-bar.js frostbell-route.js offline.js offline-list.js sentinel-trial.js supper.js frostbell-layout.js roads.js hearth.js travel-backup.js glasswind.js glasswind-routes.js travel-life.js sim.js; do
  echo "== $t"
  OUT=$(node tests/$t 2>&1); RC=$?; echo "$OUT" | tail -4
  [ $RC -ne 0 ] && { echo "!! exit $RC"; FAIL=1; }
  echo "$OUT" | grep -q "pageerror\|Error:" && FAIL=1
done
exit $FAIL
