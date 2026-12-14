This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Package manager

This project uses pnpm (`pnpm-lock.yaml` and the `packageManager` field in `package.json`). Keep `pnpm-lock.yaml` and `pnpm-workspace.yaml` committed. Do not use npm, Yarn, or Bun to install dependencies or run project scripts.

```bash
pnpm install                 # install dependencies
pnpm add <package>           # add a third-party dependency
pnpm remove <package>        # remove a dependency
```

## Commands

```bash
pnpm expo install <package>  # ALWAYS use instead of pnpm add for Expo modules — resolves SDK-compatible versions
pnpm start                   # start the dev server
pnpm check                   # type-check and lint
pnpm test                    # run the Jest suite
pnpm dlx expo-doctor@latest  # diagnose dependency and config issues
pnpm expo install --fix      # fix incompatible package versions
```

Run `pnpm check` and `pnpm test` before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

This repository does not currently track an EAS project configuration. If EAS is enabled, use EAS Build to build and sign the app in the cloud (`eas build`) and EAS Submit to publish it (`eas submit`) without requiring local Xcode or Android Studio. Run EAS CLI as `pnpm dlx eas-cli@latest <command>`; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `pnpm expo run:ios` or `pnpm expo run:android` locally, or `pnpm dlx eas-cli@latest build --profile development` in the cloud.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Code Quality and Style

- **Package manager:** Always use pnpm. Never use npm or Yarn, and never create `package-lock.json` or `yarn.lock`.
- **No TypeScript escape hatches:**
  - Never use `any`, `as any`, `@ts-ignore`, `@ts-nocheck`, or non-null assertions (`!`).
  - Use `@ts-expect-error` only when strictly unavoidable, with a detailed explanation.
  - Use `unknown` with type guards or runtime validation instead of `any`.
- **Strict compiler compliance** (`tsconfig.json`):
  - Respect `noUncheckedIndexedAccess`: verify array and record lookups before accessing their properties or methods.
  - Respect `exactOptionalPropertyTypes`: do not pass `undefined` explicitly to optional properties unless `undefined` is part of the property's union type.
  - Respect `verbatimModuleSyntax`: use `import type` and `export type` for type-only imports and exports.
  - Respect `noPropertyAccessFromIndexSignature`: use bracket notation (`obj["key"]`) for index signatures.
  - Eliminate all unused variables, parameters, and imports (`noUnusedLocals`, `noUnusedParameters`).
- **Path aliases and architecture:**
  - Use the configured aliases (`@/*` for `./src/*`, `@/assets/*` for `./assets/*`) instead of deep relative imports.
  - Write clean, self-documenting code without unnecessary comments or boilerplate JSDoc unless explicitly requested.
- **Mandatory verification loop:**
  - After every code change, run `pnpm check` and `pnpm test` when applicable.
  - A task is not complete until type checks, lint rules, and tests pass with zero errors and zero warnings.
