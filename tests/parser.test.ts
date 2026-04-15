import { describe, it, expect } from 'vitest';
import { parsePRD, topologicalSort } from '../src/parser.js';

const SAMPLE_PRD = `# My Project

A sample project for testing.

## Setup

- [ ] Initialize the repo [id: init]
- [ ] Set up CI/CD [id: ci] depends: init
- [x] Write README [id: readme]

## Features

- [ ] Build parser [id: parser] depends: init
- [ ] Build executor [id: executor] depends: parser
- [ ] Add validation [id: validator] depends: parser, executor
`;

describe('parsePRD', () => {
  it('extracts title', () => {
    const graph = parsePRD(SAMPLE_PRD);
    expect(graph.title).toBe('My Project');
  });

  it('extracts all tasks', () => {
    const graph = parsePRD(SAMPLE_PRD);
    expect(graph.tasks).toHaveLength(6);
  });

  it('parses task IDs', () => {
    const graph = parsePRD(SAMPLE_PRD);
    const ids = graph.tasks.map(t => t.id);
    expect(ids).toContain('init');
    expect(ids).toContain('ci');
    expect(ids).toContain('parser');
  });

  it('parses dependencies', () => {
    const graph = parsePRD(SAMPLE_PRD);
    const ci = graph.tasks.find(t => t.id === 'ci')!;
    expect(ci.dependencies).toEqual(['init']);

    const validator = graph.tasks.find(t => t.id === 'validator')!;
    expect(validator.dependencies).toEqual(['parser', 'executor']);
  });

  it('detects pre-completed tasks', () => {
    const graph = parsePRD(SAMPLE_PRD);
    const readme = graph.tasks.find(t => t.id === 'readme')!;
    expect(readme.status).toBe('completed');
  });

  it('handles empty input', () => {
    const graph = parsePRD('');
    expect(graph.title).toBe('Untitled PRD');
    expect(graph.tasks).toHaveLength(0);
  });
});

describe('topologicalSort', () => {
  it('sorts tasks respecting dependencies', () => {
    const graph = parsePRD(SAMPLE_PRD);
    const sorted = topologicalSort(graph.tasks);
    const ids = sorted.map(t => t.id);

    const idxOf = (id: string) => ids.indexOf(id);
    expect(idxOf('init')).toBeLessThan(idxOf('ci'));
    expect(idxOf('init')).toBeLessThan(idxOf('parser'));
    expect(idxOf('parser')).toBeLessThan(idxOf('executor'));
    expect(idxOf('parser')).toBeLessThan(idxOf('validator'));
    expect(idxOf('executor')).toBeLessThan(idxOf('validator'));
  });
});
