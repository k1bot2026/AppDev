# Pre-flight Results — 2026-04-16

## MCP packages

- **Playwright MCP**: `@playwright/mcp` version **0.0.70** (available)
- **XcodeBuild MCP**: `xcodebuildmcp` version **2.3.2** (available)
  - Note: package name has NO dash. The candidates `xcodebuild-mcp` and `@r-huijts/xcodebuild-mcp` do not exist on npm.
  - Source: https://github.com/getsentry/XcodeBuildMCP
  - Homepage: https://www.xcodebuildmcp.com
- **Android ADB MCP**: `android-adb-mcp` version **0.1.1** (available)
  - Note: original candidates `@anthropic/adb-mcp` and `adb-mcp` do not exist on npm.
  - Source: https://github.com/Bzcasper/android-adb-mcp
  - Alternative candidates discovered (not selected):
    - `android-mcp-server` 1.3.0 (https://github.com/martingeidobler/android-mcp-server)
    - `@landicefu/android-adb-mcp-server` 1.0.2
    - `deepadb` 1.1.0 (180 tools across 43 modules)
    - `native-devtools-mcp` 0.8.0 (macOS/Windows/Android native app testing)
    - `@ohah/react-native-mcp-server` 0.1.0-rc.14 (React Native specific)

## Toolchain

- **Node**: v25.6.1
- **npx**: 11.9.0
- **create-expo-app**: available via `npx create-expo-app` (prints usage)

## Configuration recommendations

Use these exact package names in `.mcp.json`:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    },
    "xcodebuild": {
      "command": "npx",
      "args": ["-y", "xcodebuildmcp@latest"]
    },
    "android-adb": {
      "command": "npx",
      "args": ["-y", "android-adb-mcp@latest"]
    }
  }
}
```

All three MCP servers are available on npm. No shell-only fallbacks required,
but `xcrun simctl` (iOS) and `adb` (Android) remain usable as fallbacks if the
MCP servers prove unstable during Phase 1 integration.
