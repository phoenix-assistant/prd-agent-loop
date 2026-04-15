# prd-agent-loop

PRD→Agent autonomous spec runner — parse PRD markdown docs into task graphs and execute via AI agents.

## Features

- **Parse** PRD markdown files into structured task graphs with dependencies
- **Execute** tasks via pluggable agent backends (Claude, OpenAI, dry-run)
- **Track** progress, dependencies, and completion status
- **Validate** outputs against spec requirements

## Usage

```bash
# Parse a PRD and see the task graph
prd-loop parse spec.md

# Run with dry-run (default)
prd-loop run spec.md --verbose

# Run with Claude
prd-loop run spec.md --agent claude --verbose

# Run with OpenAI
prd-loop run spec.md --agent openai
```

## PRD Format

```markdown
# Project Title

## Section

- [ ] Task description [id: task-id]
- [ ] Dependent task [id: dep-task] depends: task-id
- [x] Already completed task [id: done]
```

## API

```typescript
import { parsePRD, executeGraph, createBackend } from '@phoenixaihub/prd-agent-loop';

const graph = parsePRD(markdown);
const backend = createBackend('claude');
const result = await executeGraph(graph, backend);
```

## License

MIT
