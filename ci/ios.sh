#!/bin/sh
# The pilot's tests through the Driver app on an iOS simulator, before a
# release and on this Mac (the phones' tests do not
# run on GitHub): Xcode's simulator (DEVELOPER_DIR), the pilot's reasonrd,
# Appium with XCUITest (reasonrd mobile install --platform ios), the app
# built for the simulator, then reasonrd test --driver mobile --platform
# ios. A release runs it in its acceptance stage when what the phone runs
# changed; make tools deps come first.
set -eu
: "${DEVELOPER_DIR:=/Applications/Xcode.app/Contents/Developer}"
export DEVELOPER_DIR
GOBIN=$(go env GOBIN); GOBIN=${GOBIN:-$(go env GOPATH)/bin}
PATH="$GOBIN:$PATH"
model=${PILOT_MODEL:-$PWD/.deps/pilot-model}
shots=${SHOTS:-$(mktemp -d)}
make -C "$model" tools
reasonrd mobile install --platform ios
(cd mobile && npm ci --no-audit --no-fund && npm run build -- --platform ios)
cd "$model"
reasonrd test --driver mobile --platform ios --app "$OLDPWD/mobile/build/app.app" --scheme fareline-driver --artifacts "$shots" src
