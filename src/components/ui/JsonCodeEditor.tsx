import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Code2, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../../utils/cn';

interface JsonCodeEditorProps {
  value: string;
  onChange?: (nextValue: string) => void;
  readOnly?: boolean;
  height?: string;
  label?: string;
}

/**
 * Dual-Engine JSON Editor (FEATURE 3)
 * Supports Monaco Editor with a fast, reliable textarea code editor fallback.
 */
export const JsonCodeEditor: React.FC<JsonCodeEditorProps> = ({
  value,
  onChange,
  readOnly = false,
  height = '280px',
  label = 'JSON Payload',
}) => {
  const [editorMode, setEditorMode] = useState<'fallback' | 'monaco'>('fallback');

  let isJsonValid = true;
  try {
    if (value.trim()) {
      JSON.parse(value);
    }
  } catch {
    isJsonValid = false;
  }

  const handleFormatJson = () => {
    if (!onChange) return;
    try {
      const parsed = JSON.parse(value);
      onChange(JSON.stringify(parsed, null, 2));
    } catch {
      // Keep current text if invalid JSON
    }
  };

  return (
    <div className="rounded-xl bg-slate-950 border border-slate-800/90 overflow-hidden">
      {/* Editor Toolbar */}
      <div className="px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <Code2 className="w-3.5 h-3.5 text-indigo-400" />
          <span className="font-semibold text-slate-200">{label}</span>
          {isJsonValid ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              <CheckCircle2 className="w-3 h-3" /> Valid JSON
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
              <AlertCircle className="w-3 h-3" /> Syntax Error
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!readOnly && onChange && (
            <button
              type="button"
              onClick={handleFormatJson}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition-colors"
            >
              <Sparkles className="w-3 h-3 text-cyan-400" />
              Prettify
            </button>
          )}

          <div className="inline-flex rounded-lg bg-slate-950 p-0.5 border border-slate-800 text-[11px]">
            <button
              type="button"
              onClick={() => setEditorMode('fallback')}
              className={cn(
                'px-2 py-0.5 rounded-md font-mono transition-colors',
                editorMode === 'fallback'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              Code Textarea
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('monaco')}
              className={cn(
                'px-2 py-0.5 rounded-md font-mono transition-colors',
                editorMode === 'monaco'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              Monaco Editor
            </button>
          </div>
        </div>
      </div>

      {/* Editor Body */}
      {editorMode === 'monaco' ? (
        <div style={{ height }}>
          <Editor
            height="100%"
            defaultLanguage="json"
            theme="vs-dark"
            value={value}
            onChange={(val) => onChange?.(val ?? '')}
            options={{
              readOnly,
              minimap: { enabled: false },
              fontSize: 12,
              fontFamily: 'JetBrains Mono, monospace',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 12, bottom: 12 },
            }}
            loading={
              <div className="p-4 text-xs font-mono text-slate-400">
                Initializing Monaco JSON Worker (Switch to &ldquo;Code Textarea&rdquo; if offline)...
              </div>
            }
          />
        </div>
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          readOnly={readOnly}
          spellCheck={false}
          style={{ height }}
          className={cn(
            'w-full p-4 bg-slate-950 text-cyan-100 font-mono text-xs leading-relaxed focus:outline-none resize-y',
            readOnly && 'text-emerald-200/95 cursor-default'
          )}
        />
      )}
    </div>
  );
};

