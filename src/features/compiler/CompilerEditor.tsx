import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { go } from '@codemirror/lang-go';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { php } from '@codemirror/lang-php';
import { python } from '@codemirror/lang-python';
import { rust } from '@codemirror/lang-rust';
import { redo, undo } from '@codemirror/commands';
import { RangeSet, type Extension, type Range } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  GutterMarker,
  gutterLineClass,
  keymap,
} from '@codemirror/view';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type Ref,
} from 'react';
import { useTheme } from '../../context/ThemeContext';
import type { CompilerLanguageId } from './types';

const errorLineDecoration = Decoration.line({ class: 'cm-error-line' });
const errorTextDecoration = Decoration.mark({ class: 'cm-error-text' });

class ErrorGutterMarker extends GutterMarker {
  elementClass = 'cm-error-gutter';
}

const errorGutterMarker = new ErrorGutterMarker();

function errorHighlightExtension(lines: number[]): Extension {
  const unique = [...new Set(lines)].filter((line) => Number.isInteger(line) && line > 0);
  return EditorView.decorations.compute(['doc'], (state) => {
    if (unique.length === 0) return Decoration.none;
    const ranges: Range<Decoration>[] = [];
    for (const lineNumber of unique) {
      if (lineNumber < 1 || lineNumber > state.doc.lines) continue;
      const line = state.doc.line(lineNumber);
      ranges.push(errorLineDecoration.range(line.from));
      if (line.from < line.to) ranges.push(errorTextDecoration.range(line.from, line.to));
    }
    return Decoration.set(ranges, true);
  });
}

function errorGutterExtension(lines: number[]): Extension {
  const unique = [...new Set(lines)].filter((line) => Number.isInteger(line) && line > 0);
  return gutterLineClass.compute(['doc'], (state) => {
    if (unique.length === 0) return RangeSet.empty;
    const ranges: Range<GutterMarker>[] = [];
    for (const lineNumber of unique) {
      if (lineNumber < 1 || lineNumber > state.doc.lines) continue;
      ranges.push(errorGutterMarker.range(state.doc.line(lineNumber).from));
    }
    return RangeSet.of(ranges, true);
  });
}

function languageExtension(id: CompilerLanguageId): Extension | null {
  switch (id) {
    case 'python':
      return python();
    case 'javascript':
      return javascript();
    case 'typescript':
      return javascript({ typescript: true });
    case 'java':
      return java();
    case 'c':
    case 'cpp':
    case 'csharp':
    case 'kotlin':
    case 'swift':
    case 'dart':
    case 'scala':
      return cpp();
    case 'go':
      return go();
    case 'rust':
      return rust();
    case 'php':
      return php();
    default:
      return null;
  }
}

export interface CompilerEditorHandle {
  focus: () => void;
  jumpToLine: (line: number, column?: number | null) => void;
  applyLineFix: (line: number, correctedLine: string) => boolean;
  applyFullCode: (code: string) => boolean;
  getValue: () => string;
  undo: () => boolean;
  redo: () => boolean;
}

interface CompilerEditorProps {
  value: string;
  languageId: CompilerLanguageId;
  errorLines: number[];
  onChange: (value: string) => void;
  onRun: () => void;
}

function CompilerEditorInner(
  { value, languageId, errorLines, onChange, onRun }: CompilerEditorProps,
  ref: Ref<CompilerEditorHandle>,
) {
  const { theme } = useTheme();
  const viewRef = useRef<EditorView | null>(null);
  const onRunRef = useRef(onRun);

  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);

  useImperativeHandle(ref, () => ({
    focus() {
      viewRef.current?.focus();
    },
    jumpToLine(line: number, column?: number | null) {
      const view = viewRef.current;
      if (!view) return;
      const safeLine = Math.min(Math.max(1, Math.trunc(line)), view.state.doc.lines);
      const target = view.state.doc.line(safeLine);
      const offset = Math.max(0, (column ?? 1) - 1);
      const position = Math.min(target.to, target.from + offset);
      view.dispatch({
        selection: { anchor: position },
        effects: EditorView.scrollIntoView(position, { y: 'center' }),
      });
      view.focus();
    },
    applyLineFix(line: number, correctedLine: string) {
      const view = viewRef.current;
      if (!view) return false;
      const safeLine = Math.min(Math.max(1, Math.trunc(line)), view.state.doc.lines);
      const target = view.state.doc.line(safeLine);
      view.dispatch({
        changes: { from: target.from, to: target.to, insert: correctedLine },
        selection: { anchor: target.from + correctedLine.length },
        effects: EditorView.scrollIntoView(target.from, { y: 'center' }),
      });
      view.focus();
      return true;
    },
    applyFullCode(code: string) {
      const view = viewRef.current;
      if (!view || !code.trim()) return false;
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: code },
        selection: { anchor: 0 },
      });
      view.focus();
      return true;
    },
    getValue() {
      return viewRef.current?.state.doc.toString() ?? '';
    },
    undo() {
      const view = viewRef.current;
      if (!view) return false;
      const applied = undo(view);
      view.focus();
      return applied;
    },
    redo() {
      const view = viewRef.current;
      if (!view) return false;
      const applied = redo(view);
      view.focus();
      return applied;
    },
  }));

  const runKeymap = useMemo(
    () =>
      keymap.of([
        {
          key: 'Mod-Enter',
          preventDefault: true,
          run: () => {
            onRunRef.current();
            return true;
          },
        },
      ]),
    [],
  );

  const extensions = useMemo(() => {
    const language = languageExtension(languageId);
    return [
      ...(language ? [language] : []),
      runKeymap,
      errorHighlightExtension(errorLines),
      errorGutterExtension(errorLines),
      EditorView.contentAttributes.of({
        'aria-label': 'Compiler code editor',
        spellcheck: 'false',
      }),
    ];
  }, [languageId, runKeymap, errorLines]);

  return (
    <div className="h-[420px] overflow-hidden rounded-xl border border-slate-200 sm:h-[500px] lg:h-[560px] dark:border-white/10">
      <CodeMirror
        value={value}
        height="100%"
        theme={theme === 'dark' ? 'dark' : 'light'}
        extensions={extensions}
        onChange={onChange}
        onCreateEditor={(view) => {
          viewRef.current = view;
        }}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: true,
          highlightActiveLineGutter: true,
          bracketMatching: true,
          closeBrackets: true,
          indentOnInput: true,
          autocompletion: false,
        }}
        indentWithTab
        placeholder="Write your program here, then press Run or Ctrl/Cmd+Enter…"
      />
    </div>
  );
}

export const CompilerEditor = forwardRef<CompilerEditorHandle, CompilerEditorProps>(
  CompilerEditorInner,
);
