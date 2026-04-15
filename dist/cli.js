#!/usr/bin/env node
import { readFileSync } from 'fs';
import { parsePRD } from './parser.js';
import { createBackend, executeGraph } from './executor.js';
import { validateResults, summarize } from './validator.js';
function usage() {
    console.log(`prd-loop - PRD→Agent autonomous spec runner

Usage:
  prd-loop run <spec.md> [options]
  prd-loop parse <spec.md>
  prd-loop validate <spec.md>

Options:
  --agent <name>    Agent backend: claude, openai, dry-run (default: dry-run)
  --model <model>   Override model name
  --verbose         Show detailed progress
  --help            Show this help
`);
}
async function main() {
    const args = process.argv.slice(2);
    if (args.length === 0 || args.includes('--help')) {
        usage();
        process.exit(0);
    }
    const command = args[0];
    const file = args[1];
    if (!file) {
        console.error('Error: spec file required');
        process.exit(1);
    }
    const agentIdx = args.indexOf('--agent');
    const agentName = agentIdx !== -1 ? args[agentIdx + 1] : 'dry-run';
    const modelIdx = args.indexOf('--model');
    const model = modelIdx !== -1 ? args[modelIdx + 1] : undefined;
    const verbose = args.includes('--verbose');
    const markdown = readFileSync(file, 'utf-8');
    const graph = parsePRD(markdown);
    switch (command) {
        case 'parse': {
            console.log(JSON.stringify(graph, null, 2));
            break;
        }
        case 'validate': {
            // Parse-only validation (structural)
            console.log(`PRD: ${graph.title}`);
            console.log(`Tasks: ${graph.tasks.length}`);
            for (const t of graph.tasks) {
                console.log(`  [${t.id}] ${t.title} (deps: ${t.dependencies.join(', ') || 'none'})`);
            }
            break;
        }
        case 'run': {
            const backend = createBackend(agentName, { model });
            console.log(`🚀 Running PRD: ${graph.title}`);
            console.log(`   Agent: ${backend.name} | Tasks: ${graph.tasks.length}\n`);
            const result = await executeGraph(graph, backend, (task) => {
                if (verbose) {
                    const icon = task.status === 'completed' ? '✅' :
                        task.status === 'failed' ? '❌' :
                            task.status === 'skipped' ? '⏭️' :
                                task.status === 'running' ? '⏳' : '⬜';
                    console.log(`${icon} [${task.id}] ${task.title} → ${task.status}`);
                }
            });
            const validations = validateResults(result);
            const summary = summarize(result);
            const runResult = { graph: result, validations, summary };
            console.log(`\n📊 Results:`);
            console.log(`   Total: ${summary.total} | ✅ ${summary.completed} | ❌ ${summary.failed} | ⏭️ ${summary.skipped}`);
            const failures = validations.filter(v => !v.passed);
            if (failures.length > 0) {
                console.log(`\n⚠️  Failures:`);
                for (const f of failures) {
                    console.log(`   [${f.taskId}] ${f.message}`);
                }
                process.exit(1);
            }
            else {
                console.log(`\n✅ All tasks passed validation`);
            }
            break;
        }
        default:
            console.error(`Unknown command: ${command}`);
            usage();
            process.exit(1);
    }
}
main().catch(err => {
    console.error('Fatal:', err.message);
    process.exit(1);
});
