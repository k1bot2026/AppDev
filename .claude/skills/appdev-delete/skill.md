---
name: appdev:delete
description: Delete an app project (with double confirmation)
argument-hint: app-name
allowed-tools: Bash, Read, Glob
disable-model-invocation: true
---

# Delete App

## Step 1: Parse name
The app name is in `$ARGUMENTS`. If empty, ask. Verify `Apps/$APP_NAME/` exists.

## Step 2: First confirmation
Show what will be deleted (size, file count, last session date), then ask:
> "This will permanently delete `Apps/$APP_NAME/` and all its contents. Type the app name to confirm:"

If they don't type the exact name, abort.

## Step 3: Second confirmation
> "Final check: delete $APP_NAME? (yes/no)"

Only proceed on explicit `yes`.

## Step 4: Delete
```bash
rm -rf /Volumes/ProjectData/AppDev/Apps/$APP_NAME
```

## Step 5: Confirm
Show the user "Deleted. Remaining apps:" and run `/appdev:list`.
