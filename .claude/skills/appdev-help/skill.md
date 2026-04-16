---
name: appdev:help
description: List all /appdev:* commands grouped by category
allowed-tools: Bash, Read, Glob
disable-model-invocation: true
---

# AppDev Help

Show this:

```
APPDEV COMMANDS

## App Management
/appdev:new-app          Create new app (intake → design → build)
/appdev:open APP         Resume work on existing app
/appdev:list             List all apps
/appdev:delete APP       Delete an app
/appdev:status           Show current app progress
/appdev:help             This help

## Development
/appdev:preview          Start dev server (Expo Web)
/appdev:preview-ios      iOS Simulator
/appdev:preview-android  Android Emulator
/appdev:preview-both     Both simulators
/appdev:preview-stop     Stop dev server
/appdev:reload           Force reload app

## Design & UI
/appdev:design           Start design exploration
/appdev:screens          List screens
/appdev:add-screen NAME  Add new screen
/appdev:theme            View/edit theme
/appdev:components       List components
/appdev:add-component N  Add component (TDD)

## Packages
/appdev:install PKG      Install npm package (Expo-compatible)
/appdev:uninstall PKG    Remove package
/appdev:update           Update all deps
/appdev:deps             Show installed deps

## Testing
/appdev:test             Run all tests
/appdev:test FILE        Run tests for one file
/appdev:lint             ESLint + Prettier check
/appdev:lint-fix         Auto-fix lint issues
/appdev:typecheck        TypeScript check

## Build & Deploy
/appdev:build-ios        iOS dev build
/appdev:build-android    Android dev build
/appdev:build-production Both platforms, production
/appdev:export           Export bundle

## Session
/appdev:todo             Show todos
/appdev:todo-add TASK    Add todo
/appdev:log              Session history
/appdev:decisions        Decisions log
/appdev:brief            Project brief
/appdev:clean            Clean caches/node_modules
```
