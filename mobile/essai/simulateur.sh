#!/bin/bash
# Installe l'application dans un iPhone simulé, suit les étapes de essai.js, et met les photos d'écran dans le journal (base64).
set -e
dire() { echo "$(date +%T) $*"; }
limite() { local t=$1; shift; perl -e 'alarm shift; exec @ARGV' "$t" "$@"; }   # une commande du simulateur ne bloque jamais tout l'essai
APP=mobile/ios/App/build/Build/Products/Debug-iphonesimulator/App.app; ID=fr.libraid.app; N=11
T=$(limite 90 xcrun simctl list devices available | grep -E "iPhone (18|17) ?(Pro)? \(" | head -1); echo "Simulateur : $T"
U=$(echo "$T" | grep -oE '[0-9A-F]{8}-[0-9A-F-]{27}'); dire démarrage; limite 60 xcrun simctl boot "$U" || true; limite 300 xcrun simctl bootstatus "$U" || dire "démarrage incomplet"; dire démarré
limite 60 xcrun simctl privacy "$U" grant camera $ID || true
limite 180 xcrun simctl install "$U" "$APP"; dire installée; limite 120 xcrun simctl launch "$U" $ID -essai; dire ouverte; D=$(limite 60 xcrun simctl get_app_container "$U" $ID data)/Documents
mal=0
image() { limite 20 sips -Z 1300 -s format jpeg -s formatOptions 70 "$1" --out /tmp/e.jpg > /dev/null 2>&1 && echo "IMAGE-$2 $(base64 -i /tmp/e.jpg | tr -d '\n')"; }
for n in $(seq $N); do
  for s in $(seq 90); do [ -f "$D/etape-$n.json" ] && break; sleep 1; done
  if [ ! -f "$D/etape-$n.json" ]; then echo "✘ étape $n jamais atteinte"; mal=1; limite 60 xcrun simctl spawn "$U" log show --last 3m --predicate 'process == "App"' --style compact 2>/dev/null | grep -iE "error|js|capacitor" | tail -30 || true; break; fi
  cat "$D/etape-$n.json"; echo; grep -q '"ok":true' "$D/etape-$n.json" || mal=1
  for s in $(seq 20); do [ -f "$D/photo-$n.jpg" ] && break; sleep 1; done
  image "$D/photo-$n.jpg" $n || { echo "✘ pas de photo de l'étape $n"; mal=1; }
done
exit $mal
