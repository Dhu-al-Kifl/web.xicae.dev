import { describe, it, expect, beforeEach } from 'vitest';
import { projectManager, STARTER_TEMPLATES } from '../src/engine/storage/projectManager';
import { vfs } from '../src/engine/state/vfs';
import { storage } from '../src/engine/storage/opfs';

describe('Sovereign Multi-File Project Workspaces', () => {
  beforeEach(async () => {
    // Reset projects
    const projs = projectManager.getProjects();
    for (const p of projs) {
      await projectManager.deleteProject(p.id);
    }
  });

  it('provides multi-file starter templates with inter-file communication', () => {
    const pyTemplate = STARTER_TEMPLATES.python;
    expect(pyTemplate).toBeDefined();
    expect(pyTemplate.files.some(f => f.name === 'main.py')).toBe(true);
    expect(pyTemplate.files.some(f => f.name === 'math_helper.py')).toBe(true);
    expect(pyTemplate.files.some(f => f.name === 'data.json')).toBe(true);

    const mainPy = pyTemplate.files.find(f => f.name === 'main.py')?.content || '';
    expect(mainPy).toContain("from math_helper import calculate_stats");
    expect(mainPy).toContain("open('data.json'");

    const webTemplate = STARTER_TEMPLATES.web;
    expect(webTemplate.files.some(f => f.name === 'index.html')).toBe(true);
    expect(webTemplate.files.some(f => f.name === 'style.css')).toBe(true);
    expect(webTemplate.files.some(f => f.name === 'app.js')).toBe(true);
  });

  it('creates an isolated project directory and registers it', async () => {
    const proj = await projectManager.createProject('Algorithm Lab', 'python');
    expect(proj.id).toContain('algorithm-lab');
    expect(proj.name).toBe('Algorithm Lab');
    expect(proj.template).toBe('python');

    const list = projectManager.getProjects();
    expect(list.some(p => p.id === proj.id)).toBe(true);

    // Verify files were written to storage under projects/${id}/
    const mainContent = await storage.readFile(`projects/${proj.id}/main.py`);
    expect(mainContent).toContain('calculate_stats');

    const helperContent = await storage.readFile(`projects/${proj.id}/math_helper.py`);
    expect(helperContent).toContain('def calculate_stats');
  });

  it('mounts project as isolated root directory in VFS', async () => {
    const proj = await projectManager.createProject('My Web App', 'web');

    // Init VFS with this project ID
    await vfs.init('html', '.html', '', proj.id);
    expect(vfs.getProjectId()).toBe(proj.id);

    const userFiles = vfs.getUserFiles();
    expect(userFiles.length).toBe(3);

    // Local file names are root-relative without project prefix
    const names = userFiles.map(f => f.name);
    expect(names).toContain('index.html');
    expect(names).toContain('style.css');
    expect(names).toContain('app.js');

    // Modifying a file in VFS saves to projects/${proj.id}/
    await vfs.createFile('extra.js', 'javascript', 'console.log("extra");');
    const savedInStorage = await storage.readFile(`projects/${proj.id}/extra.js`);
    expect(savedInStorage).toContain('extra');
  });

  it('deletes project and cleans up all storage files', async () => {
    const proj = await projectManager.createProject('Temp Project', 'cpp');
    expect(projectManager.getProjects().length).toBeGreaterThan(0);

    const deleted = await projectManager.deleteProject(proj.id);
    expect(deleted).toBe(true);
    expect(projectManager.getProjects().some(p => p.id === proj.id)).toBe(false);

    const mainFile = await storage.readFile(`projects/${proj.id}/main.cpp`);
    expect(mainFile).toBeNull();
  });
});
