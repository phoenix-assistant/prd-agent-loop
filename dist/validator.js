/**
 * Validate completed tasks against PRD requirements.
 * Checks: all tasks completed, outputs non-empty, dependencies respected.
 */
export function validateResults(graph) {
    const results = [];
    for (const task of graph.tasks) {
        // Check completion
        if (task.status !== 'completed') {
            results.push({
                taskId: task.id,
                passed: false,
                message: `Task not completed: status=${task.status}${task.error ? ` error=${task.error}` : ''}`,
            });
            continue;
        }
        // Check output exists
        if (!task.output || task.output.trim().length === 0) {
            results.push({
                taskId: task.id,
                passed: false,
                message: 'Task completed but produced no output',
            });
            continue;
        }
        // Check dependencies were completed first
        const depsOk = task.dependencies.every(depId => {
            const dep = graph.tasks.find(t => t.id === depId);
            return dep && dep.status === 'completed';
        });
        if (!depsOk) {
            results.push({
                taskId: task.id,
                passed: false,
                message: 'Task completed but dependencies were not satisfied',
            });
            continue;
        }
        results.push({
            taskId: task.id,
            passed: true,
            message: `OK: ${task.title}`,
        });
    }
    return results;
}
export function summarize(graph) {
    const total = graph.tasks.length;
    const completed = graph.tasks.filter(t => t.status === 'completed').length;
    const failed = graph.tasks.filter(t => t.status === 'failed').length;
    const skipped = graph.tasks.filter(t => t.status === 'skipped').length;
    return { total, completed, failed, skipped };
}
