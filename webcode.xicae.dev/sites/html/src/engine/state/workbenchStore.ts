/**
 * Workbench Reactive State Store
 * Manages drawer tools, top menu, workspace mode (ide/cells), zen mode, and execution status.
 * Strictly < 100 lines.
 */

export type ToolName = 'terminal' | 'explorer' | 'settings';
export type ExecutionStatus = 'idle' | 'running';
export type WorkspaceMode = 'ide' | 'cells';

export interface WorkbenchState {
  executionStatus: ExecutionStatus;
  isDrawerOpen: boolean;
  activeTool: ToolName | null;
  activeSubTab: string | null;
  isTopMenuOpen: boolean;
  isZen: boolean;
  mode: WorkspaceMode;
}

function getInitialMode(): WorkspaceMode {
  return 'cells';
}

class WorkbenchStore {
  private state: WorkbenchState = {
    executionStatus: 'idle',
    isDrawerOpen: false,
    activeTool: null,
    activeSubTab: null,
    isTopMenuOpen: false,
    isZen: false,
    mode: getInitialMode(),
  };

  private listeners = new Set<(state: WorkbenchState) => void>();

  getState(): WorkbenchState {
    return { ...this.state };
  }

  subscribe(listener: (state: WorkbenchState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const s = this.getState();
    this.listeners.forEach((fn) => fn(s));
  }

  setMode(mode: WorkspaceMode) {
    if (this.state.mode === mode) return;
    this.state.mode = mode;
    try { localStorage.setItem('webcode_workspace_mode', mode); } catch {}
    this.notify();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('webcode:mode-changed', { detail: { mode } }));
    }
  }

  toggleMode(): WorkspaceMode {
    const next: WorkspaceMode = this.state.mode === 'ide' ? 'cells' : 'ide';
    this.setMode(next);
    return next;
  }

  setTopMenu(open: boolean) {
    this.state.isTopMenuOpen = open;
    this.notify();
  }

  openTool(tool: ToolName, subTab?: string) {
    this.state.isDrawerOpen = true;
    this.state.activeTool = tool;
    if (subTab) this.state.activeSubTab = subTab;
    this.notify();
  }

  toggleTool(tool: ToolName) {
    if (this.state.isDrawerOpen && this.state.activeTool === tool) {
      this.closeDrawer();
    } else {
      this.openTool(tool);
    }
  }

  closeDrawer() {
    this.state.isDrawerOpen = false;
    this.state.activeTool = null;
    this.state.activeSubTab = null;
    this.notify();
  }

  toggleZen() {
    this.state.isZen = !this.state.isZen;
    this.notify();
  }

  setExecutionStatus(status: ExecutionStatus) {
    this.state.executionStatus = status;
    this.notify();
  }
}

export const workbenchStore = new WorkbenchStore();
