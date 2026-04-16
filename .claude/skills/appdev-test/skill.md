---
name: appdev:test
description: Run the full Jest test suite — invokes systematic-debugging on failure
allowed-tools: Bash, Read, Skill, Agent
disable-model-invocation: true
---

# Run Tests

Identify app. Then:

## Step 1: Run tests
```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx jest --colors
```

## Step 2: On success
Run `superpowers:verification-before-completion` to confirm. Report results to user.

## Step 3: On failure
Invoke `superpowers:systematic-debugging`. The skill will guide:
1. Identify which tests failed
2. Read the test + source
3. Form a hypothesis
4. Fix or escalate

After investigation, optionally dispatch `qa-tester` for cross-platform validation if the failure is platform-specific.
