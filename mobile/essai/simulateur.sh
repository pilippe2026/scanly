#!/bin/bash
# Installe l'application dans un iPhone simulé, suit les étapes de essai.js, et met les photos d'écran dans le journal (base64).
set -e
APP=mobile/ios/App/build/Build/Products/Debug-iphonesimulator/App.app; ID=fr.libraid.app; N=10
T=$(xcrun simctl list devices available | grep -E "iPhone (18|17) ?(Pro)? \(" | head -1); echo "Simulateur : $T"
U=$(echo "$T" | grep -oE '[0-9A-F]{8}-[0-9A-F-]{27}'); xcrun simctl boot "$U" || true; xcrun simctl bootstatus "$U" -b > /dev/null
xcrun simctl privacy "$U" grant camera $ID || true
xcrun simctl install "$U" "$APP"; xcrun simctl launch "$U" $ID; D=$(xcrun simctl get_app_container "$U" $ID data)/Documents
mal=0
for n in $(seq $N); do
  for s in $(seq 90); do [ -f "$D/etape-$n.json" ] && break; sleep 1; done
  if [ ! -f "$D/etape-$n.json" ]; then echo "✘ étape $n jamais atteinte"; mal=1; xcrun simctl io "$U" screenshot /tmp/e.png > /dev/null 2>&1; sips -Z 1000 -s format jpeg -s formatOptions 60 /tmp/e.png --out /tmp/e.jpg > /dev/null; echo "IMAGE-bloque $(base64 -i /tmp/e.jpg | tr -d '\n')"; xcrun simctl spawn "$U" log show --last 3m --predicate 'process == "App"' --style compact 2>/dev/null | grep -iE "error|js|capacitor" | tail -30; break; fi
  sleep 1.5; cat "$D/etape-$n.json"; echo; grep -q '"ok":true' "$D/etape-$n.json" || mal=1
  xcrun simctl io "$U" screenshot /tmp/e.png > /dev/null 2>&1; sips -Z 1000 -s format jpeg -s formatOptions 60 /tmp/e.png --out /tmp/e.jpg > /dev/null; echo "IMAGE-$n $(base64 -i /tmp/e.jpg | tr -d '\n')"
done
exit $mal
