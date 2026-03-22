import { Check, Copy, Moon, Sun, Wifi, WifiOff } from "lucide-react";
import { LANGUAGE_OPTIONS } from "../constants";

const TopBar = ({
  roomId,
  language,
  onLanguageChange,
  onCopyRoomId,
  copied,
  isConnected,
  version,
  theme,
  onToggleTheme
}) => {
  return (
    <header className="glass relative z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/50 px-4 py-3 shadow-panel dark:border-slate-700/50">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-slatebrand-600 px-2 py-1 text-xs font-semibold uppercase tracking-wider text-white">
          Room
        </div>
        <span className="font-mono text-sm text-slate-700 dark:text-slate-100">{roomId}</span>
        <button
          type="button"
          onClick={onCopyRoomId}
          className="inline-flex items-center gap-2 rounded-md bg-white/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
          Language
        </label>
        <select
          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700 focus:border-slatebrand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          value={language}
          onChange={(event) => onLanguageChange(event.target.value)}
        >
          {LANGUAGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <span className="inline-flex items-center gap-1 rounded-md bg-white/80 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-200">
          {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
          {isConnected ? "Connected" : "Reconnecting"}
        </span>

        <span className="rounded-md bg-slate-900/90 px-2 py-1 font-mono text-xs text-slate-50 dark:bg-slate-100 dark:text-slate-900">
          v{version}
        </span>

        <button
          type="button"
          onClick={onToggleTheme}
          className="rounded-md bg-white/80 p-2 text-slate-700 transition hover:bg-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
};

export default TopBar;
