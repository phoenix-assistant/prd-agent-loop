import { Task, TaskGraph } from './types.js';

/**
 * Parse a PRD markdown document into a TaskGraph.
 *
 * Supported formats:
 * - H1 = project title
 * - H2 sections with task lists (checkbox items)
 * - Dependencies via `depends: task-id` or `after: task-id` in item text
 */
export function parsePRD(markdown: string): TaskGraph {
  const lines = markdown.split('\n');
  const tasks: Task[] = [];
  let title = '';
  let description = '';
  let currentSection = '';
  let descLines: string[] = [];
  let taskCounter = 0;

  for (const line of lines) {
    const h1 = line.match(/^#\s+(.+)/);
    if (h1) {
      title = h1[1].trim();
      continue;
    }

    const h2 = line.match(/^##\s+(.+)/);
    if (h2) {
      currentSection = h2[1].trim();
      continue;
    }

    // Collect description lines (between h1 and first task/h2)
    if (title && !currentSection && tasks.length === 0 && !line.match(/^[-*]\s*\[/)) {
      if (line.trim()) descLines.push(line.trim());
      continue;
    }

    // Parse task items: - [ ] Task title
    const taskMatch = line.match(/^[-*]\s*\[([x ])\]\s+(.+)/i);
    if (taskMatch) {
      taskCounter++;
      const checked = taskMatch[1].toLowerCase() === 'x';
      let taskText = taskMatch[2].trim();

      // Extract dependencies
      const deps: string[] = [];
      const depMatch = taskText.match(/\b(?:depends|after|requires):\s*([\w\-,\s]+)/i);
      if (depMatch) {
        deps.push(...depMatch[1].split(',').map(d => d.trim()).filter(Boolean));
        taskText = taskText.replace(depMatch[0], '').trim();
      }

      // Extract or generate ID
      let id: string;
      const idMatch = taskText.match(/\[id:\s*([\w-]+)\]/);
      if (idMatch) {
        id = idMatch[1];
        taskText = taskText.replace(idMatch[0], '').trim();
      } else {
        id = `task-${taskCounter}`;
      }

      tasks.push({
        id,
        title: taskText,
        description: currentSection ? `Section: ${currentSection}\n${taskText}` : taskText,
        dependencies: deps,
        status: checked ? 'completed' : 'pending',
      });
    }
  }

  description = descLines.join(' ');

  return { title: title || 'Untitled PRD', description, tasks };
}

/**
 * Topological sort of tasks respecting dependencies.
 * Returns tasks in execution order.
 */
export function topologicalSort(tasks: Task[]): Task[] {
  const taskMap = new Map(tasks.map(t => [t.id, t]));
  const visited = new Set<string>();
  const sorted: Task[] = [];

  function visit(id: string) {
    if (visited.has(id)) return;
    visited.add(id);
    const task = taskMap.get(id);
    if (!task) return;
    for (const dep of task.dependencies) {
      visit(dep);
    }
    sorted.push(task);
  }

  for (const task of tasks) {
    visit(task.id);
  }

  return sorted;
}
