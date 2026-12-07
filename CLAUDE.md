# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a multi-game slot machine frontend built with PixiJS v8 and TypeScript. It uses a dynamic build system that allows building multiple slot games from a single codebase by switching game configurations via the `GAME_ID` environment variable.

## Build System

### Development
```bash
npm run dev
```
Runs Vite dev server on port 8002. By default builds the game specified in `vite.config.js` (currently `pinatastack`). Override with:
```bash
GAME_ID=<game-name> npm run dev
```

### Production Builds
```bash
npm run build
```
Builds all configured games listed in `scripts/build-all.js` (currently only `pinatastack`). Outputs to `../../MSlots-FE-Build/<game-id>/` by default.

To build specific games:
```bash
GAMES="pinatastack" npm run build
```

### Environment-Specific Builds
```bash
npm run build:dev      # Development mode build
npm run build:staging  # Staging mode build
```

### Linting
```bash
npm run lint           # Run ESLint
npm run lint:fix       # Auto-fix ESLint issues
```

### GraphQL Code Generation
```bash
npm run codegen
```
Generates TypeScript types from GraphQL schema defined in `codegen.ts`. Requires `VITE_API_URL` in `.env.development`.

## Architecture

### Path Aliases (TypeScript & Vite)

Critical for understanding imports:

- `@game/*` - Points to currently selected game in `src/slots/<GAME_ID>/*` (dynamic based on build)
- `@assets/*` - Points to game-specific assets in `../Microslots-FE-Assets/<GAME_ID>/*`
- `@common/*` - Points to shared assets in `../Microslots-FE-Assets/common/*`
- `@core/*` - Core game engine library in `src/corelib/*`
- `@brand/*` - Brand-specific UI components in `src/brandlib/*`
- `@slots/*` - All slot games in `src/slots/*`
- `@types/*` - Type definitions in `src/types/*`

### Directory Structure

```
src/
├── corelib/          # Core game engine (shared across all games)
│   ├── app/          # Base SlotGameApp class
│   ├── commands/     # Command pattern implementation
│   │   ├── action/   # User action commands (spin, bet, etc.)
│   │   ├── core/     # Base command classes
│   │   └── states/   # State transition commands
│   ├── events/       # Event system (SlotEvents, AppEvents)
│   ├── models/       # Data models and services
│   │   └── services/ # API, Socket, AssetLoader services
│   ├── pixiwrapper/ # PixiJS wrapper utilities
│   ├── sound/        # Sound management
│   ├── states/       # State machine implementation
│   ├── utils/        # Utility services
│   └── views/        # Reusable view components
│       ├── bg/       # Background components
│       ├── comps/    # UI components
│       ├── containers/ # Container views
│       └── slotmachine/ # Slot machine views
│
├── brandlib/         # Brand-specific components
│   ├── config/       # Brand UI configuration
│   ├── models/       # Brand service proxies
│   └── views/        # Brand UI components
│       ├── comps/    # Brand-specific components
│       ├── containers/ # Brand containers
│       ├── popups/   # Error and message popups
│       ├── preloader/ # Preloader screen
│       └── splash/   # Splash screen
│
└── slots/            # Individual slot games
    └── <game-id>/    # Each game directory (e.g., pinatastack)
        ├── app/      # Game-specific app entry (extends SlotGameApp)
        ├── config/   # Game configuration
        │   ├── GameConfig.ts    # Game metadata, dimensions, features
        │   ├── AssetConfig.ts   # Asset loading configuration
        │   ├── ReelsConfig.ts   # Reel and symbol configuration
        │   ├── StatesConfig.ts  # Game state machine config
        │   ├── SoundLoadConfig.ts # Sound loading config
        │   └── screens/         # Screen-specific configs
        ├── commands/ # Game-specific commands
        └── views/    # Game-specific views
            ├── containers/ # Game containers
            └── slot/       # Slot-specific views
```

### Key Architectural Patterns

**Command Pattern**: User actions and state transitions are implemented as command classes inheriting from `ActionCommand` or `StateCommand`. Commands are executed via the event system.

**State Machine**: Game flow is managed by `StateManagerService` which executes sequential states defined in each game's `StatesConfig.ts`.

**Event System**: Communication between components uses custom event classes (`SlotEvents`, `AppEvents`) via the `EventHandler` service.

**Proxy Pattern**: Core services are accessed through proxy classes (e.g., `GameProxy`, `DeviceProxy`, `WrapperProxy`) for centralized configuration.

**View Hierarchy**: All visual components extend `PixView` (a PixiJS Container wrapper). Game screens are composed of nested views.

### Application Initialization Flow

1. `main.ts` imports game-specific `gameApp` via `@game/app/gameApp`
2. `gameApp` extends `SlotGameApp` and calls `setupApp()` with game configs
3. `SlotGameApp` initializes PixiJS application, loads assets, creates preloader
4. After asset loading, creates splash screen then main game view
5. State machine initializes and starts executing game states

### Game Configuration

Each game must provide these config files in `src/slots/<game-id>/config/`:

- `GameConfig.ts` - Game metadata (ID, name, dimensions, features)
- `AssetConfig.ts` - Asset bundles and loading configuration
- `ReelsConfig.ts` - Reel strips and symbol definitions
- `StatesConfig.ts` - Game state machine flow
- `SoundLoadConfig.ts` - Sound asset definitions
- `screens/*` - Screen-specific configurations

### Asset Management

Assets are stored outside the source tree in `../Microslots-FE-Assets/<game-id>/`. The build system copies assets to the output directory. PixiJS Assets API handles runtime loading based on `AssetConfig.ts`.

### Multi-Game Build System

The build system allows building different games from the same source:

1. `GAME_ID` env variable determines which game to build
2. Vite aliases (`@game`, `@assets`) dynamically point to the selected game
3. `scripts/build-all.js` orchestrates building multiple games sequentially
4. Each game outputs to a separate directory in the build root

## Development Notes

### Adding a New Game

1. Create game directory: `src/slots/<new-game-id>/`
2. Create required config files (use `pinatastack` as reference)
3. Create game-specific `app/gameApp.ts` extending `SlotGameApp`
4. Add game views in `views/`
5. Add game ID to `CONFIGURED_GAME_IDS` in `scripts/build-all.js`
6. Create asset directory: `../Microslots-FE-Assets/<new-game-id>/`

### TypeScript Configuration

- `strict: false` - Type checking is relaxed
- `preserveSymlinks: true` - Required for symlinked asset directories
- Path aliases in `tsconfig.json` must match Vite aliases

### Environment Files

- `.env.development` - Dev environment config (includes `VITE_IS_STANDALONE`)
- `.env.staging` - Staging environment config
- `.env.production` - Production environment config

### PixiJS Version

Using PixiJS v8.14.0 with individual packages:
- `@pixi/core`, `@pixi/display`, `@pixi/sprite`, etc.
- Full `pixi.js` package also included for convenience

### Linting & Formatting

- ESLint with TypeScript support
- Prettier for code formatting
- Husky pre-commit hooks run lint-staged
- Requires increased memory: `--max_old_space_size=6096`

### GraphQL Integration

GraphQL client is set up with code generation from API schema. GraphQL queries are defined in `.gql` files at `src/corelib/models/services/graphqlClient/gql/`. Generated types output to `generated/graphql.ts`.

### Socket.io Integration

Real-time communication via Socket.io client (v4.8.1). Socket service located at `src/corelib/models/services/socket/`.

### Performance Monitoring

FPS stats overlay can be enabled by setting `SHOW_STATS_OVERLAY = true` in `vite.config.js`.
