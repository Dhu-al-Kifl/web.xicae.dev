import assert from 'node:assert';
import { unzipSync, strFromU8 } from 'fflate';
import { parseMarkdownToBlocks, parseImportedJson } from './src/scripts/workspace/markdownImporter.ts';
import { createWorkspaceBackupZip, exportPageToMarkdown } from './src/scripts/workspace/exportManager.ts';
import { PageHistoryStack } from './src/scripts/workspace/historyManager.ts';
import { parseDiagramEdges, renderDiagramSvg } from './src/scripts/editor/diagramRenderer.ts';
import { buildWorkspaceGraphSvg } from './src/scripts/workspace/graphModal.ts';

console.log('Testing Stylus Pro Modules (Import/Backup, History Undo/Redo, Diagrams, Graph)...');

const sampleMd = `# Architecture Notes

Intro paragraph here.

## Checklist
- [x] Ship subpath routing
- [ ] Verify backup zip

\`\`\`ts
console.log('hello');
\`\`\`

$$
E = mc^2
$$

| Tool | Status |
| --- | --- |
| Stylus | Ready |
`;

const parsed = parseMarkdownToBlocks(sampleMd, 'Fallback');
assert.strictEqual(parsed.title, 'Architecture Notes');
assert(parsed.blocks.some((b) => b.type === 'heading_2' && b.content === 'Checklist'));
assert(parsed.blocks.some((b) => b.type === 'todo' && b.properties?.checked === true));
assert(parsed.blocks.some((b) => b.type === 'code' && b.properties?.language === 'ts'));
assert(parsed.blocks.some((b) => b.type === 'math' && b.content === 'E = mc^2'));
assert(parsed.blocks.some((b) => b.type === 'table' && b.properties?.tableData?.length === 2));

const pageObj = {
  id: 'page_test',
  parentId: null,
  title: parsed.title,
  icon: '📄',
  blocks: parsed.blocks,
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

const zipBytes = createWorkspaceBackupZip([pageObj]);
const unzipped = unzipSync(zipBytes);
assert(unzipped['workspace.json'], 'workspace.json must exist in backup zip');
assert(unzipped['pages/Architecture_Notes.md'], 'markdown page must exist in backup zip');

const restored = parseImportedJson(strFromU8(unzipped['workspace.json']));
assert.strictEqual(restored.length, 1);
assert.strictEqual(restored[0].title, 'Architecture Notes');

const exportedMd = exportPageToMarkdown(restored[0]);
assert(exportedMd.includes('# Architecture Notes'));
assert(exportedMd.includes('| Tool | Status |'));

// 2. Test Undo / Redo Snapshot History Stack
const hist = new PageHistoryStack();
const v1 = { ...pageObj, blocks: [{ id: 'b1', type: 'paragraph', content: 'v1' }] };
const v2 = { ...pageObj, blocks: [{ id: 'b1', type: 'paragraph', content: 'v2' }] };
hist.push(v1);
assert.strictEqual(hist.status(v2.id).canUndo, true);
assert.strictEqual(hist.status(v2.id).canRedo, false);
const undone = hist.undo(v2);
assert.strictEqual(undone?.blocks[0].content, 'v1');
assert.strictEqual(hist.status(v2.id).canRedo, true);
assert(undone);
const redone = hist.redo(undone);
assert.strictEqual(redone?.blocks[0].content, 'v2');

// 3. Test Flow Diagram Parser & SVG Output + Export
const diag = parseDiagramEdges('Draft -> Review -> Ship\nReview --> Draft : Revise');
assert.deepStrictEqual(diag.nodes, ['Draft', 'Review', 'Ship']);
assert.strictEqual(diag.edges.length, 3);
const diagSvg = renderDiagramSvg('Draft -> Review -> Ship');
assert(diagSvg.includes('<svg') && diagSvg.includes('Draft') && diagSvg.includes('Ship'));

// 4. Test Workspace Page Graph SVG
const p2 = {
  id: 'page_2',
  parentId: 'page_test',
  title: 'Linked Spec',
  icon: '📐',
  blocks: [{ id: 'bx', type: 'paragraph', content: 'See [[Architecture Notes]]' }],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};
const graphSvg = buildWorkspaceGraphSvg([pageObj, p2], 'page_test');
assert(graphSvg.includes('<line') && graphSvg.includes('Linked Spec'));

console.log('All Stylus Pro assertions passed.');
