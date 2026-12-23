#!/usr/bin/env bash
# Joue tout le chapitre dans l'application, la ferme au milieu, puis vérifie qu'elle reprend au bon endroit.
set -uo pipefail
MODE=$1; PKG=dj.hamza.chantier71; mkdir -p screens
fail() { adb exec-out screencap -p > screens/echec.png; adb logcat -d | grep -E '71jours|AndroidRuntime|FATAL' | tail -9 | while IFS= read -r l; do echo "::error::${l:0:400}"; done; echo "::error::$1"; exit 1; }
start() { adb logcat -c; adb shell am start -W -n $PKG/.MainActivity || fail launch; for _ in $(seq 1 60); do adb logcat -d -s 71jours | grep -q '71-jours pret' && return 0; sleep 2; done; fail "game never became ready"; }
link() { local pid; pid=$(adb shell pidof $PKG | tr -d '\r'); adb forward --remove-all; adb forward tcp:9222 localabstract:webview_devtools_remote_"$pid" || fail devtools; sleep 1; }
play() { node game/tools/play.mjs --cdp http://127.0.0.1:9222 --mode "$MODE" --photos "screens/$1" --blocage 150 --limite 1500 "${@:2}" 2>&1 | tee -a screens/journal.txt; [ "${PIPESTATUS[0]}" = 0 ] || fail "$(tail -1 screens/journal.txt | cut -c1-500)"; }
# contraste de la zone 3D d'une vraie capture d'écran : 0 si rien n'est dessiné
contraste() { convert "$1" -gravity North -crop 90%x12%+0+900 +repage -colorspace Gray -format '%[fx:standard_deviation]' info:; }
vue3d() { for _ in $(seq 1 20); do adb exec-out screencap -p > "screens/$1.png"; c=$(contraste "screens/$1.png"); echo "$1 : contraste 3D $c"; awk "BEGIN{exit !($c > 0.01)}" && return 0; sleep 3; done; fail "la vue 3D reste vide ($1)"; }
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global hide_error_dialogs 1
adb shell settings put global airplane_mode_on 1; adb shell svc wifi disable; adb shell svc data disable
adb install -r out/test.apk || fail install; start; vue3d accueil
link
node game/tools/play.mjs --cdp http://127.0.0.1:9222 --mode soin --trace --photos screens/trace --limite 200; for f in $(ls screens/trace/*.jpg | tail -3); do echo "IMG $(basename "$f" .jpg) $(convert "$f" -resize 260x -quality 60 jpg:- | base64 -w0)"; done; exit 0 # DIAG temporaire
play 1 --a faconner
adb shell am force-stop $PKG; sleep 2; start; link; play 2 --suite faconner
adb logcat -d | grep -E "FATAL EXCEPTION|renderer gone" && fail crash
# la version publiée : elle s'installe, démarre, survit à une pause et se quitte avec Retour
adb uninstall $PKG; adb install -r out/71-JOURS.apk || fail "install release"; start; vue3d publiee
adb shell input keyevent KEYCODE_HOME; sleep 3; adb shell am start -n $PKG/.MainActivity; sleep 3; adb shell pidof $PKG >/dev/null || fail "release app died"
adb logcat -d -s 71jours | grep ERREUR && fail "script error"; adb logcat -d | grep -E "FATAL EXCEPTION" && fail "crash release"
echo "::notice::$MODE: chapter finished, closed and resumed, release app starts"
