# AGENTS.md

Notes for agents working in this repo. (This file is git-ignored.)

## Project

- **VRCX** (`vrcx@2026.09.16`) — friendship management tool for VRChat.
- Stack: **Vue 3 + Pinia + Vite + Electron**; mixed **JS/TS**; **Vue SFCs** (`.vue`); components based on reka-ui / shadcn-vue style (`components.json`); `@dnd-kit/vue`, `vue-router`, `vue-i18n`, `vee-validate`, `zod`, `@tanstack/vue-*`, `echarts`, `sigma`, `dayjs`, `vitest`.
- App source `src/`; Electron `src-electron/`; tooling `build-scripts/`; type shims `types/`, `src/types/`; output `build/`. Vite config: `src/vite.config.ts`. npm `dev` = `vite serve src`.
- Aliases `@/*` → `./src/*`, `*` → `./*`. `jsx` preserve, `jsxImportSource: vue`.
- Package manager **npm**. Node >= 24.15.0, npm >= 11.5.0. Shell: **PowerShell (pwsh) on Windows**.
- `strict` **false** in all tsconfigs; `allowJs` + `checkJs` **true**; `skipLibCheck`; `noEmit`; `composite`; `moduleResolution: bundler`; `module`/`target` ESNext. App `lib` esnext/dom/dom.iterable; `types` `vite/client`, `vitest/globals`.
- Git-ignored: `AGENTS.md`, `CLAUDE.md`, `AI_GUIDE.md`, `*.log`, `coverage/`, `node_modules/`, `build/`, `.vs/`. Repo has **extensive pre-existing working-tree changes** (staged + unstaged + untracked); don't assume clean checkout or HEAD; don't revert user work.
- **Committed HEAD vs current working tree** (pre-existing, not mine):
  - `package.json` `typecheck:vue`: HEAD `vue-tsc -p tsconfig.checkjs.json`; **currently** `vue-tsc -p tsconfig.app.json`. (Both verified.)
  - `tsconfig.json`: HEAD `{ files: [], references: [tsconfig.app, tsconfig.node], compilerOptions.paths }`; **currently** full standalone config.
  - `src/vite.config.ts`, `package.json`, `tsconfig.json`, most of `src/**`, `src-electron/**`, etc. already modified.

## TypeScript checks

Three project typechecks — **all pass cleanly** on current working tree (2026-12-07); verified cached + forced clean rebuilds via `tsc --build --force`, `npm run`, `npx`, plus supplemental runs (`vue-tsc` on `tsconfig.app.json`, `tsconfig.checkjs.json`, `tsconfig.json`; `tsc` on `tsconfig.checkjs.json`, `tsconfig.node.json`):

| npm script | Command | Scope |
| --- | --- | --- |
| `npm run typecheck:vue` | `vue-tsc -p tsconfig.app.json` | `src/**/*` + `src-electron/**/*` incl. `.vue`, JS/TS, tests; exclude `node_modules`, `build`. |
| `npm run typecheck:node` | `tsc -p tsconfig.node.json` | `src/vite.config.js`(**nonexistent**; actual `src/vite.config.ts`, checked by typecheck:vue), `src/shared/utils/localizationHelperCLI.js`, `src/localization/*.js`, `build-scripts/*.js`; `lib` esnext; `types` node. Buildinfo `node_modules/.tmp/tsconfig.node.tsbuildinfo`. |
| `npm run typecheck:js` | `tsc -p tsconfig.checkjs.json` | `src/**/*.{js,ts,jsx,tsx,vue}` + `src/types/**/*.d.ts` + `src-electron/**/*.{js,ts}`; extends `tsconfig.app.json`. Exclude `node_modules`, `build`, `src/**/*.spec.js`, `src/**/*.test.js`, `src/**/__tests__/**`, `src/app.js`, `src/vr/vr.js`. Buildinfo `node_modules/.tmp/tsconfig.checkjs.tsbuildinfo`. |

Run all: `npm run typecheck:vue; npm run typecheck:node; npm run typecheck:js`. `npx vue-tsc -p <cfg>`, `npx tsc -p <cfg>` work. Plain `-p` checks are incremental; for a forced clean re-check use `tsc --build <cfg> --force` (`npx vue-tsc --build <cfg> --force` for Vue checks), which rebuilds ignoring caches — not scratch cache files. Verified `npx vue-tsc -b tsconfig.app.json --force`, `npx tsc -b tsconfig.node.json --force`, `npx tsc -b tsconfig.checkjs.json --force`.

### tsconfig files

- `tsconfig.app.json` — app typecheck; `include` `src/**/*`, `src-electron/**/*`; `exclude` node_modules/build; shared options listed above; buildinfo `tsconfig.app.tsbuildinfo` (repo root, **untracked cache that already existed**; not in `.gitignore`); `noEmit` + `composite` → incremental.
- `tsconfig.checkjs.json` — extends `tsconfig.app.json`; narrowed include/exclude; own `tsBuildInfoFile`.
- `tsconfig.node.json` — tooling check; own `tsBuildInfoFile`.
- `tsconfig.json` — **currently (working tree):** standalone full check; `include` `src/**/*`, `src-electron/**/*`, `types/ts-migrate-globals.d.ts`; `exclude` node_modules/build; plus shared options. **HEAD:** `files: []` + references + `paths`.
- `tsconfig.checkjs.json`, `tsconfig.app.json`, `tsconfig.node.json`, `tsconfig.json` all `noEmit`; `skipLibCheck`; `forceConsistentCasingInFileNames`; `resolveJsonModule`; `esModuleInterop`; `allowSyntheticDefaultImports`; `allowJs`/`checkJs`. `types/ts-migrate-globals.d.ts`.

## Other package.json scripts

- `npm run lint` → `oxlint`. `lint:fix` → `oxlint --fix --fix-suggestions`. `lint:fix-danger` → `oxlint --fix --fix-suggestions --fix-dangerously`. `oxlint-plugin-eslint`, `oxlint-tsgolint`.
- `npm run format` → `oxfmt`. `format:check`. Config `oxfmt.config.mts`, `oxlint.config.mts`.
- `npm test` → `vitest run`. `test:coverage`. `vitest.config.js`, `vitest.setup.js`. Tests `*.test.js`, `*.test.ts`, `*.spec.js`, `__tests__`. (`tsconfig.checkjs` excludes `*.spec.js`/`*.test.js`/`__tests__`, not `*.test.ts`.)
- `npm run dev`. `npm run prod` → `vite build src` + `build:licenses`. `npm run localization`. `npm run dotnet_format`. `npm run build:licenses`. Electron `start-electron`, `build-electron`, `build-electron-arm64`, `postbuild-electron`, etc.

## Shell notes (Windows PowerShell)

- No `head`, `tail`, `ls`, `ls -la`, `grep`, `find`, `echo`, `cat`, `cp`. `Get-Content` (`-Raw`, `-TotalCount`, `-Tail`); `Get-ChildItem -Force` (`-Recurse -Filter`); `Select-Object -First/-Last`; `Select-String`; `Where-Object`; `Write-Output`. `Get-Content -Path a,b,c`; `Get-Content a b` fails. `Test-Path`. `Get-Item`. `Copy-Item`. `Remove-Item`. `New-Item`.
- No `echo "===="` separators. Quote paths with spaces. Chain with `;` or `&&`. **PowerShell 7.6.10.** Use `$LASTEXITCODE` after native commands; `$?`. `2>&1`. Native stderr lines can surface as error records.
- Capture: `cmd 2>&1 | Out-File $f -Encoding utf8`; `Get-Content $f -Raw`. 
- Temp/scratch `C:\Users\redwyre\AppData\Local\Temp\opencode`; prefer over `/tmp`. Repo `W:\Github\redwyre\VRCX`. Global agent instructions `C:\Users\redwyre\.config\opencode\AGENTS.md`.
- Prefer dedicated tools (`read`, `grep`, `glob`, `edit`, `write`) over shell. `edit` needs exact unique match. `write` replaces whole file. `shell` runs in repo dir by default; `workdir` param available.

## Checks performed (2026-12-07)

**Check for TypeScript issues** → `npm run typecheck:vue`, `typecheck:node`, `typecheck:js`; forced clean rebuilds `npx vue-tsc --build tsconfig.app.json --force`, `npx tsc --build tsconfig.node.json --force`, `npx tsc --build tsconfig.checkjs.json --force`, `npx tsc --build --force`; `vue-tsc` on `tsconfig.app.json`, `tsconfig.checkjs.json`, `tsconfig.json`; `tsc` on `tsconfig.checkjs.json`, `tsconfig.node.json`. **Result: no TypeScript issues; all exit 0.** No source files modified; this `AGENTS.md` created. `tsconfig.app.tsbuildinfo` may have been refreshed; untracked.

Inspected: `package.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `tsconfig.checkjs.json`, `.gitignore`, `git status`, `git diff`, `git ls-files`, `git stash list`, `.editorconfig`, directory listing. No repo-level `AGENTS.md` existed.
