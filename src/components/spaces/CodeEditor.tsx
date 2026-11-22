import { useReducedMotion } from "framer-motion";
import { Textarea } from "@/components/ui/textarea";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";

// Surfaces follow the shared Lemma paper/soft/line palette; distinct syntax and visible diagnostics in both appearances.
const defineThemes: BeforeMount = (monaco) => {
  monaco.editor.defineTheme("lemma-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "comment", foreground: "64748B", fontStyle: "italic" },
      { token: "keyword", foreground: "7C3AED" },
      { token: "string", foreground: "15803D" },
      { token: "number", foreground: "B45309" },
      { token: "type", foreground: "0F766E" },
      { token: "type.identifier", foreground: "0F766E" },
      { token: "identifier", foreground: "243247" },
      { token: "delimiter", foreground: "64748B" },
      { token: "operator", foreground: "0369A1" },
      { token: "regexp", foreground: "BE185D" },
      { token: "invalid", foreground: "B91C1C", fontStyle: "underline" },
    ],
    colors: {
      "editor.background": "#FFFFFF",
      "editor.foreground": "#243247",
      "editor.lineHighlightBackground": "#F7F7F5",
      "editorLineNumber.foreground": "#8A8984",
      "editorLineNumber.activeForeground": "#37352F",
      "editor.selectionBackground": "#DBEAFE",
      "editor.inactiveSelectionBackground": "#E8EDF4",
      "editorCursor.foreground": "#2563EB",
      "editorIndentGuide.background1": "#E6E6E3",
      "editorIndentGuide.activeBackground1": "#B5B4B0",
      "editorBracketMatch.background": "#DBEAFE",
      "editorBracketMatch.border": "#93C5FD",
      "editorError.foreground": "#DC2626",
      "editorWarning.foreground": "#B45309",
      "editorInfo.foreground": "#2563EB",
      "editorWidget.background": "#FFFFFF",
    },
  });
  monaco.editor.defineTheme("lemma-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "8293AD", fontStyle: "italic" },
      { token: "keyword", foreground: "C4B5FD" },
      { token: "string", foreground: "86EFAC" },
      { token: "number", foreground: "FDBA74" },
      { token: "type", foreground: "5EEAD4" },
      { token: "type.identifier", foreground: "5EEAD4" },
      { token: "identifier", foreground: "DCE5F3" },
      { token: "delimiter", foreground: "94A3B8" },
      { token: "operator", foreground: "7DD3FC" },
      { token: "regexp", foreground: "F9A8D4" },
      { token: "invalid", foreground: "FCA5A5", fontStyle: "underline" },
    ],
    colors: {
      "editor.background": "#242424",
      "editor.foreground": "#DCE5F3",
      "editor.lineHighlightBackground": "#2B2B2B",
      "editorLineNumber.foreground": "#8F8E89",
      "editorLineNumber.activeForeground": "#E6E6E4",
      "editor.selectionBackground": "#253F64",
      "editor.inactiveSelectionBackground": "#333A44",
      "editorCursor.foreground": "#93C5FD",
      "editorIndentGuide.background1": "#383838",
      "editorIndentGuide.activeBackground1": "#5A5A5A",
      "editorBracketMatch.background": "#253F64",
      "editorBracketMatch.border": "#607EAB",
      "editorError.foreground": "#F87171",
      "editorWarning.foreground": "#FDBA74",
      "editorInfo.foreground": "#93C5FD",
      "editorWidget.background": "#2B2B2B",
    },
  });
};

export type CodeEditorHandle = { find: () => void; format: () => void; toggleWrap: () => void };

const CodeEditor = forwardRef<
  CodeEditorHandle,
  {
    value: string;
    language: string;
    dark: boolean;
    onChange: (v: string) => void;
    onRun: () => void;
    onReady: (ready: boolean) => void;
  }
>(function CodeEditor({ value, language, dark, onChange, onRun, onReady }, ref) {
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const [wrapped, setWrapped] = useState(false);
  const runRef = useRef(onRun);
  runRef.current = onRun;
  useEffect(
    () => () => {
      editorRef.current = null;
      onReady(false);
    },
    [onReady],
  );
  useImperativeHandle(
    ref,
    () => ({
      find: () => {
        editorRef.current?.focus();
        void editorRef.current?.getAction("actions.find")?.run();
      },
      format: () => {
        editorRef.current?.focus();
        void editorRef.current?.getAction("editor.action.formatDocument")?.run();
      },
      toggleWrap: () => {
        editorRef.current?.focus();
        setWrapped((value) => !value);
      },
    }),
    [],
  );
  const reducedMotion = useReducedMotion();
  return (
    <Editor
      className="code-host"
      value={value}
      language={language}
      theme={dark ? "lemma-dark" : "lemma-light"}
      beforeMount={defineThemes}
      onMount={(editor, monaco) => {
        editorRef.current = editor;
        const wrapping = editor.onDidChangeConfiguration((event) => {
          if (event.hasChanged(monaco.editor.EditorOption.wordWrap))
            setWrapped(editor.getOption(monaco.editor.EditorOption.wordWrap) !== "off");
        });
        editor.onDidDispose(() => wrapping.dispose());
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current());
        editor.addAction({
          id: "lemma.toggleWordWrap",
          label: "Toggle word wrap",
          keybindings: [monaco.KeyMod.Alt | monaco.KeyCode.KeyZ],
          run: () => setWrapped((value) => !value),
        });
        onReady(true);
      }}
      onChange={(v) => onChange(v ?? "")}
      loading={
        <div className="code-editor-fallback">
          <p className="space-hint">Loading enhanced editor… You can keep writing below.</p>
          <Textarea
            aria-label="Code source"
            className="code-area"
            spellCheck={false}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                onRun();
              }
            }}
          />
        </div>
      }
      options={{
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
        fontSize: 13.5,
        lineHeight: 22,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 14 },
        renderLineHighlight: "line",
        tabSize: 2,
        automaticLayout: true,
        wordWrap: wrapped ? "on" : "off",
        ariaLabel: "Code editor",
        fontLigatures: true,
        folding: true,
        showFoldingControls: "mouseover",
        guides: { bracketPairs: true, indentation: true },
        renderValidationDecorations: "on",
        smoothScrolling: !reducedMotion,
        cursorBlinking: reducedMotion ? "solid" : "smooth",
        bracketPairColorization: { enabled: true },
        overviewRulerLanes: 0,
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
      }}
    />
  );
});
export default CodeEditor;
