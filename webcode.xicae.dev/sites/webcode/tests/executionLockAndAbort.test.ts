import { describe, it, expect, vi } from 'vitest';
import { workbenchStore } from '../src/engine/state/workbenchStore';
import { supervisor } from '../src/engine/workers/supervisor';
import { pythonRunner } from '../src/engine/workers/runners/pythonRunner';
import { jsRunner } from '../src/engine/workers/runners/jsRunner';

describe('Execution Concurrency Run-Lock & Hard-Kill Stop', () => {
  it('toggles execution status between idle and running and notifies subscribers', () => {
    const states: string[] = [];
    const unsubscribe = workbenchStore.subscribe((state) => {
      states.push(state.executionStatus);
    });

    expect(workbenchStore.getState().executionStatus).toBe('idle');

    workbenchStore.setExecutionStatus('running');
    expect(workbenchStore.getState().executionStatus).toBe('running');

    workbenchStore.setExecutionStatus('idle');
    expect(workbenchStore.getState().executionStatus).toBe('idle');

    unsubscribe();
    expect(states).toContain('running');
    expect(states).toContain('idle');
  });

  it('supervisor.abort resets workbench execution status and terminates active runners', () => {
    workbenchStore.setExecutionStatus('running');
    expect(workbenchStore.getState().executionStatus).toBe('running');

    const pySpy = vi.spyOn(pythonRunner, 'abort');
    const jsSpy = vi.spyOn(jsRunner, 'abort');

    supervisor.abort();

    expect(workbenchStore.getState().executionStatus).toBe('idle');
    expect(pySpy).toHaveBeenCalled();
    expect(jsSpy).toHaveBeenCalled();

    pySpy.mockRestore();
    jsSpy.mockRestore();
  });

  it('pythonRunner.abort terminates active task and resolves with Stop indication', () => {
    let resolvedResponse: any = null;
    (pythonRunner as any).activeResolver = (res: any) => {
      resolvedResponse = res;
    };
    (pythonRunner as any).activeId = 'test_abort_task';
    (pythonRunner as any).activeStartTime = performance.now();
    (pythonRunner as any).activeStdout = 'partial output';

    const termSpy = vi.spyOn(pythonRunner, 'terminate');
    const warmupSpy = vi.spyOn(pythonRunner, 'warmup');

    pythonRunner.abort();

    expect(termSpy).toHaveBeenCalled();
    expect(resolvedResponse).not.toBeNull();
    expect(resolvedResponse.id).toBe('test_abort_task');
    expect(resolvedResponse.success).toBe(false);
    expect(resolvedResponse.stderr).toContain('Execution terminated (Stop ■)');

    termSpy.mockRestore();
    warmupSpy.mockRestore();
  });

  it('jsRunner.abort terminates active task and resolves with Stop indication', () => {
    let resolvedResponse: any = null;
    (jsRunner as any).activeResolver = (res: any) => {
      resolvedResponse = res;
    };
    (jsRunner as any).activeId = 'test_abort_js';
    (jsRunner as any).activeStartTime = performance.now();
    (jsRunner as any).activeStdout = 'partial js output';

    jsRunner.abort();

    expect(resolvedResponse).not.toBeNull();
    expect(resolvedResponse.id).toBe('test_abort_js');
    expect(resolvedResponse.success).toBe(false);
    expect(resolvedResponse.stderr).toContain('Execution terminated (Stop ■)');
  });

  it('supervisor.warmup delegates to runtime warmup without throwing', () => {
    const warmupSpy = vi.spyOn(pythonRunner, 'warmup');
    supervisor.warmup('python');
    expect(warmupSpy).toHaveBeenCalled();
    warmupSpy.mockRestore();
  });
});
