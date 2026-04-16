---
name: appdev:todo-add
description: Append a task to the todo list
argument-hint: task description
allowed-tools: Bash, Read, Edit
disable-model-invocation: true
---

# Add Todo

`$ARGUMENTS` is the task. If empty, ask: "What's the task?"

Append to `Apps/APP_NAME/.claude/todo.md` under the `## Open` section:
```
- [ ] <task> (added YYYY-MM-DD)
```

Confirm to user.
