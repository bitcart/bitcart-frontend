set minimum-version := "1.59.0"
set dotenv-load

## GENERAL

[private]
default:
    @just --list --unsorted --justfile {{ justfile() }} | .just/format-help.sh

[doc("
Execute a command from the command menu.
")]
[group("General")]
run:
    @just --choose

[doc("
Install and setup essential tools and dependencies.
")]
[group("General")]
get-started:
    pnpm runtime set node "$(cat .nvmrc)" -g
    pnpm i
    prek install
    pnpx @sentry/dotagents install
    just format .mcp.json

[doc("
Update all tools.
")]
[group("General")]
update-tools:
    uv tool update rust-just && uv tool upgrade prek

[doc("
List all workspace members.
")]
[group("General")]
list-members:
    pnpm list --recursive --depth -1 --filter "./apps/*" --filter "./packages/*" --parseable | awk -F'/' '{print $NF}'

[doc("
Manually trigger dependency graph visualization update for every workspace member.
")]
[group("General")]
update-graphviz:
    pnpm workspace-members generate:graphviz

[doc("
Generate Mermaid diagrams of open issues grouped by priority.
")]
[group("General")]
issues-diagram:
    uv run https://raw.githubusercontent.com/bitcart/bitcart-actions/refs/heads/master/scripts/issues-diagram.py

[doc("
Clean up all workspace artifacts, such as cache, node modules, and transient code generation outputs.
")]
[group("General")]
drop-artifacts:
    find . -type d,f \( -name .nx -o -name dist -o -name node_modules -o -name uno.generated.css \) -prune -exec rm -rf {} +

[doc("
Clean up all workspace artifacts, reinstall dependencies, and rebuild all workspace members.
")]
[env("BITCART_ENV", "development")]
[group("General")]
clean-rebuild: drop-artifacts
    pnpm i
    @just build

[doc("
Build all workspace members.
")]
[group("General")]
build *nx-args:
    @pnpm nx run-many --target=build $(just _nx-args {{ nx-args }})

[doc("
Build only library packages (excludes apps).
")]
[group("General")]
build-packages *nx-args:
    @pnpm nx run-many --target=build --projects='packages/*' $(just _nx-args {{ nx-args }})

## DEPENDENCY MANAGEMENT

[doc("
Add dependency to the workspace root: an external package through the `dependencies` catalog,
a workspace package as `workspace:*`.

Example: `just root-add @t3-oss/env-core`
")]
[group("Dependency management")]
root-add package-specifier:
    .just/add-nodejs-dependency.sh dependencies root -PEw '{{ package-specifier }}'

[doc("
Add dev dependency to the workspace root: an external package through the `devDependencies`
catalog, a workspace package as `workspace:*`.

Example: `just root-add-dev @effect/language-service`
")]
[group("Dependency management")]
root-add-dev package-specifier:
    .just/add-nodejs-dependency.sh devDependencies root -DEw '{{ package-specifier }}'

[doc("
Add dependency to a specific workspace member package: an external package through the
`dependencies` catalog, a workspace package as `workspace:*`.

Example: `just add ui-kit @phosphor-icons/react`
")]
[group("Dependency management")]
add ws-member-name package-specifier:
    .just/add-nodejs-dependency.sh dependencies '{{ ws-member-name }}' -PE '{{ package-specifier }}'

[doc("
Add dev dependency to a specific workspace member package: an external package through the
`devDependencies` catalog, a workspace package as `workspace:*`.

Example: `just add-dev ui-kit @unocss/cli`
")]
[group("Dependency management")]
add-dev ws-member-name package-specifier:
    .just/add-nodejs-dependency.sh devDependencies '{{ ws-member-name }}' -DE '{{ package-specifier }}'

[doc("
Install component primitives from shadcn/ui compliant registries into the UI Kit.

Example: `just add-ui-kit-components @coss/command accordion`
")]
[group("Dependency management")]
add-ui-kit-components +component-names:
    pnpm ui-kit add:components {{ component-names }}

## CLIENT SDK

[doc("
Regenerate the Client SDK from the pinned OpenAPI schema.
")]
[group("Client SDK")]
api-generate:
    @pnpm nx run @bitcart/client-sdk:generate:api

[doc("
Pin a fresh OpenAPI schema, then regenerate the Client SDK.
The source is a running backend's base URL, or a path to a schema exported by the backend's `just openapi` command.
Review the resulting diff: it is the API surface changing.

Example: `just api-sync http://localhost:8000`
Example: `just api-sync ../bitcart/openapi.json`
")]
[group("Client SDK")]
api-sync source="https://api.bitcart.ai":
    #!/usr/bin/env sh
    set -eu
    source='{{ source }}'
    destination=packages/client-sdk/openapi.json
    case "$source" in
        http://*|https://*)
            case "$source" in
                *.json) url="$source" ;;
                *) url="${source%/}/openapi.json" ;;
            esac
            curl -fsS "$url" -o "$destination"
            ;;
        *)
            cp "$source" "$destination"
            ;;
    esac
    just api-generate

[doc("
Verify the committed Client SDK still matches the pinned schema.
")]
[group("Client SDK")]
api-check: api-generate
    #!/usr/bin/env sh
    drift=$(git status --porcelain -- 'packages/client-sdk/src/*/generated/*')
    if [ -n "$drift" ]; then
        echo "The generated Client SDK does not match openapi.json." >&2
        echo "Run 'just api-generate' and commit the result." >&2
        echo "$drift" >&2
        exit 1
    fi

## UI KIT

[doc("
Regenerate the UI Kit's coin icon indexes from the installed web3icons package and the pinned Trust Wallet token metadata.
")]
[group("UI Kit")]
coin-icons-generate:
    @pnpm nx run @bitcart/ui-kit:generate:coin-icons

[doc("
Pin Trust Wallet's token metadata at a commit or branch of its assets registry, then regenerate the coin icon indexes.

Example: `just coin-icons-sync`
")]
[group("UI Kit")]
coin-icons-sync ref="master":
    @pnpm nx run @bitcart/ui-kit:sync:trust-wallet-tokens --ref='{{ ref }}' --output-style=static
    @just coin-icons-generate

[doc("
Verify the committed coin icon indexes still match the installed web3icons package and the pinned Trust Wallet token metadata.
")]
[group("UI Kit")]
coin-icons-check: coin-icons-generate
    #!/usr/bin/env sh
    drift=$(git status --porcelain -- 'packages/ui-kit/src/coin-icons/generated')
    if [ -n "$drift" ]; then
        echo "The coin icon indexes do not match web3icons and trust-wallet-tokens.gen.json." >&2
        echo "Run 'just coin-icons-generate' and commit the result." >&2
        echo "$drift" >&2
        exit 1
    fi

## CODE QUALITY

[doc("
Auto-format code with oxfmt.
")]
[group("Code quality")]
format *files:
    @pnpm oxfmt {{ files }}

[doc("
Run linters with autofix.
")]
[group("Code quality")]
lint *nx-args:
    @pnpm nx run-many --outputStyle=stream --target=lint $(just _nx-args {{ nx-args }})

#* `oxlint --fix` applies fixes in one pass and defers a fix overlapping another, such as one under
#* the `cn` import fix of `better-unocss/class-format`. The deferred fix fails the first round and
#* makes Nx skip the lint of dependent projects. The second round applies it. Formatting comes last
#* because lint fixes can leave layout oxfmt changes, such as two rules each adding a blank line in
#* the same place, and `lint-check` then reports errors left for manual fixes.
# TODO: Drop the second round once `oxlint --fix` reapplies fixes until none are left
# (https://github.com/oxc-project/oxc/issues/16118).
[doc("
Lint and format, fixing all issues.
")]
[group("Code quality")]
fix:
    -@just lint
    -@just lint
    @just format
    @just lint-check

[doc("
Verify formatting with oxfmt.
")]
[group("Code quality")]
format-check *files:
    @pnpm oxfmt --check {{ files }}

[doc("
Verify linting.
")]
[group("Code quality")]
lint-check *nx-args:
    @pnpm nx run-many --outputStyle=stream --target=lint:check $(just _nx-args {{ nx-args }})

[doc("
Run type checking.
")]
[group("Code quality")]
typecheck *nx-args:
    @pnpm nx run-many --outputStyle=stream --target=typecheck $(just _nx-args {{ nx-args }})

[doc("
Run dependency checks.
")]
[group("Code quality")]
depcheck *args:
    @pnpm knip --no-progress --treat-config-hints-as-errors {{ args }}

[doc("
Check the external links in app content with lychee (https://lychee.cli.rs), which must be installed.
CI runs it weekly.
")]
[group("Code quality")]
links-check *args:
    @lychee --config lychee.toml --root-dir "{{ justfile_directory() }}" {{ args }} 'apps/*/content/**/*.mdx'

[doc("
Validate that emitted dist code never references a devDependency.
Builds packages first via Nx.
")]
[group("Code quality")]
depcruise *nx-args:
    @pnpm nx run-many --outputStyle=stream --target=depcruise:deps $(just _nx-args {{ nx-args }})

[doc("
Print the CSS our UnoCSS preset generates for each class, warning where it differs from Tailwind v4.
`--app <name>` uses that app's `uno.config.ts`, for the colors and tokens only it defines.
Builds the preset first.

Example: `just unocss-check 'not-dark:bg-muted after:absolute [&:disabled]:opacity-50'`
Example: `just unocss-check --app checkout 'bg-success text-warning'`
")]
[group("Code quality")]
[positional-arguments]
unocss-check +args: (build "-p" "@bitcart/unocss-kit")
    @pnpm --reporter=silent -C packages/unocss-kit check:classes "$@"

[doc("
Run all checks without fixing.
")]
[group("Code quality")]
check: api-check coin-icons-check format-check lint-check typecheck depcheck depcruise

[doc("
Run tests.
")]
[group("Code quality")]
test *args: unit (e2e args)

[doc("
Run CI checks.
")]
[group("Code quality")]
ci *args: check (test args)

[doc("
Manually trigger pre-commit hooks.
")]
[group("Code quality")]
pre-commit:
    prek run --all-files

## SERVICES

[doc("
Start all development server instances in parallel.

Examples:

- `just dev` to start all apps
- `just dev -p ui-docs` to start the UI Docs app
")]
[env("BITCART_ENV", "development")]
[group("Services")]
[no-exit-message]
dev *nx-args:
    pnpm i
    @pnpm nx run-many --target=dev $(just _nx-args {{ nx-args }})

[doc("
Serve production preview for every application in parallel.

Examples:

- `just preview` to start all apps
- `just preview -p ui-docs` to start the UI Docs app
")]
[group("Services")]
[no-exit-message]
preview *nx-args:
    @pnpm nx run-many --target=preview $(just _nx-args {{ nx-args }})

## INTERNATIONALIZATION AND LOCALIZATION

[doc("
Extract i18n catalogs for specific workspace members or groups of workspace members.
If no scope is specified, all workspace applications and packages are targeted.
Translation is not performed.
")]
[env("BITCART_ENV", "production")]
[group("Internationalization and localization")]
locales-extract +scopes="apps packages":
    for scope in {{ scopes }}; do pnpm "$scope" i18n:extract-locales || exit 1; done
    echo "🌐 Locales extracted without pseudo locale ✅"

[doc("
Extract i18n catalogs for specific workspace members or groups of workspace members with pseudo locale included.
If no scope is specified, all workspace applications and packages are targeted.
Translation is not performed.
")]
[env("BITCART_ENV", "development")]
[group("Internationalization and localization")]
locales-extract-dev +scopes="apps packages":
    for scope in {{ scopes }}; do pnpm "$scope" i18n:extract-locales || exit 1; done
    echo "🌐 Locales extracted with pseudo locale included ✅"

[doc("
Pull the translations of every workspace application and package that has a Transifex config.
Requires the Transifex CLI (`tx`) and a Transifex token.
")]
[group("Internationalization and localization")]
locales-pull:
    for member in apps/*/ packages/*/; do if [ -d "$member.tx" ]; then (cd "$member" && tx pull -af) || exit 1; fi; done

[doc("
Push the source catalogs of every workspace application and package that has a Transifex config.
Run `just locales-extract` first. Requires the Transifex CLI (`tx`) and a Transifex token.
")]
[group("Internationalization and localization")]
locales-push:
    for member in apps/*/ packages/*/; do if [ -d "$member.tx" ]; then (cd "$member" && tx push -s) || exit 1; fi; done

## TESTING

[doc("
Run unit tests for all packages.
")]
[env("BITCART_ENV", "testing")]
[group("Testing")]
unit: build-packages
    pnpm vitest run

[doc("
Run unit testing suite in watch mode for all packages.
")]
[env("BITCART_ENV", "testing")]
[group("Testing")]
unit-dev: build-packages
    pnpm vitest

[doc("
Install Chromium for Playwright along with system dependencies.
")]
[group("Testing")]
e2e-setup *args:
    pnpm exec playwright install {{ args }} chromium --with-deps

[doc("
Run Playwright E2E tests for all apps.
")]
[env("BITCART_ENV", "testing")]
[group("Testing")]
e2e *nx-args:
    @pnpm nx run-many {{ _ci_parallel }} --target=e2e --exclude='templates/*' $(just _nx-args {{ nx-args }})

[doc("
Run E2E tests for a specific app.

Example: `just e2e-app landing`
")]
[env("BITCART_ENV", "testing")]
[group("Testing")]
e2e-app app *args:
    @pnpm nx run @bitcart/{{ app }}:build
    pnpm {{ app }} e2e {{ args }}

[doc("
Open Playwright interactive UI for a specific app.

Example: `just e2e-ui landing`
")]
[group("Testing")]
e2e-ui app:
    @pnpm nx run @bitcart/{{ app }}:build
    pnpm {{ app }} e2e:ui

[doc("
Open the Playwright HTML test report for a specific app.

Example: `just e2e-report landing`
")]
[group("Testing")]
e2e-report app:
    pnpm {{ app }} e2e:report

## INTERNAL RECIPES

[private]
_nx-args *args:
    #!/usr/bin/env sh
    if [ -n "${NX_ARGS:-}" ]; then
        echo "$NX_ARGS"
    elif [ -n "{{ args }}" ]; then
        echo "{{ args }}"
    fi

[private]
unsafe-commit-noverify *message:
    git commit --no-verify -m "{{ message }}"

[private]
_ci_parallel := if env("CI", "") != "" { "--parallel=" + env("CI_PARALLEL", "1") } else { "" }
