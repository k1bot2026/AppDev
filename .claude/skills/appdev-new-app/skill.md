---
name: appdev:new-app
description: Create a new mobile app with interactive intake, design exploration, and team-built implementation
argument-hint: app-name
allowed-tools: Bash, Write, Read, Edit, Glob, Grep, Agent, Skill, WebSearch, WebFetch
disable-model-invocation: true
---

# Create New AppDev Mobile App

You are starting a new mobile app build. Follow steps in order. Handle errors at each stage.

## Key Paths

- Scripts: `/Volumes/ProjectData/AppDev/Claude/scripts/`
- Apps: `/Volumes/ProjectData/AppDev/Apps/`
- Templates: `/Volumes/ProjectData/AppDev/Claude/templates/`

---

## Step 1: Parse the App Name

The app name is in `$ARGUMENTS`.

**If empty**, ask:
> "What is the app name? Use PascalCase (e.g., `TaskBuddy`, `FitTracker`, `MyShop`)."

**Validate** matches `^[A-Z][A-Za-z0-9]*$`. If invalid, explain and ask again.

**Check conflict**: verify `/Volumes/ProjectData/AppDev/Apps/$APP_NAME/` does not exist. If it does, suggest `/appdev:open APP_NAME` instead.

Store as `APP_NAME`.

---

## Step 2: Choose a Template

Ask the user:

> "Which template fits best?"
>
> 1. **blank-app** — Minimal, single screen, stack navigation. For exploring or prototypes.
> 2. **tabs-app** — Bottom tabs (Home/Search/Profile) + state + forms. Most common pick.
> 3. **auth-app** — Tabs + auth flow (login/register/profile) + SecureStore.
> 4. **ecommerce-app** — Tabs + nested stacks + Stripe. Full e-commerce skeleton.

Store as `TEMPLATE`.

---

## Step 3: Run the Scaffold Script

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/new-app.sh APP_NAME TEMPLATE
```

### Error Handling

| Error | Action |
|---|---|
| `app already exists` | Suggest `/appdev:open APP_NAME` or different name |
| `template not found` | List available templates, ask user to pick |
| `EACCES` / permission denied | Run `chmod +x /Volumes/ProjectData/AppDev/Claude/scripts/*.sh` and retry |
| `npm ERR!` during install | Show output, suggest `/appdev:clean APP_NAME` then retry |

If the script succeeds, the app is scaffolded at `Apps/APP_NAME/` with:
- Expo project + chosen template's deps
- Per-app `.claude/` tracking files
- Theme constants (colors, spacing, typography)
- `app.json`

---

## Step 4: Run Intake Conversation (use brainstorming skill)

Invoke the `superpowers:brainstorming` skill to run a structured intake. Capture:

1. **Purpose** — What does the app do?
2. **Target audience** — Who uses it?
3. **Platform** — iOS / Android / both?
4. **Core features** — Top 3-5 features (MVP scope)
5. **Constraints** — Technical, business, design constraints
6. **Style** — Visual direction (mood, references, color preferences)

After the brainstorming completes, **write the answers to** `Apps/APP_NAME/.claude/project-brief.md`, replacing the placeholder content.

---

## Step 5: Create Implementation Plan (use writing-plans skill)

Invoke `superpowers:writing-plans` to create the build plan. Save to `Apps/APP_NAME/docs/plans/initial-build.md`.

The plan should cover, at minimum:
- Design system (tokens, theme)
- Navigation structure
- Each screen
- Shared components
- Data layer (if needed)
- Testing strategy

Get user approval on the plan before proceeding.

---

## Step 6: Delegate to Agent Team

Use Agent Teams to build the app. Start with the design phase:

```
Agent(subagent_type="ui-designer",
      prompt="Design the navigation structure and home screen for app at /Volumes/ProjectData/AppDev/Apps/APP_NAME/.
              Read project-brief.md for context.
              Output: design handoff doc to .claude/design-handoffs/initial.md")
```

Wait for the handoff. Review with the user. Then:

```
Agent(subagent_type="frontend-dev",
      prompt="Implement the design from .claude/design-handoffs/initial.md.
              App path: /Volumes/ProjectData/AppDev/Apps/APP_NAME/.
              Use TDD per superpowers:test-driven-development.
              Verify with superpowers:verification-before-completion before declaring done.")
```

If the app needs APIs/auth, dispatch `backend-dev` in parallel. After implementation, dispatch `qa-tester` for cross-platform validation.

---

## Step 7: Start Preview

After the team completes the first build:

> "Want to preview it? I can launch on iOS Simulator, Android Emulator, or in the browser (Expo Web)."

Run `/appdev:preview APP_NAME` (or specific platform) when they say yes.

---

## Step 8: Wrap Up Session

Update `Apps/APP_NAME/.claude/session-log.md` with:
- Date
- What was built (intake → design → implementation → preview)
- Files touched
- Open follow-ups (add to `todo.md`)
