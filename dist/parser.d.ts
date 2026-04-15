import { Task, TaskGraph } from './types.js';
/**
 * Parse a PRD markdown document into a TaskGraph.
 *
 * Supported formats:
 * - H1 = project title
 * - H2 sections with task lists (checkbox items)
 * - Dependencies via `depends: task-id` or `after: task-id` in item text
 */
export declare function parsePRD(markdown: string): TaskGraph;
/**
 * Topological sort of tasks respecting dependencies.
 * Returns tasks in execution order.
 */
export declare function topologicalSort(tasks: Task[]): Task[];
