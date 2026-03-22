import clsx from "clsx";
import { Activity, Users } from "lucide-react";
import { motion } from "framer-motion";

const Sidebar = ({ participants, username, typingUsers, isOpen, onClose }) => {
  const othersTyping = Object.values(typingUsers).filter((name) => name !== username);

  return (
    <aside
      className={clsx(
        "glass z-30 h-full w-full max-w-xs border-r border-white/50 p-4 shadow-panel transition-transform dark:border-slate-700/50 md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        "absolute left-0 top-0 md:static"
      )}
    >
      <div className="mb-6 flex items-center justify-between md:justify-start">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Collaborators</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md bg-white/80 px-3 py-1 text-xs font-medium md:hidden"
        >
          Close
        </button>
      </div>

      <div className="mb-5 rounded-xl bg-white/75 p-3 dark:bg-slate-800/85">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
          <span className="inline-flex items-center gap-2">
            <Users size={14} />
            Active Users
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] dark:bg-slate-700">
            {participants.length}
          </span>
        </div>
        <ul className="space-y-2">
          {participants.map((participant, index) => (
            <motion.li
              key={participant.userId}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.04 }}
              className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2 dark:bg-slate-700/60"
            >
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-100">
                  {participant.username}
                  {participant.username === username ? " (You)" : ""}
                </span>
                <span className="font-mono text-[10px] text-slate-400 dark:text-slate-300">
                  {participant.userId.slice(0, 8)}
                </span>
              </div>
              <span className="h-2.5 w-2.5 animate-pulseSoft rounded-full bg-mint-500" />
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl bg-white/75 p-3 dark:bg-slate-800/85">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
          <Activity size={14} />
          Typing
        </div>
        {othersTyping.length === 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-300">No one is typing right now.</p>
        )}
        {othersTyping.length > 0 && (
          <ul className="space-y-2">
            {othersTyping.map((name) => (
              <li
                key={name}
                className="rounded-lg border border-mint-400/50 bg-mint-400/15 px-2 py-1 text-xs font-medium text-slate-800 dark:text-mint-100"
              >
                {name} is typing...
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
