---
name: appdev:preview
description: Start the Expo dev server and open the app in Expo Web (browser preview)
argument-hint: [app-name]
allowed-tools: Bash, Read, Glob, mcp__playwright__*
disable-model-invocation: true
---

# Start Preview (Expo Web by default)

## Step 1: Identify App

If `$ARGUMENTS` provided, use it. Otherwise, use the currently-open app from session context, or ask.

Store as `APP_NAME`. Verify `Apps/APP_NAME/` exists.

## Step 2: Check for Running Dev Server

```bash
lsof -i :8081 2>/dev/null | grep LISTEN || echo "free"
```

If port 8081 is in use, ask: "Another Expo server is running. Stop it first with `/appdev:preview-stop`?"

## Step 3: Start Expo (Web target)

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh APP_NAME web &
```

Run in background. Wait 5 seconds for the server to start.

## Step 4: Verify

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:8081
```

Expected: 200. If not, wait 5 more seconds and retry up to 3 times.

## Step 5: Open in Playwright (if MCP available)

If `mcp__playwright__*` tools are available, navigate to `http://localhost:8081` to take a screenshot of the running app and confirm it renders.

Show the user:
> "Dev server running on http://localhost:8081
>  - Press `i` in the terminal for iOS, `a` for Android, `w` for web reload
>  - Use `/appdev:reload` to force-reload
>  - Use `/appdev:preview-stop` to stop"
