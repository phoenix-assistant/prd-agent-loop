import { topologicalSort } from './parser.js';
/** Claude API backend */
export class ClaudeBackend {
    name = 'claude';
    config;
    constructor(config = {}) {
        this.config = {
            apiKey: config.apiKey || process.env.ANTHROPIC_API_KEY,
            model: config.model || 'claude-sonnet-4-20250514',
            maxTokens: config.maxTokens || 4096,
        };
    }
    async execute(task, context) {
        const apiKey = this.config.apiKey;
        if (!apiKey)
            throw new Error('ANTHROPIC_API_KEY not set');
        const depOutputs = task.dependencies
            .map(d => context.completedOutputs.get(d))
            .filter(Boolean)
            .join('\n---\n');
        const prompt = `You are executing a task from a PRD specification.

Task: ${task.title}
Description: ${task.description}
${depOutputs ? `\nPrior task outputs:\n${depOutputs}` : ''}

Complete this task and return the result.`;
        const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify({
                model: this.config.model,
                max_tokens: this.config.maxTokens,
                messages: [{ role: 'user', content: prompt }],
            }),
        });
        if (!res.ok)
            throw new Error(`Claude API error: ${res.status} ${await res.text()}`);
        const data = (await res.json());
        return data.content?.[0]?.text || '';
    }
}
/** OpenAI API backend */
export class OpenAIBackend {
    name = 'openai';
    config;
    constructor(config = {}) {
        this.config = {
            apiKey: config.apiKey || process.env.OPENAI_API_KEY,
            model: config.model || 'gpt-4o',
            maxTokens: config.maxTokens || 4096,
        };
    }
    async execute(task, context) {
        const apiKey = this.config.apiKey;
        if (!apiKey)
            throw new Error('OPENAI_API_KEY not set');
        const depOutputs = task.dependencies
            .map(d => context.completedOutputs.get(d))
            .filter(Boolean)
            .join('\n---\n');
        const prompt = `You are executing a task from a PRD specification.

Task: ${task.title}
Description: ${task.description}
${depOutputs ? `\nPrior task outputs:\n${depOutputs}` : ''}

Complete this task and return the result.`;
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: this.config.model,
                max_tokens: this.config.maxTokens,
                messages: [{ role: 'user', content: prompt }],
            }),
        });
        if (!res.ok)
            throw new Error(`OpenAI API error: ${res.status} ${await res.text()}`);
        const data = (await res.json());
        return data.choices?.[0]?.message?.content || '';
    }
}
/** Dry-run backend that simulates execution */
export class DryRunBackend {
    name = 'dry-run';
    async execute(task) {
        return `[dry-run] Would execute: ${task.title}`;
    }
}
export function createBackend(name, config = {}) {
    switch (name) {
        case 'claude': return new ClaudeBackend(config);
        case 'openai': return new OpenAIBackend(config);
        case 'dry-run': return new DryRunBackend();
        default: throw new Error(`Unknown agent backend: ${name}`);
    }
}
/** Execute all tasks in dependency order */
export async function executeGraph(graph, backend, onProgress) {
    const sorted = topologicalSort(graph.tasks);
    const completedOutputs = new Map();
    for (const task of sorted) {
        if (task.status === 'completed') {
            completedOutputs.set(task.id, task.output || '');
            continue;
        }
        // Skip if dependency failed
        const depFailed = task.dependencies.some(d => {
            const dep = graph.tasks.find(t => t.id === d);
            return dep && dep.status === 'failed';
        });
        if (depFailed) {
            task.status = 'skipped';
            task.error = 'Dependency failed';
            onProgress?.(task);
            continue;
        }
        task.status = 'running';
        onProgress?.(task);
        try {
            const context = { graph, completedOutputs };
            task.output = await backend.execute(task, context);
            task.status = 'completed';
            completedOutputs.set(task.id, task.output);
        }
        catch (err) {
            task.status = 'failed';
            task.error = err.message;
        }
        onProgress?.(task);
    }
    return graph;
}
