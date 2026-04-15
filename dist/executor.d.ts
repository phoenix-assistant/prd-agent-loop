import { AgentBackend, AgentConfig, ExecutionContext, Task, TaskGraph } from './types.js';
/** Claude API backend */
export declare class ClaudeBackend implements AgentBackend {
    name: string;
    private config;
    constructor(config?: AgentConfig);
    execute(task: Task, context: ExecutionContext): Promise<string>;
}
/** OpenAI API backend */
export declare class OpenAIBackend implements AgentBackend {
    name: string;
    private config;
    constructor(config?: AgentConfig);
    execute(task: Task, context: ExecutionContext): Promise<string>;
}
/** Dry-run backend that simulates execution */
export declare class DryRunBackend implements AgentBackend {
    name: string;
    execute(task: Task): Promise<string>;
}
export declare function createBackend(name: string, config?: AgentConfig): AgentBackend;
/** Execute all tasks in dependency order */
export declare function executeGraph(graph: TaskGraph, backend: AgentBackend, onProgress?: (task: Task) => void): Promise<TaskGraph>;
