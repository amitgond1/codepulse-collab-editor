import Editor from "@monaco-editor/react";

const EditorPanel = ({ value, language, onChange, theme }) => {
  return (
    <div className="relative h-[calc(100vh-170px)] overflow-hidden rounded-2xl border border-white/60 shadow-panel dark:border-slate-700/70">
      <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent dark:from-slate-700/10" />
      <Editor
        height="100%"
        language={language}
        value={value}
        onChange={(nextValue) => onChange(nextValue ?? "")}
        theme={theme === "dark" ? "vs-dark" : "vs-light"}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineHeight: 21,
          fontFamily: "JetBrains Mono",
          smoothScrolling: true,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 14 },
          wordWrap: "on"
        }}
      />
    </div>
  );
};

export default EditorPanel;
