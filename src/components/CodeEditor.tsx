import { useRef, type KeyboardEvent } from 'react';

/**
 * Lightweight code editor: line numbers, Tab = 4 spaces, auto-indent on Enter,
 * and Ctrl/Cmd+Enter to run.
 */
export function CodeEditor({
  value,
  onChange,
  onRun,
  language,
  minRows = 8,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  language: 'sql' | 'python' | 'typescript';
  minRows?: number;
  label: string;
}) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const lines = Math.max(value.split('\n').length, minRows);

  const insert = (text: string, selStart: number, selEnd: number, cursorOffset = text.length) => {
    const next = value.slice(0, selStart) + text + value.slice(selEnd);
    onChange(next);
    requestAnimationFrame(() => {
      if (ta.current) ta.current.selectionStart = ta.current.selectionEnd = selStart + cursorOffset;
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const { selectionStart: s, selectionEnd: en } = el;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      insert(language === 'typescript' ? '  ' : '    ', s, en);
      return;
    }
    if (e.key === 'Enter' && language === 'typescript') {
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      const line = value.slice(lineStart, s);
      const indent = (line.match(/^\s*/) || [''])[0];
      const extra = /[{([]\s*$/.test(line) ? '  ' : '';
      e.preventDefault();
      insert('\n' + indent + extra, s, en);
      return;
    }
    if (e.key === 'Enter' && language === 'python') {
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      const line = value.slice(lineStart, s);
      const indent = (line.match(/^\s*/) || [''])[0];
      const extra = /:\s*$/.test(line) ? '    ' : '';
      e.preventDefault();
      insert('\n' + indent + extra, s, en);
    }
  };

  return (
    <div className="flex overflow-hidden rounded-xl border border-slate-700/70 bg-[#0a0e1c] focus-within:border-violet-500/70">
      <div ref={gutter} className="select-none overflow-hidden border-r border-slate-800 bg-slate-900/60 px-2 py-3 text-right font-mono text-xs leading-6 text-slate-600" aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <textarea
        ref={ta}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onScroll={(e) => {
          if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
        }}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label={label}
        rows={lines}
        className="code-editor min-h-[10rem] w-full resize-y whitespace-pre bg-transparent px-3 py-3 font-mono text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-600"
        placeholder={language === 'sql' ? '-- Type your SQL query here, e.g. SELECT * FROM employees;' : language === 'typescript' ? "// Type your Playwright test here, e.g. test('...', async ({ page }) => { ... });" : '# Type your Python code here'}
      />
    </div>
  );
}
