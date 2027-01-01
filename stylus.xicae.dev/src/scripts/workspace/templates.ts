import type { Page, Block } from '../../types/workspace';
import { createId } from '../storage/defaultData';
import { createDefaultDatabase } from '../editor/database/defaultDatabase';

export interface WorkspaceTemplate {
  id: string;
  title: string;
  desc: string;
  icon: string;
  coverColor?: string;
  category: string;
  buildBlocks: () => Block[];
}

export const WORKSPACE_TEMPLATES: WorkspaceTemplate[] = [
  {
    id: 'rfc',
    title: 'Engineering RFC',
    desc: 'Propose system architecture, design tradeoffs, and technical specifications.',
    icon: '📐',
    coverColor: '#1e293b',
    category: 'Engineering',
    buildBlocks: () => [
      {
        id: createId(),
        type: 'callout',
        content: 'Status: Proposed | Author: Engineering Team | Target Release: v1.1.0',
        properties: { icon: '💡' },
      },
      { id: createId(), type: 'heading_2', content: '1. Problem Statement' },
      { id: createId(), type: 'paragraph', content: 'Describe the concrete engineering challenge, user pain point, or performance bottleneck being solved.' },
      { id: createId(), type: 'heading_2', content: '2. Proposed Architecture & Design' },
      {
        id: createId(),
        type: 'code',
        content: '// System Architecture Interface\ninterface StorageEngine {\n  readBlock(id: string): Promise<Block>;\n  writeBlock(block: Block): Promise<void>;\n}',
        properties: { language: 'typescript' },
      },
      { id: createId(), type: 'heading_2', content: '3. Technical Alternatives & Tradeoffs' },
      { id: createId(), type: 'bullet_list', content: 'Approach A: High throughput, requires extra client memory.' },
      { id: createId(), type: 'bullet_list', content: 'Approach B: Zero overhead, slight I/O latency on initialization.' },
      { id: createId(), type: 'heading_2', content: '4. Implementation Plan' },
      { id: createId(), type: 'todo', content: 'Draft low-level API contracts', properties: { checked: true } },
      { id: createId(), type: 'todo', content: 'Write end-to-end integration tests', properties: { checked: false } },
      { id: createId(), type: 'todo', content: 'Benchmark memory profile and CWV', properties: { checked: false } },
    ],
  },
  {
    id: 'taskboard',
    title: 'Daily Taskboard',
    desc: 'Sprint management with interactive Kanban swimlanes and task tracking.',
    icon: '📋',
    coverColor: '#064e3b',
    category: 'Productivity',
    buildBlocks: () => [
      {
        id: createId(),
        type: 'callout',
        content: 'Sprint Goals: Ship v1.0.0 milestones with zero tech debt.',
        properties: { icon: '🎯' },
      },
      {
        id: createId(),
        type: 'database',
        content: '',
        properties: {
          databaseData: createDefaultDatabase('kanban'),
        },
      },
    ],
  },
  {
    id: 'meeting',
    title: 'Meeting Notes',
    desc: 'Clean agenda, real-time discussion notes, and action items with owners.',
    icon: '👥',
    coverColor: '#0f2744',
    category: 'Team',
    buildBlocks: () => [
      {
        id: createId(),
        type: 'callout',
        content: `Date: ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} | Attendees: Product, Design, Engineering`,
        properties: { icon: '🗓️' },
      },
      { id: createId(), type: 'heading_2', content: 'Agenda & Discussion' },
      { id: createId(), type: 'bullet_list', content: 'Review quarterly performance and customer feedback.' },
      { id: createId(), type: 'bullet_list', content: 'Finalize interface ergonomics for mobile viewports.' },
      { id: createId(), type: 'bullet_list', content: 'Verify zero external network dependencies.' },
      { id: createId(), type: 'heading_2', content: 'Action Items' },
      { id: createId(), type: 'todo', content: 'Audit mobile tap targets (min 44px)', properties: { checked: true } },
      { id: createId(), type: 'todo', content: 'Optimize asset bundles for Cloudflare Edge delivery', properties: { checked: false } },
      { id: createId(), type: 'todo', content: 'Deploy production release tag', properties: { checked: false } },
    ],
  },
  {
    id: 'research',
    title: 'Research Tracker',
    desc: 'Capture hypotheses, reference literature, and quantitative benchmark tables.',
    icon: '🔬',
    coverColor: '#451a03',
    category: 'Knowledge',
    buildBlocks: () => [
      {
        id: createId(),
        type: 'callout',
        content: 'Goal: Measure layout stability and interaction timing across mobile viewports.',
        properties: { icon: '💡' },
      },
      { id: createId(), type: 'heading_2', content: 'Key Reference Notes' },
      { id: createId(), type: 'bullet_list', content: 'Export research blocks directly to Markdown or JSON.' },
      { id: createId(), type: 'bullet_list', content: 'DOM mutation minimization maintains 60fps interaction velocity.' },
      { id: createId(), type: 'heading_2', content: 'Benchmark Metrics' },
      {
        id: createId(),
        type: 'database',
        content: '',
        properties: {
          databaseData: {
            currentView: 'table',
            columns: [
              { id: 'col_metric', name: 'Metric', type: 'title' },
              {
                id: 'col_status',
                name: 'Status',
                type: 'status',
                options: [
                  { id: 'verified', label: 'Verified', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
                  { id: 'testing', label: 'Testing', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
                ],
              },
              { id: 'col_target', name: 'Target Value', type: 'text' },
              { id: 'col_measured', name: 'Measured Value', type: 'text' },
            ],
            rows: [
              { id: createId(), col_metric: 'Cold Boot Time', col_status: 'verified', col_target: '< 50ms', col_measured: '28ms' },
              { id: createId(), col_metric: 'Bundle Size (Gzip)', col_status: 'verified', col_target: '< 100KB', col_measured: '64KB' },
              { id: createId(), col_metric: 'Input Latency (INP)', col_status: 'verified', col_target: '< 16ms', col_measured: '8ms' },
            ],
          },
        },
      },
      { id: createId(), type: 'heading_2', content: 'Conclusions' },
      { id: createId(), type: 'quote', content: 'Measure baseline performance before shipping UI updates.' },
    ],
  },
];

export function createPageFromTemplate(templateId: string, parentId: string | null = null): Page {
  const tpl = WORKSPACE_TEMPLATES.find((t) => t.id === templateId) || WORKSPACE_TEMPLATES[0];
  const now = Date.now();
  return {
    id: 'page_' + Math.random().toString(36).substring(2, 9),
    parentId,
    title: tpl.title,
    icon: tpl.icon,
    coverColor: tpl.coverColor,
    blocks: tpl.buildBlocks(),
    createdAt: now,
    updatedAt: now,
    isFavorite: false,
  };
}
