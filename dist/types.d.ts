export interface Task {
    id: string;
    title: string;
    description: string;
    dependencies: string[];
    status: TaskStatus;
    output?: string;
    error?: string;
}
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
export interface TaskGraph {
    title: string;
    description: string;
    tasks: Task[];
}
export interface AgentBackend {
    name: string;
    execute(task: Task, context: ExecutionContext): Promise<string>;
}
export interface ExecutionContext {
    graph: TaskGraph;
    completedOutputs: Map<string, string>;
}
export interface ValidationResult {
    taskId: string;
    passed: boolean;
    message: string;
}
export interface RunResult {
    graph: TaskGraph;
    validations: ValidationResult[];
    summary: {
        total: number;
        completed: number;
        failed: number;
        skipped: number;
    };
}
export interface AgentConfig {
    apiKey?: string;
    model?: string;
    maxTokens?: number;
}
