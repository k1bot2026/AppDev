---
name: appdev:theme
description: View or edit the current theme (colors, spacing, typography)
allowed-tools: Bash, Read, Edit, Glob
disable-model-invocation: true
---

# View/Edit Theme

## Step 1: Identify app
Use current app or ask.

## Step 2: Read theme files
- `Apps/APP_NAME/constants/colors.ts`
- `Apps/APP_NAME/constants/spacing.ts`
- `Apps/APP_NAME/constants/typography.ts`

## Step 3: Display
Show each token table (light/dark colors, spacing scale, type scale).

## Step 4: Ask
> "Edit anything?"
> - Edit color token
> - Edit spacing scale
> - Edit typography
> - No, just viewing

If editing, use the Edit tool to modify the relevant file. Tell the user to reload Expo.
