---
name: appdev:design
description: Start a design exploration session with the UI Designer agent
allowed-tools: Bash, Read, Write, Glob, Grep, Agent, Skill, WebSearch, WebFetch
disable-model-invocation: true
---

# Design Exploration

## Step 1: Identify Current App

If no app is currently open in this session, ask the user which app or run `/appdev:list` first.

Store as `APP_NAME` and `APP_PATH=/Volumes/ProjectData/AppDev/Apps/APP_NAME`.

## Step 2: Identify Scope

Ask:
> "What do you want to design?"
>
> - **Whole app** — Full design system + every screen
> - **A feature** — One feature's screens (e.g., onboarding, checkout)
> - **A screen** — Single screen
> - **A component** — Reusable UI element
> - **Theme update** — Tokens (colors, fonts, spacing) only

Store as `SCOPE`.

## Step 3: Run Brainstorming

Invoke `superpowers:brainstorming` to explore the design. The brainstorming skill will:
- Ask clarifying questions
- Propose 2-3 visual approaches
- Get the user's preference

This is required — do not skip even for "small" design work.

## Step 4: Dispatch UI Designer

After brainstorming completes, dispatch the agent:

```
Agent(subagent_type="ui-designer",
      prompt="Design <SCOPE> for app at <APP_PATH>.
              Read .claude/project-brief.md and .claude/design-decisions.md first.
              Brainstormed direction: <summary>.
              Output: design handoff to .claude/design-handoffs/<feature>.md")
```

## Step 5: Review Handoff

Once the designer returns the handoff:
1. Read the handoff file
2. Show the user the key sections (color tokens, typography, screen wireframes)
3. Ask: "Approve this design? Any changes?"

If changes requested, dispatch the designer again with feedback.

## Step 6: Hand Off to Frontend

Once approved, ask:
> "Ready for me to dispatch the Frontend Dev to implement this?"

If yes, run `/appdev:add-screen` for each new screen, or dispatch frontend-dev directly:

```
Agent(subagent_type="frontend-dev",
      prompt="Implement design at <APP_PATH>/.claude/design-handoffs/<feature>.md.
              Use TDD (superpowers:test-driven-development).
              Verify before declaring done (superpowers:verification-before-completion).")
```

## Step 7: Log Decision

Append the design decision to `.claude/design-decisions.md`:
```
## YYYY-MM-DD — <feature> design
- Direction: <summary>
- Handoff: .claude/design-handoffs/<feature>.md
- Rationale: <why this approach>
```
