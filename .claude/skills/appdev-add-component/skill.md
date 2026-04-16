---
name: appdev:add-component
description: Create a new reusable component using TDD (test first, then implementation)
argument-hint: ComponentName
allowed-tools: Bash, Write, Read, Edit, Glob, Grep, Skill
disable-model-invocation: true
---

# Add Reusable Component (TDD)

## Step 1: Parse Component Name

The name is in `$ARGUMENTS`. Validate `^[A-Z][A-Za-z0-9]*$` (PascalCase).

If empty, ask: "What's the component name? (e.g., `Button`, `HeaderCard`, `Avatar`)"

Store as `COMP_NAME`.

## Step 2: Identify Current App

Determine `APP_PATH=/Volumes/ProjectData/AppDev/Apps/<APP_NAME>`. If not in session, ask.

Decide subdirectory:
- UI primitives → `components/ui/`
- Composite/shared → `components/shared/`
- Feature-specific → `components/<feature>/`

Ask the user if unclear. Store as `COMP_DIR`.

## Step 3: Confirm Component Spec

Ask:
> "Briefly describe this component:
> - Purpose?
> - Props?
> - Variants/states?"

You need enough to write a test.

## Step 4: Invoke TDD Skill

Invoke `superpowers:test-driven-development`. The TDD skill will guide:
1. Write the failing test first
2. Verify it fails
3. Implement minimal code
4. Verify tests pass
5. Refactor

The component file goes at: `<APP_PATH>/<COMP_DIR>/<COMP_NAME>.tsx`
The test file goes at: `<APP_PATH>/<COMP_DIR>/<COMP_NAME>.test.tsx`

## Step 5: Test Template (use only as starting point — TDD skill drives the actual flow)

```tsx
// <COMP_NAME>.test.tsx
import { render } from '@testing-library/react-native';
import { <COMP_NAME> } from './<COMP_NAME>';

describe('<COMP_NAME>', () => {
  it('renders with required props', () => {
    const { getByText } = render(<<COMP_NAME> label="Hello" />);
    expect(getByText('Hello')).toBeTruthy();
  });
});
```

## Step 6: Component Template

```tsx
// <COMP_NAME>.tsx
import { View, Text, StyleSheet } from 'react-native';

interface <COMP_NAME>Props {
  label: string;
}

export function <COMP_NAME>({ label }: <COMP_NAME>Props) {
  return (
    <View style={styles.container}>
      <Text>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
});
```

## Step 7: Update Component Index

If `<COMP_DIR>/index.ts` exists, append the export:
```ts
export { <COMP_NAME> } from './<COMP_NAME>';
```

If it doesn't exist, create it.

## Step 8: Verify

Run tests for this component:
```bash
cd <APP_PATH> && npx jest <COMP_NAME>.test
```

If green, log to `.claude/session-log.md`.
