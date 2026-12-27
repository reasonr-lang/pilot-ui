# The framework tools (reasonr: the primitive interfaces from the model;
# make tools) and the model the primitives are built against: pilot-model
# at the tag MODEL, checked out by make deps into .deps/pilot-model with its
# modules in the module cache. PILOT_MODEL=<a checkout of pilot-model> takes
# another one. The web packages (@reasonr/*) come from npm.
# reasonr from reasonr-compiler at COMPILER, reasonrd from reasonr-dist at REASONR.
COMPILER ?= v0.8.1
REASONR ?= v0.8.1
MODEL ?= v0.8.1
PILOT_MODEL ?= .deps/pilot-model
export PILOT_MODEL := $(abspath $(PILOT_MODEL))

.PHONY: all check deps tools mobile-build test-mobile

all: check

# The interfaces from the model match the committed ones, typecheck of the
# implementations, their tests, the build into web/dist; for the apps for
# phones in mobile/ the same, and the primitives they implement
# (reasonr-mobile.json, the engine's check).
check:
	cd web && npm ci --no-audit --no-fund && npm run types && git add -N types && git diff --exit-code -- types && npm run typecheck && npm test && npm run build
	cd mobile && npm ci --no-audit --no-fund && npm run types && git add -N types && git diff --exit-code -- types && npm run typecheck && npm test \
	  && npm run manifest && git diff --exit-code -- reasonr-mobile.json

deps:
	if [ "$(PILOT_MODEL)" = "$(CURDIR)/.deps/pilot-model" ]; then \
	  rm -rf .deps/pilot-model && git clone -q --depth 1 --branch $(MODEL) https://github.com/reasonr-lang/pilot-model .deps/pilot-model; \
	fi
	cd "$(PILOT_MODEL)" && reasonr mod download

tools:
	go install github.com/reasonr-lang/reasonr-compiler/cmd/reasonr@$(COMPILER)
	go install github.com/reasonr-lang/reasonr-dist/cmd/reasonrd@$(REASONR)

# The Driver app's build for the Android emulator (APP=Rider: the Rider's)
# and the pilot's tests through it (reasonrd mobile install once; the
# emulator running). Either build opens either app's screens in the tests.
APP ?= Driver
mobile-build:
	cd mobile && APP=$(APP) npm run build -- --platform android

test-mobile: mobile-build
	cd "$(PILOT_MODEL)" && reasonrd test --driver mobile --app $(CURDIR)/mobile/build/app.apk \
	  --scheme $(if $(filter Rider,$(APP)),fareline,fareline-driver) src

# The pilot's tests through the Driver app on an Android emulator and on an
# iOS simulator, on this Mac (ci/android.sh, ci/ios.sh): a release runs
# them in its acceptance stage when what the phone runs changed; GitHub
# runs them only by hand (mobile.yml).
.PHONY: android ios
android:
	ci/android.sh
ios:
	ci/ios.sh

# The stages of continuous delivery (reasonr-release): commit — the fast
# checks, no service, run before every commit by .githooks/pre-commit
# (git config core.hooksPath .githooks) and first in a release, every
# repository at once; acceptance — the slower checks, against the
# services (REASONR_TEST_*), after it.
.PHONY: commit acceptance
commit: check
acceptance:
