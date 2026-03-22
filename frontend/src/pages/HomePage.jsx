import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Moon, Sparkles, Sun } from "lucide-react";
import { createRoomRequest } from "../services/api";
import { LANGUAGE_OPTIONS } from "../constants";
import useTheme from "../hooks/useTheme";

const HomePage = () => {
  const [username, setUsername] = useState(localStorage.getItem("cp_username") || "");
  const [roomId, setRoomId] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const backendHint =
    "Backend is unreachable. Start backend on port 4000 (`cd backend && node src/server.js`).";
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const canContinue = useMemo(
    () => username.trim().length >= 2 && roomId.trim().length >= 4,
    [roomId, username]
  );

  const persistIdentity = () => {
    localStorage.setItem("cp_username", username.trim());
  };

  const handleCreateRoom = async () => {
    if (username.trim().length < 2) {
      setError("Please enter a display name with at least 2 characters.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      persistIdentity();
      const data = await createRoomRequest(language);
      navigate(`/room/${data.roomId}`);
    } catch (err) {
      setError(err.message === "Failed to fetch" ? backendHint : err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = () => {
    if (!canContinue) {
      setError("Enter your name and a valid room ID to continue.");
      return;
    }

    persistIdentity();
    navigate(`/room/${roomId.trim()}`);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8">
      <div className="pointer-events-none absolute -left-20 -top-16 h-72 w-72 rounded-full bg-slatebrand-300/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-mint-400/35 blur-3xl" />

      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass relative z-10 w-full max-w-2xl rounded-3xl border border-white/60 p-6 shadow-panel dark:border-slate-700/60 md:p-8"
      >
        <div className="mb-8 flex items-start justify-between">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-slatebrand-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slatebrand-700 dark:bg-slatebrand-700/50 dark:text-slatebrand-100">
              <Sparkles size={14} />
              Collaborative Coding
            </span>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">
              CodePulse Editor
            </h1>
            <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-300">
              Real-time distributed editor with Socket.io + Redis synchronization. Create a room and
              start coding together.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl bg-white/80 p-2.5 text-slate-700 transition hover:bg-white dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Display Name
            </span>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="e.g. Priya"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-slatebrand-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Starter Language
            </span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-slatebrand-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
          <input
            value={roomId}
            onChange={(event) => setRoomId(event.target.value)}
            placeholder="Enter room ID to join"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-slatebrand-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={handleJoinRoom}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slatebrand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slatebrand-700"
          >
            Join Room
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={handleCreateRoom}
            disabled={loading}
            className="w-full rounded-xl bg-coal px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slatebrand-500"
          >
            {loading ? "Creating room..." : "Create New Room"}
          </button>
        </div>

        {error && <p className="mt-3 text-sm font-medium text-red-600 dark:text-red-300">{error}</p>}

        <p className="mt-5 text-xs text-slate-500 dark:text-slate-300">
          Built with React, Monaco, Socket.io, Redis Pub/Sub, and horizontal backend scaling support.
        </p>
      </motion.section>
    </main>
  );
};

export default HomePage;
