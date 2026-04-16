#!/usr/bin/env bash
# new-app.sh APPNAME TEMPLATE
# Creates a new Expo app from a template config.

set -euo pipefail

APP_NAME="${1:-}"
TEMPLATE="${2:-blank-app}"
APPDEV_ROOT="/Volumes/ProjectData/AppDev"
APPS_DIR="$APPDEV_ROOT/Apps"
TEMPLATES_DIR="$APPDEV_ROOT/Claude/templates"
CONFIGS_DIR="$APPDEV_ROOT/Claude/config"
APP_PATH="$APPS_DIR/$APP_NAME"
TEMPLATE_JSON="$TEMPLATES_DIR/$TEMPLATE/template.json"

if [[ -z "$APP_NAME" ]]; then
  echo "ERROR: app name required. Usage: $0 APPNAME [TEMPLATE]" >&2
  exit 1
fi

if [[ ! "$APP_NAME" =~ ^[A-Z][A-Za-z0-9]*$ ]]; then
  echo "ERROR: app name must be PascalCase (letters and digits, starting with uppercase)" >&2
  exit 1
fi

if [[ -d "$APP_PATH" ]]; then
  echo "ERROR: app already exists at $APP_PATH" >&2
  exit 1
fi

if [[ ! -f "$TEMPLATE_JSON" ]]; then
  echo "ERROR: template '$TEMPLATE' not found at $TEMPLATE_JSON" >&2
  echo "Available templates:" >&2
  ls "$TEMPLATES_DIR" >&2
  exit 1
fi

echo "==> Creating Expo app: $APP_NAME (template: $TEMPLATE)"
cd "$APPS_DIR"
npx create-expo-app@latest "$APP_NAME" --template blank-typescript --yes

cd "$APP_PATH"

echo "==> Reading template config..."
read_json() {
  node -e "const c = require('$TEMPLATE_JSON'); const v = c$1; if (Array.isArray(v)) console.log(v.join(' ')); else if (v) console.log(v);"
}

CORE_DEPS=$(read_json ".dependencies.core")
STATE_DEPS=$(read_json ".dependencies.state")
FORMS_DEPS=$(read_json ".dependencies.forms")
UI_DEPS=$(read_json ".dependencies.ui")
DEV_DEPS=$(read_json ".devDependencies")

echo "==> Installing Expo-compatible runtime deps..."
[[ -n "$CORE_DEPS" ]] && npx expo install $CORE_DEPS
[[ -n "$STATE_DEPS" ]] && npx expo install $STATE_DEPS
[[ -n "$FORMS_DEPS" ]] && npx expo install $FORMS_DEPS
[[ -n "$UI_DEPS" ]] && npx expo install $UI_DEPS

echo "==> Installing dev deps..."
[[ -n "$DEV_DEPS" ]] && npm install -D $DEV_DEPS

echo "==> Scaffolding directories..."
SCAFFOLD_DIRS=$(node -e "const c = require('$TEMPLATE_JSON'); console.log((c.scaffoldDirs||[]).join(' '));")
for dir in $SCAFFOLD_DIRS; do
  mkdir -p "$APP_PATH/$dir"
done

echo "==> Copying config files..."
cp "$CONFIGS_DIR/eslint-config.json" "$APP_PATH/.eslintrc.json" 2>/dev/null || true
cp "$CONFIGS_DIR/prettier-config.json" "$APP_PATH/.prettierrc.json" 2>/dev/null || true
cp "$CONFIGS_DIR/tsconfig-base.json" "$APP_PATH/tsconfig.json" 2>/dev/null || true
cp "$CONFIGS_DIR/gitignore-template" "$APP_PATH/.gitignore" 2>/dev/null || true

echo "==> Scaffolding constants..."
mkdir -p "$APP_PATH/constants"
cat > "$APP_PATH/constants/colors.ts" <<'EOF'
export const colors = {
  primary: '#1E40AF',
  secondary: '#475569',
  background: '#FFFFFF',
  surface: '#F8FAFC',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#16A34A',
  warning: '#D97706',
  error: '#DC2626',
  onPrimary: '#FFFFFF',
} as const;

export const darkColors = {
  ...colors,
  background: '#0A0A0A',
  surface: '#171717',
  text: '#F8FAFC',
  textMuted: '#A1A1AA',
  border: '#27272A',
} as const;

export type ColorToken = keyof typeof colors;
EOF

cat > "$APP_PATH/constants/spacing.ts" <<'EOF'
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export type SpacingToken = keyof typeof spacing;
EOF

cat > "$APP_PATH/constants/typography.ts" <<'EOF'
export const typography = {
  heading1: { fontSize: 32, lineHeight: 40, fontWeight: '700' as const },
  heading2: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
  heading3: { fontSize: 20, lineHeight: 28, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
} as const;

export type TypographyToken = keyof typeof typography;
EOF

echo "==> Scaffolding per-app .claude/ tracking..."
mkdir -p "$APP_PATH/.claude/design-handoffs"

cat > "$APP_PATH/.claude/project-brief.md" <<EOF
# Project Brief — $APP_NAME

**Created:** $(date +%Y-%m-%d)
**Template:** $TEMPLATE

## Purpose
<filled in during intake>

## Target Audience
<filled in during intake>

## Platform
<iOS / Android / both>

## Core Features
- <feature 1>
- <feature 2>

## Constraints
<technical, business, or design constraints>

## Style
<visual direction, mood, references>
EOF

cat > "$APP_PATH/.claude/session-log.md" <<EOF
# Session Log — $APP_NAME

## $(date +%Y-%m-%d) — Initial scaffold
- Created from template: $TEMPLATE
- Installed dependencies
- Scaffolded directories and base constants
EOF

cat > "$APP_PATH/.claude/design-decisions.md" <<EOF
# Design Decisions — $APP_NAME

## $(date +%Y-%m-%d) — Template choice
- Chose template: $TEMPLATE
- Rationale: <intake-driven>
EOF

cat > "$APP_PATH/.claude/todo.md" <<EOF
# Todo — $APP_NAME

## Open
- [ ] Complete intake (purpose, audience, features)
- [ ] Run /appdev:design to start design exploration

## Done
- [x] Project scaffold
EOF

cat > "$APP_PATH/app.json" <<EOF
{
  "expo": {
    "name": "$APP_NAME",
    "slug": "$(echo $APP_NAME | tr '[:upper:]' '[:lower:]')",
    "version": "0.1.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#FFFFFF"
    },
    "ios": { "supportsTablet": true, "bundleIdentifier": "com.appdev.$(echo $APP_NAME | tr '[:upper:]' '[:lower:]')" },
    "android": { "package": "com.appdev.$(echo $APP_NAME | tr '[:upper:]' '[:lower:]')" }
  }
}
EOF

echo ""
echo "✓ App created at: $APP_PATH"
echo "  Template: $TEMPLATE"
echo "  Tracking: $APP_PATH/.claude/"
echo ""
echo "Next: open in Claude Code with /appdev:open $APP_NAME"
