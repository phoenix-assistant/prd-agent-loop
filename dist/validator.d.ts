import { TaskGraph, ValidationResult } from './types.js';
/**
 * Validate completed tasks against PRD requirements.
 * Checks: all tasks completed, outputs non-empty, dependencies respected.
 */
export declare function validateResults(graph: TaskGraph): ValidationResult[];
export declare function summarize(graph: TaskGraph): {
    total: number;
    completed: number;
    failed: number;
    skipped: number;
};
