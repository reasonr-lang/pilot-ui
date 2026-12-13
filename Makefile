# The framework tools (reasonr: the primitive interfaces from the model;
# make tools) and the model the primitives are built against: pilot-model
# at the tag MODEL, checked out by make deps into .deps/pilot-model with its
# modules in the module cache. PILOT_MODEL=<a checkout of pilot-model> takes
# another one. The web packages (@tycheg/reasonr-*) come from npm.
# reasonr from reasonr-compiler at COMPILER, reasonrd from reasonr-dist at REASONR.
COMPILER ?= v0.7.5
REASONR ?= v0.7.5
MODEL ?= v0.7.5
PILOT_MODEL ?= .deps/pilot-model
export PILOT_MODEL := $(abspath $(PILOT_MODEL))

.PHONY: all check deps tools

all: check

# The interfaces from the model match the committed ones, typecheck of the
# implementations, their tests, the build into web/dist.
check:
	cd web && npm ci --no-audit --no-fund && npm run types && git add -N types && git diff --exit-code -- types && npm run typecheck && npm test && npm run build

deps:
	if [ "$(PILOT_MODEL)" = "$(CURDIR)/.deps/pilot-model" ]; then \
	  rm -rf .deps/pilot-model && git clone -q --depth 1 --branch $(MODEL) https://github.com/tycheg/pilot-model .deps/pilot-model; \
	fi
	cd "$(PILOT_MODEL)" && reasonr mod download

tools:
	go install github.com/tycheg/reasonr-compiler/cmd/reasonr@$(COMPILER)
	go install github.com/tycheg/reasonr-dist/cmd/reasonrd@$(REASONR)
