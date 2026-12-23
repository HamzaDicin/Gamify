#!/usr/bin/env bash
# Joue tout le chapitre dans l'application, la ferme au milieu, puis vérifie qu'elle reprend au bon endroit.
set -uo pipefail
MODE=$1; PKG=dj.hamza.chantier71; mkdir -p screens
fail() { adb exec-out screencap -p > screens/echec.png; adb logcat -d | grep -E '71jours|AndroidRuntime|FATAL' | tail -9 | while IFS= read -r l; do echo "::error::${l:0:400}"; done; echo "::error::$1"; exit 1; }
start() { adb logcat -c; adb shell am start -W -n $PKG/.MainActivity || fail launch; for _ in $(seq 1 60); do adb logcat -d -s 71jours | grep -q '71-jours pret' && return 0; sleep 2; done; fail "game never became ready"; }
link() { local pid; pid=$(adb shell pidof $PKG | tr -d '\r'); adb forward --remove-all; adb forward tcp:9222 localabstract:webview_devtools_remote_"$pid" || fail devtools; sleep 1; }
play() { node game/tools/play.mjs --cdp http://127.0.0.1:9222 --mode "$MODE" --photos "screens/$1" --blocage 150 --limite 1500 "${@:2}" 2>&1 | tee -a screens/journal.txt; [ "${PIPESTATUS[0]}" = 0 ] || fail "$(tail -1 screens/journal.txt | cut -c1-500)"; }
# Diagnostic court de l'affichage (message de commit contenant [diag])
if [ -n "${DIAG:-}" ]; then
  cap() { adb exec-out screencap -p > "screens/$1.png"; echo "DIAG $1 contraste $(convert "screens/$1.png" -gravity North -crop 90%x20%+0+300 +repage -colorspace Gray -format '%[fx:standard_deviation]' info:)"; }
  adb shell settings put secure immersive_mode_confirmations confirmed
  adb install -r out/test.apk || exit 1; start; for t in 0 4 10 20 40; do sleep "$t"; cap "apres-$t"; done; link
  node game/tools/diag.mjs; cap fin; node game/tools/play.mjs --cdp http://127.0.0.1:9222 --mode soin --a brief --blocage 100; cap brief
  adb logcat -d | grep -iE "71jours|chromium|gralloc|EGL|GLES" | tail -60 | cut -c1-260
  for n in apres-0 apres-40 fin brief; do echo "IMG $n $(convert "screens/$n.png" -resize 200x -quality 60 jpg:- | base64 -w0)"; done; exit 0
fi
adb shell settings put global airplane_mode_on 1; adb shell svc wifi disable; adb shell svc data disable
adb install -r out/test.apk || fail install; start; adb exec-out screencap -p > screens/accueil.png
link; play 1 --a faconner
adb shell am force-stop $PKG; sleep 2; start; link; play 2 --suite faconner
adb logcat -d | grep -E "FATAL EXCEPTION|renderer gone" && fail crash
# la version publiée : elle s'installe, démarre, survit à une pause et se quitte avec Retour
adb uninstall $PKG; adb install -r out/71-JOURS.apk || fail "install release"; start; sleep 4; adb exec-out screencap -p > screens/publiee.png
adb shell input keyevent KEYCODE_HOME; sleep 3; adb shell am start -n $PKG/.MainActivity; sleep 3; adb shell pidof $PKG >/dev/null || fail "release app died"
adb logcat -d -s 71jours | grep ERREUR && fail "script error"; adb logcat -d | grep -E "FATAL EXCEPTION" && fail "crash release"
echo "::notice::$MODE: chapter finished, closed and resumed, release app starts"
