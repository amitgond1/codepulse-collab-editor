import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { Menu, Share2 } from "lucide-react";
import TopBar from "../components/TopBar";
import Sidebar from "../components/Sidebar";
import EditorPanel from "../components/EditorPanel";
import { useSocket } from "../context/SocketContext";
import { SOCKET_EVENTS } from "../constants";
import useDebouncedCallback from "../hooks/useDebouncedCallback";
import useTheme from "../hooks/useTheme";
import { getRoomRequest } from "../services/api";

const makeGuest = () => `guest-${Math.random().toString(36).slice(2, 7)}`;

const EditorPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const { theme, toggleTheme } = useTheme();

  const [username] = useState(() => {
    const stored = localStorage.getItem("cp_username");
    if (stored && stored.trim()) {
      return stored;
    }
    const guest = makeGuest();
    localStorage.setItem("cp_username", guest);
    return guest;
  });

  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [version, setVersion] = useState(0);
  const [participants, setParticipants] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const typingTimeoutRef = useRef(null);
  const applyingRemoteRef = useRef(false);
  const versionRef = useRef(0);
  const roomReadyRef = useRef(false);
  const codeRef = useRef(code);
  const languageRef = useRef(language);

  const shareUrl = useMemo(() => `${window.location.origin}/room/${roomId}`, [roomId]);

  useEffect(() => {
    codeRef.current = code;
  }, [code]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const emitCodeChange = useCallback(
    (nextCode, nextLanguage) => {
      if (!socket.connected || !roomReadyRef.current) {
        return;
      }

      socket.emit(SOCKET_EVENTS.CODE_CHANGE, {
        roomId,
        code: nextCode,
        language: nextLanguage,
        baseVersion: versionRef.current
      });
    },
    [roomId, socket]
  );

  const { debounced: debouncedEmitCodeChange, flush: flushCodeChange } = useDebouncedCallback(
    emitCodeChange,
    120
  );

  useEffect(() => {
    let isMounted = true;

    const hydrateRoomState = async () => {
      try {
        const state = await getRoomRequest(roomId);
        if (!isMounted) {
          return;
        }
        setCode(state.code);
        setLanguage(state.language);
        setVersion(state.version);
        setParticipants(state.participants || []);
        versionRef.current = state.version || 0;
      } catch (err) {
        if (isMounted) {
          setError("Room not found or unavailable.");
        }
      }
    };

    hydrateRoomState();

    return () => {
      isMounted = false;
    };
  }, [roomId]);

  useEffect(() => {
    const onConnect = () => {
      setIsConnected(true);
      socket.emit(SOCKET_EVENTS.JOIN_ROOM, {
        roomId,
        username,
        language: languageRef.current
      });
    };

    const onDisconnect = () => {
      setIsConnected(false);
    };

    const onSync = (payload) => {
      roomReadyRef.current = true;
      applyingRemoteRef.current = true;
      setCode(payload.code || "");
      setLanguage(payload.language || "javascript");
      languageRef.current = payload.language || "javascript";
      setVersion(payload.version || 0);
      setParticipants(payload.participants || []);
      versionRef.current = payload.version || 0;
      window.setTimeout(() => {
        applyingRemoteRef.current = false;
      }, 0);
    };

    const onParticipants = (nextParticipants) => {
      setParticipants(nextParticipants || []);
    };

    const onCodeUpdated = (payload) => {
      if (typeof payload.version !== "number" || payload.version <= versionRef.current) {
        return;
      }

      applyingRemoteRef.current = true;
      setCode(payload.code || "");
      setLanguage(payload.language || "javascript");
      languageRef.current = payload.language || "javascript";
      setVersion(payload.version);
      versionRef.current = payload.version;
      window.setTimeout(() => {
        applyingRemoteRef.current = false;
      }, 0);
    };

    const onCodeSaved = (payload) => {
      if (typeof payload.version !== "number") {
        return;
      }
      setVersion(payload.version);
      versionRef.current = payload.version;
      if (payload.hadConflict) {
        setError("Concurrent edit detected; latest version applied (last-write-wins).");
        setTimeout(() => setError(""), 1400);
      }
    };

    const onTyping = ({ userId, username: typingName, isTyping }) => {
      setTypingUsers((current) => {
        const next = { ...current };
        if (isTyping) {
          next[userId] = typingName;
        } else {
          delete next[userId];
        }
        return next;
      });
    };

    const onSocketError = ({ message }) => {
      setError(message || "Socket error");
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on(SOCKET_EVENTS.SYNC_CODE, onSync);
    socket.on(SOCKET_EVENTS.ROOM_PARTICIPANTS_UPDATED, onParticipants);
    socket.on(SOCKET_EVENTS.CODE_UPDATED, onCodeUpdated);
    socket.on(SOCKET_EVENTS.CODE_SAVED, onCodeSaved);
    socket.on(SOCKET_EVENTS.TYPING_INDICATOR, onTyping);
    socket.on(SOCKET_EVENTS.ERROR, onSocketError);

    socket.connect();

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      flushCodeChange(codeRef.current, languageRef.current);
      socket.emit(SOCKET_EVENTS.USER_STOPPED_TYPING, { roomId });
      socket.emit(SOCKET_EVENTS.LEAVE_ROOM, { roomId });
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off(SOCKET_EVENTS.SYNC_CODE, onSync);
      socket.off(SOCKET_EVENTS.ROOM_PARTICIPANTS_UPDATED, onParticipants);
      socket.off(SOCKET_EVENTS.CODE_UPDATED, onCodeUpdated);
      socket.off(SOCKET_EVENTS.CODE_SAVED, onCodeSaved);
      socket.off(SOCKET_EVENTS.TYPING_INDICATOR, onTyping);
      socket.off(SOCKET_EVENTS.ERROR, onSocketError);
      socket.disconnect();
    };
  }, [flushCodeChange, roomId, socket, username]);

  const handleEditorChange = (nextCode) => {
    setCode(nextCode);
    if (applyingRemoteRef.current) {
      return;
    }

    debouncedEmitCodeChange(nextCode, language);
    socket.emit(SOCKET_EVENTS.USER_TYPING, { roomId });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit(SOCKET_EVENTS.USER_STOPPED_TYPING, { roomId });
    }, 700);
  };

  const handleLanguageChange = (nextLanguage) => {
    setLanguage(nextLanguage);
    languageRef.current = nextLanguage;
    flushCodeChange(codeRef.current, nextLanguage);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1300);
    } catch (err) {
      setError("Clipboard permission denied.");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setError("Shareable link copied.");
      setTimeout(() => setError(""), 1500);
    } catch (err) {
      setError("Could not copy room link.");
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden px-3 py-3 md:px-5 md:py-4">
      <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 animate-float rounded-full bg-slatebrand-300/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-8 h-72 w-72 animate-float rounded-full bg-mint-400/30 blur-3xl" />

      <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col gap-3">
        <TopBar
          roomId={roomId}
          language={language}
          onLanguageChange={handleLanguageChange}
          onCopyRoomId={handleCopy}
          copied={copied}
          isConnected={isConnected}
          version={version}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <div className="flex items-center justify-between px-1 md:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-md bg-white/75 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <Menu size={14} />
            Participants
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-md bg-white/75 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <Share2 size={14} />
            Share Link
          </button>
        </div>

        <section className="relative flex flex-1 overflow-hidden rounded-2xl border border-white/50 bg-white/20 dark:border-slate-700/50 dark:bg-slate-900/20">
          {sidebarOpen && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 z-20 bg-black/30 md:hidden"
            />
          )}

          <Sidebar
            participants={participants}
            username={username}
            typingUsers={typingUsers}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          <div className="flex min-h-[calc(100vh-160px)] flex-1 flex-col gap-2 p-3 md:p-4">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="hidden items-center justify-end gap-2 md:flex"
            >
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-md bg-white/75 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Share2 size={14} />
                Copy Room Link
              </button>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900"
              >
                Exit Room
              </button>
            </motion.div>

            <EditorPanel value={code} language={language} onChange={handleEditorChange} theme={theme} />
          </div>
        </section>

        {error && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200">
            {error}
          </div>
        )}
      </div>
    </main>
  );
};

export default EditorPage;
