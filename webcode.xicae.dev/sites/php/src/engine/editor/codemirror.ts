import { EditorState, Compartment } from '@codemirror/state';
import { 
  EditorView, 
  lineNumbers, 
  highlightActiveLine, 
  highlightActiveLineGutter,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor
} from '@codemirror/view';
import { history, undo, redo } from '@codemirror/commands';
import { bracketMatching, foldGutter, indentOnInput, indentUnit } from '@codemirror/language';
import { closeBrackets, autocompletion } from '@codemirror/autocomplete';
import { highlightSelectionMatches, openSearchPanel } from '@codemirror/search';
import { linter, lintGutter, type Diagnostic } from '@codemirror/lint';
import { getEditorThemeExtension } from './theme';
import { getLanguageExtension } from './editorLanguages';
import { createEditorKeymap } from './editorKeymaps';

import LspWorker from '../workers/lsp.worker?worker';
import { formatDocument as runFormatDocument } from '../ui/formatter';

export interface CustomizeOptions {
  fontSize?: number;
  tabSize?: number;
  wordWrap?: boolean;
  lineNumbers?: boolean;
  foldGutter?: boolean;
  activeLine?: boolean;
  autoBrackets?: boolean;
  themeId?: string;
  isDark?: boolean;
}

interface PendingLint {
  resolve: (diagnostics: Diagnostic[]) => void;
  timeoutId: any;
}

export class CodeEditorManager {
  public view: EditorView | null = null;
  private languageCompartment = new Compartment();
  private themeCompartment = new Compartment();
  private wrapCompartment = new Compartment();
  private fontSizeCompartment = new Compartment();
  private lineNumbersCompartment = new Compartment();
  private foldCompartment = new Compartment();
  private activeLineCompartment = new Compartment();
  private bracketsCompartment = new Compartment();
  private tabSizeCompartment = new Compartment();
  private isWrapped: boolean = true;
  private onCodeChange?: (code: string) => void;
  private lspWorker: Worker | null = null;
  private currentLangId: string = 'python';
  private cursorPosElem: HTMLElement | null = null;
  private pendingLintRequests = new Map<string, PendingLint>();
  private lintReqCounter: number = 0;

  init(
    parent: HTMLElement,
    initialCode: string = '',
    initialLang: string = 'python',
    onChange?: (code: string) => void,
    isDark: boolean = true,
    themeId?: string
  ): EditorView {
    if (this.view) {
      try { this.view.destroy(); } catch {}
      this.view = null;
    }

    this.onCodeChange = onChange;
    this.currentLangId = initialLang;
    this.cursorPosElem = document.getElementById('status-cursor-pos');

    if (!this.lspWorker) {
      this.lspWorker = new LspWorker();
      this.lspWorker.onmessage = (e: MessageEvent) => {
        const { id, diagnostics = [] } = e.data;
        const pending = this.pendingLintRequests.get(id);
        if (pending) {
          clearTimeout(pending.timeoutId);
          this.pendingLintRequests.delete(id);
          pending.resolve(diagnostics);
        }
      };
    }

    const langExtension = getLanguageExtension(initialLang);

    const lspLinter = linter((view) => {
      return new Promise<Diagnostic[]>((resolve) => {
        if (!this.lspWorker) return resolve([]);
        const reqId = (++this.lintReqCounter).toString();
        const code = view.state.doc.toString();
        
        const timeoutId = setTimeout(() => {
          this.pendingLintRequests.delete(reqId);
          resolve([]);
        }, 2500);

        this.pendingLintRequests.set(reqId, {
          resolve: (diagnostics) => {
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('webcode:diagnostics-updated', {
                detail: { diagnostics, code }
              }));
            }
            resolve(diagnostics);
          },
          timeoutId
        });

        this.lspWorker.postMessage({
          id: reqId,
          code,
          language: this.currentLangId
        });
      });
    }, { delay: 350 });

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged && this.onCodeChange) {
        this.onCodeChange(update.state.doc.toString());
      }
      if (update.selectionSet || update.docChanged) {
        const head = update.state.selection.main.head;
        const line = update.state.doc.lineAt(head);
        const col = head - line.from + 1;
        if (!this.cursorPosElem) {
          this.cursorPosElem = document.getElementById('status-cursor-pos');
        }
        if (this.cursorPosElem) {
          const posText = `Ln ${line.number}, Col ${col}`;
          if (this.cursorPosElem.textContent !== posText) {
            this.cursorPosElem.textContent = posText;
          }
        }
      }
    });

    const state = EditorState.create({
      doc: initialCode,
      extensions: [
        this.lineNumbersCompartment.of(lineNumbers()),
        lintGutter(),
        this.activeLineCompartment.of([highlightActiveLineGutter(), highlightActiveLine()]),
        history(),
        this.foldCompartment.of(foldGutter()),
        indentOnInput(),
        bracketMatching(),
        this.bracketsCompartment.of(closeBrackets()),
        this.tabSizeCompartment.of([EditorState.tabSize.of(4), indentUnit.of('    ')]),
        this.fontSizeCompartment.of(EditorView.theme({ '&': { fontSize: '13px' } })),
        autocompletion({ activateOnTyping: true, maxRenderedOptions: 30 }),
        drawSelection(),
        dropCursor(),
        rectangularSelection(),
        crosshairCursor(),
        highlightSelectionMatches(),
        lspLinter,
        this.wrapCompartment.of(EditorView.lineWrapping),
        this.languageCompartment.of(langExtension),
        this.themeCompartment.of(getEditorThemeExtension(isDark, themeId)),
        updateListener,
        createEditorKeymap(() => this.toggleWordWrap())
      ]
    });

    this.view = new EditorView({
      state,
      parent
    });

    return this.view;
  }

  applyCustomizeOptions(opts: CustomizeOptions) {
    if (!this.view) return;
    const effects: any[] = [];
    if (typeof opts.fontSize === 'number') {
      effects.push(this.fontSizeCompartment.reconfigure(
        EditorView.theme({ '&': { fontSize: `${opts.fontSize}px` } })
      ));
    }
    if (typeof opts.tabSize === 'number') {
      const sz = opts.tabSize === 2 ? 2 : 4;
      effects.push(this.tabSizeCompartment.reconfigure([
        EditorState.tabSize.of(sz),
        indentUnit.of(' '.repeat(sz))
      ]));
    }
    if (typeof opts.wordWrap === 'boolean') {
      this.isWrapped = opts.wordWrap;
      effects.push(this.wrapCompartment.reconfigure(opts.wordWrap ? EditorView.lineWrapping : []));
    }
    if (typeof opts.lineNumbers === 'boolean') {
      effects.push(this.lineNumbersCompartment.reconfigure(opts.lineNumbers ? lineNumbers() : []));
    }
    if (typeof opts.foldGutter === 'boolean') {
      effects.push(this.foldCompartment.reconfigure(opts.foldGutter ? foldGutter() : []));
    }
    if (typeof opts.activeLine === 'boolean') {
      effects.push(this.activeLineCompartment.reconfigure(
        opts.activeLine ? [highlightActiveLineGutter(), highlightActiveLine()] : []
      ));
    }
    if (typeof opts.autoBrackets === 'boolean') {
      effects.push(this.bracketsCompartment.reconfigure(opts.autoBrackets ? closeBrackets() : []));
    }
    if (opts.themeId !== undefined) {
      const dark = opts.themeId === 'paper-light' ? false : (opts.isDark ?? true);
      effects.push(this.themeCompartment.reconfigure(getEditorThemeExtension(dark, opts.themeId)));
    }
    if (effects.length > 0) {
      this.view.dispatch({ effects });
    }
  }

  toggleWordWrap(): boolean {
    if (!this.view) return this.isWrapped;
    this.isWrapped = !this.isWrapped;
    this.view.dispatch({
      effects: this.wrapCompartment.reconfigure(this.isWrapped ? EditorView.lineWrapping : [])
    });
    return this.isWrapped;
  }

  openSearch() {
    if (this.view) openSearchPanel(this.view);
  }

  goToLine(lineNumber: number, colNumber: number = 1) {
    if (!this.view) return;
    const doc = this.view.state.doc;
    const targetLine = Math.min(Math.max(1, lineNumber), doc.lines);
    const line = doc.line(targetLine);
    const targetPos = Math.min(line.from + Math.max(0, colNumber - 1), line.to);
    this.view.dispatch({
      selection: { anchor: targetPos },
      scrollIntoView: true
    });
    this.view.focus();
  }

  setLanguage(lang: string) {
    if (!this.view) return;
    this.currentLangId = lang;
    const ext = getLanguageExtension(lang);
    this.view.dispatch({
      effects: this.languageCompartment.reconfigure(ext)
    });
  }

  setTheme(isDark: boolean, themeId?: string) {
    if (!this.view) return;
    this.view.dispatch({
      effects: this.themeCompartment.reconfigure(getEditorThemeExtension(isDark, themeId))
    });
  }

  getCode(): string {
    return this.view ? this.view.state.doc.toString() : '';
  }

  setCode(code: string) {
    if (!this.view) return;
    this.view.dispatch({
      changes: { from: 0, to: this.view.state.doc.length, insert: code }
    });
  }

  async formatDocument() {
    if (!this.view) return;
    const currentCode = this.getCode();
    const formatted = await runFormatDocument(currentCode, this.currentLangId);
    if (formatted !== currentCode) {
      this.setCode(formatted);
    }
  }

  insertText(text: string) {
    if (!this.view) return;
    const { from, to } = this.view.state.selection.main;
    if (from !== to && text !== '\t') {
      const selected = this.view.state.sliceDoc(from, to);
      const bracketPairs: Record<string, [string, string]> = {
        '{': ['{', '}'], '}': ['{', '}'],
        '(': ['(', ')'], ')': ['(', ')'],
        '[': ['[', ']'], ']': ['[', ']'],
        '<': ['<', '>'], '>': ['<', '>']
      };
      const [open, close] = bracketPairs[text] || [text, text];
      const wrapped = open + selected + close;
      this.view.dispatch({
        changes: { from, to, insert: wrapped },
        selection: { anchor: from + open.length, head: from + open.length + selected.length },
        scrollIntoView: true
      });
      this.view.focus();
      return;
    }
    this.view.dispatch({
      changes: { from, to, insert: text },
      selection: { anchor: from + text.length },
      scrollIntoView: true
    });
    this.view.focus();
  }

  undo(): boolean {
    if (!this.view) return false;
    const res = undo(this.view);
    this.view.focus();
    return res;
  }

  redo(): boolean {
    if (!this.view) return false;
    const res = redo(this.view);
    this.view.focus();
    return res;
  }

  insertSymbol(symbol: string) {
    this.insertText(symbol);
  }

  destroy() {
    this.pendingLintRequests.forEach((p) => clearTimeout(p.timeoutId));
    this.pendingLintRequests.clear();
    if (this.lspWorker) {
      try { this.lspWorker.terminate(); } catch {}
      this.lspWorker = null;
    }
    if (this.view) {
      this.view.destroy();
      this.view = null;
    }
  }
}
