#!/bin/sh
# The pilot's tests through the Driver app on an Android emulator, before a
# release and on this Mac (the phones' tests do not
# run on GitHub): the AVD ANDROID_AVD headless, the pilot's reasonrd
# (pilot-model's reasonrd.yaml: its native modules, the mobile driver),
# Appium (reasonrd mobile install), the app built for the emulator, then
# reasonrd test --driver mobile. A release runs it in its acceptance stage
# when what the phone runs changed; make tools deps come first.
set -eu
: "${ANDROID_HOME:=/opt/homebrew/share/android-commandlinetools}"
: "${JAVA_HOME:=$(/usr/libexec/java_home -v 21 2>/dev/null || echo /opt/homebrew/opt/openjdk@21)}"
: "${ANDROID_AVD:=reasonr-pixel}"
export ANDROID_HOME JAVA_HOME
GOBIN=$(go env GOBIN); GOBIN=${GOBIN:-$(go env GOPATH)/bin}
PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$JAVA_HOME/bin:$GOBIN:$PATH"
model=${PILOT_MODEL:-$PWD/.deps/pilot-model}
shots=${SHOTS:-$(mktemp -d)}
tmp=$(mktemp -d)
cleanup() {
	adb -e emu kill >/dev/null 2>&1 || true
	rm -rf "$tmp"
}
trap cleanup EXIT
emulator -avd "$ANDROID_AVD" -no-window -no-audio -no-snapshot-save -no-boot-anim >"$tmp/emulator.log" 2>&1 &
make -C "$model" tools
reasonrd mobile install
(cd mobile && npm ci --no-audit --no-fund && npm run build -- --platform android)
adb wait-for-device
until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; do sleep 2; done
cd "$model"
reasonrd test --driver mobile --app "$OLDPWD/mobile/build/app.apk" --scheme fareline-driver --artifacts "$shots" src
