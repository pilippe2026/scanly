#!/bin/bash
# Installe l'application dans un iPhone simulé, suit les étapes de essai.js, et met les photos d'écran dans le journal (base64).
set -e
dire() { echo "$(date +%T) $*"; }
limite() { local t=$1; shift; perl -e 'alarm shift; exec @ARGV' "$t" "$@"; }   # une commande du simulateur ne bloque jamais tout l'essai
charge() { echo "--- occupation du Mac : $(uptime | sed 's/.*load/load/')"; ps -Aro %cpu,%mem,etime,comm 2>/dev/null | sed 's|/.*/||' | head -12 || true; }
# juste après son démarrage, l'iPhone simulé prépare son système et sature le Mac : sans cette pause (6 min au plus), le service de notifications ne répond pas
calme() { local f=$((SECONDS + 360)); while [ $SECONDS -lt $f ]; do [ "$(sysctl -n vm.loadavg | awk '{print int($2)}')" -lt 20 ] && break; sleep 10; done; }
# Un simulateur bloqué occupe tout le Mac : il est toujours arrêté à la fin, sinon le journal lui-même n'est pas envoyé.
arreter() { kill $GARDE 2>/dev/null; pkill -9 -f launchd_sim; pkill -9 -x Simulator; true; }
garde() { sleep 1440 > /dev/null 2>&1; echo "✘ plus de 24 minutes : arrêt"; charge; pkill -9 -f launchd_sim; kill -9 $$; }
garde & GARDE=$!; trap arreter EXIT
APP=mobile/ios/App/build/Build/Products/Debug-iphonesimulator/App.app; ID=fr.libraid.app; N=12
T=$(limite 90 xcrun simctl list devices available | grep -E "iPhone (18|17) ?(Pro)? \(" | head -1); echo "Simulateur : $T"
U=$(echo "$T" | grep -oE '[0-9A-F]{8}-[0-9A-F-]{27}'); dire démarrage; limite 60 xcrun simctl boot "$U" || true; limite 300 xcrun simctl bootstatus "$U" || dire "démarrage incomplet"; dire démarré; charge; calme; dire calmé; charge
limite 60 xcrun simctl privacy "$U" grant camera $ID || true
limite 180 xcrun simctl install "$U" "$APP"; dire installée; limite 120 xcrun simctl launch "$U" $ID -essai; dire ouverte; charge; D=$(limite 60 xcrun simctl get_app_container "$U" $ID data)/Documents
mal=0
panne() {   # ce que l'application a écrit en dernier, et son rapport d'arrêt s'il y en a un
  P=$(pgrep -f "App.app/App" | head -1)
  if [ -n "$P" ]; then limite 90 sample "$P" 2 -file /tmp/pile.txt > /dev/null 2>&1 || true; echo "--- où en est l'application"; head -70 /tmp/pile.txt | cut -c1-170; else echo "l'application s'est arrêtée"; fi; charge
  for s in $(seq 30); do ls ~/Library/Logs/DiagnosticReports/App-*.ips > /dev/null 2>&1 && break; sleep 1; done
  for f in ~/Library/Logs/DiagnosticReports/App-*.ips; do [ -f "$f" ] && python3 -c "
import json,sys
t=open(sys.argv[1]).read().split(chr(10),1)[1]; d=json.loads(t); print('--- arrêt', d.get('exception'), d.get('termination'), d.get('asi'))
h=d['threads'][d.get('faultingThread',0)]; im=d['usedImages']
for x in h['frames'][:25]: print(im[x['imageIndex']].get('name'), x.get('symbol'), x.get('sourceFile',''), x.get('sourceLine',''))
" "$f"; done; true
}
image() { limite 20 sips -Z 1300 -s format jpeg -s formatOptions 70 "$1" --out /tmp/e.jpg > /dev/null 2>&1 && echo "IMAGE-$2 $(base64 -i /tmp/e.jpg | tr -d '\n')"; }
for n in $(seq $N); do
  F=$((SECONDS + 200)); while [ $SECONDS -lt $F ]; do [ -f "$D/etape-$n.json" ] && break; sleep 1; done
  if [ ! -f "$D/etape-$n.json" ]; then echo "✘ étape $n jamais atteinte"; mal=1; panne; break; fi
  cat "$D/etape-$n.json"; echo; grep -q '"ok":true' "$D/etape-$n.json" || mal=1
  for s in $(seq 20); do [ -f "$D/photo-$n.jpg" ] && break; sleep 1; done
  image "$D/photo-$n.jpg" $n || { echo "✘ pas de photo de l'étape $n"; mal=1; }
done
exit $mal
