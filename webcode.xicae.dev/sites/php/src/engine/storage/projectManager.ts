/**
 * WebCode Project Workspace Manager
 * Manages isolated multi-file project directories, metadata registry, and storage.
 * Client-side execution (OPFS / IndexedDB / SafeStorage). Zero cloud compute.
 * Strictly < 180 lines rule.
 */
import { safeStorage } from './safeStorage';
import { storage } from './opfs';
import { get, set } from 'idb-keyval';
import JSZip from 'jszip';
import { STARTER_TEMPLATES } from './starterTemplates';

export { STARTER_TEMPLATES };

export interface ProjectMetadata {
  id: string;
  name: string;
  template: string;
  description: string;
  createdAt: number;
  updatedAt: number;
}

const REGISTRY_STORAGE_KEY = 'webcode_projects_registry';
const ACTIVE_PROJECT_KEY = 'webcode_active_project';

export class ProjectManager {
  private projects: ProjectMetadata[] = [];

  constructor() {
    this.loadRegistry();
  }

  private loadRegistry(): void {
    const raw = safeStorage.getItem(REGISTRY_STORAGE_KEY);
    try {
      this.projects = raw ? JSON.parse(raw) : [];
    } catch {
      this.projects = [];
    }
  }

  private saveRegistry(): void {
    const serialized = JSON.stringify(this.projects);
    safeStorage.setItem(REGISTRY_STORAGE_KEY, serialized);
    if (typeof indexedDB !== 'undefined') {
      set(REGISTRY_STORAGE_KEY, serialized).catch(() => {});
    }
  }

  private ensureDefaultProject(): void {
    if (!this.projects.some(p => p.id === 'default')) {
      const defaultProj: ProjectMetadata = {
        id: 'default',
        name: 'default',
        template: 'blank',
        description: 'Default project',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      this.projects.unshift(defaultProj);
      this.saveRegistry();
    }
  }

  public getProjects(): ProjectMetadata[] {
    this.loadRegistry();
    this.ensureDefaultProject();
    return [...this.projects].sort((a, b) => {
      if (a.id === 'default') return -1;
      if (b.id === 'default') return 1;
      return b.updatedAt - a.updatedAt;
    });
  }

  public getActiveProjectId(): string {
    return safeStorage.getItem(ACTIVE_PROJECT_KEY) || 'default';
  }

  public getActiveProject(): ProjectMetadata {
    const id = this.getActiveProjectId();
    const list = this.getProjects();
    return list.find(p => p.id === id) || list[0];
  }

  public setActiveProjectId(id: string): void {
    safeStorage.setItem(ACTIVE_PROJECT_KEY, id || 'default');
  }

  public async createProject(
    name: string,
    template: string = 'blank'
  ): Promise<ProjectMetadata> {
    this.loadRegistry();
    this.ensureDefaultProject();
    const cleanName = name.trim() || 'Untitled Project';
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `proj-${Date.now()}`;
    const id = `${slug}-${Math.random().toString(36).substring(2, 6)}`;

    const templateData = STARTER_TEMPLATES[template] || STARTER_TEMPLATES.blank;
    const now = Date.now();

    // Populate initial files at project root (projects/${id}/ mapped as / inside VFS)
    for (const file of templateData.files) {
      await storage.saveFile(`projects/${id}/${file.name}`, file.content);
    }

    const metadata: ProjectMetadata = {
      id,
      name: cleanName,
      template,
      description: templateData.description,
      createdAt: now,
      updatedAt: now
    };

    this.projects.unshift(metadata);
    this.saveRegistry();
    this.setActiveProjectId(id);
    return metadata;
  }

  public async deleteProject(id: string): Promise<boolean> {
    if (!id || id === 'default' || id === 'webcode') return false;
    this.loadRegistry();
    const idx = this.projects.findIndex(p => p.id === id);
    if (idx === -1) return false;

    // Delete all project files from storage
    const allFiles = await storage.listFiles();
    const prefix = `projects/${id}/`;
    for (const path of allFiles) {
      if (path.startsWith(prefix)) {
        await storage.deleteFile(path);
      }
    }

    this.projects.splice(idx, 1);
    this.saveRegistry();

    if (this.getActiveProjectId() === id) {
      this.setActiveProjectId(this.projects[0]?.id || 'default');
    }
    return true;
  }

  public async exportProjectZip(id: string): Promise<Blob> {
    const ROOT_IDS = new Set([
      'default', 'webcode', 'bash', 'c', 'cpp', 'go', 'html', 'javascript',
      'lua', 'markdown', 'php', 'python', 'ruby', 'rust', 'sqlite', 'typescript'
    ]);
    const allFiles = await storage.listFiles();
    const isRoot = ROOT_IDS.has(id);
    const prefix = isRoot ? '' : `projects/${id}/`;
    const zip = new JSZip();

    let count = 0;
    for (const path of allFiles) {
      if (isRoot) {
        if (path.startsWith('projects/')) continue;
        const content = await storage.readFile(path);
        if (content !== null) {
          zip.file(path, content);
          count++;
        }
      } else if (path.startsWith(prefix)) {
        const localName = path.slice(prefix.length);
        const content = await storage.readFile(path);
        if (content !== null && localName) {
          zip.file(localName, content);
          count++;
        }
      }
    }

    if (count === 0) {
      zip.file('README.txt', 'WebCode Empty Project');
    }

    return await zip.generateAsync({ type: 'blob' });
  }
}

export const projectManager = new ProjectManager();
