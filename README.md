# Retro Runner (mario-retro-react-native-mob1)

A small 2D retro platformer built with Expo + React Native. No game engine: the
loop runs on `requestAnimationFrame` and the world is drawn with plain views.

## Requirements

- Node.js 22.13 or newer (the minimum supported by Expo SDK 58)
- pnpm 11.20.0 (pinned in `package.json`)

Use pnpm for every dependency operation. Do not use npm or Yarn: this project
tracks its dependency graph with `pnpm-lock.yaml`. When installing in CI, use
`pnpm install --frozen-lockfile`. Keep `pnpm-workspace.yaml` committed; it
records the native dependency build scripts approved by pnpm.

## How to play

| Control | Action |
| --- | --- |
| D-pad ◀ ▶ | Walk left / right |
| D-pad ▲ | Jump |
| D-pad ▼ | Crouch, fast fall |
| Button **B** (hold) | Run |
| Button **A** | Jump (also restarts after a game over) |
| **A + B** | Run jump (higher and longer) |
| **RESET** | Start the course again from the beginning |

Reach the flag at the end of the course. Pipes and bricks stop you, blocks can
be jumped on top of, spikes and pits end the run.

The screen is framed in a handheld shell: a status bar with the power LED,
the 4:3 LCD, a cross-shaped D-pad on the left and the diagonal A/B pair on the
right. The screen shrinks to fit whatever space is left, so the controls stay
visible on short and narrow screens.

## Project layout

```
src/
  app/          Expo Router screens
  components/   Game screen, player, level, background, HUD, controls
  game/         Framework-free game logic (engine, level data, constants)
  theme.ts      Retro palette and fonts
```

`src/game/engine.ts` owns the physics and the AABB collision detection; the
React layer only feeds it input and renders the snapshot it returns.

## Tests

```bash
pnpm test              # run the Jest suite
pnpm test:coverage     # run it with a coverage report
```

The engine and level data are tested headlessly (movement speeds, jump
buffering, collisions, hazards, pits, camera and a scripted runner that clears
the whole course), while the React Native Testing Library covers the D-pad,
A/B buttons, HUD, overlay, level culling, parallax tiling and the
`requestAnimationFrame` game loop. Coverage is reported against everything in
`src/` and enforced at 80% for statements, branches, functions and lines.

## Get started

1. Install dependencies

   ```bash
   pnpm install
   ```

2. Start the app

   ```bash
   pnpm start
   ```

The Expo CLI output provides options to open the app in:

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory.
This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Development checks

Run the local quality checks before submitting changes:

```bash
pnpm check                  # type-check and lint the project
pnpm test                   # run the Jest suite
pnpm dlx expo-doctor@latest # validate Expo dependencies and configuration
```

See the Expo guides for [ESLint and Prettier](https://docs.expo.dev/guides/using-eslint/)
and [TypeScript](https://docs.expo.dev/guides/typescript/) for more details.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
