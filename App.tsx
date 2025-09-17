import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// === Types ===
type Note = {
  id: number;
  title: string;
  content: string;
  pinned?: boolean;
  tags?: string[];
};
type TimelineItem = {
  id: number;
  name: string;
  pct: number;
  copy: string;
  targetDate?: string;
  color?: string;
  icon?: string;
};
type User = { username: string; email: string; password: string };

// === Default timeline ===
const DEFAULT_TIMELINE: TimelineItem[] = [
  {
    id: 1,
    name: "SEPTEMBER (Now)",
    pct: 30,
    copy: "Small check-ins; attraction alive.",
    targetDate: "2025-09-30T23:59",
    color: "#1f2937",
    icon: "⭐",
  },
  {
    id: 2,
    name: "OCTOBER 11 (Birthday)",
    pct: 95,
    copy: "Huge trigger — very likely she reaches out.",
    targetDate: "2025-10-11T12:00",
    color: "#111827",
    icon: "🎉",
  },
  {
    id: 3,
    name: "LATE OCT → EARLY NOV",
    pct: 70,
    copy: "Friend hangout that carries couple energy.",
    targetDate: "2025-10-28T20:00",
    color: "#111827",
    icon: "💌",
  },
  {
    id: 4,
    name: "NOVEMBER",
    pct: 80,
    copy: "Nostalgia and holidays push feelings higher.",
    targetDate: "2025-11-25T18:00",
    color: "#111827",
    icon: "🎁",
  },
  {
    id: 5,
    name: "DECEMBER",
    pct: 90,
    copy: "Strong chance of full couple energy by year end.",
    targetDate: "2025-12-31T23:59",
    color: "#111827",
    icon: "❤️",
  },
];

// === Quotes (Quote of the day) ===
const QUOTES = [
  "Small steps. Big heart.",
  "Every sunset brings the promise of a new dawn.",
  "Stay curious. Stay kind.",
  "You are allowed to be both a masterpiece and a work in progress.",
  "Growth happens outside your comfort zone.",
  "Keep your eyes on the stars, and your feet on the ground.",
  "Be the energy you want to attract.",
  "Courage is a quiet voice at the end of the day saying, 'I will try again tomorrow.'",
  "Trust the timing of your life.",
  "Small acts of care are never wasted.",
];

function quoteOfTheDay() {
  const d = new Date();
  const idx = Math.abs(
    Math.floor((d.getFullYear() + d.getMonth() + d.getDate()) % QUOTES.length)
  );
  return QUOTES[idx];
}

// === Small UI helpers ===
const glassBtn =
  "px-4 py-2 rounded-lg border border-yellow-400/20 bg-black/30 text-yellow-300 font-semibold shadow-md";
const goldBtn =
  "px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-600 text-black font-extrabold shadow-lg";

// === Login component (inline) ===
function LoginPanel({
  onLogin,
  onSignUp,
  onForgot,
}: {
  onLogin: (email: string, password: string) => void;
  onSignUp: (username: string, email: string, password: string) => void;
  onForgot: (email: string) => void;
}) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-gray-800">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
        className="w-[360px] bg-black/60 backdrop-blur-md rounded-2xl p-6 ring-1 ring-white/5"
      >
        <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-500">
          Aurora Flow
        </h2>
        <p className="text-sm text-gray-300 mt-1">
          A personal timeline · notes · reflection
        </p>

        <div className="mt-6 flex flex-col gap-3">
          {mode === "signup" && (
            <input
              className="p-3 rounded-md bg-black/40 border border-white/5 text-white"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          )}

          <input
            className="p-3 rounded-md bg-black/40 border border-white/5 text-white"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="relative">
            <input
              className="w-full p-3 rounded-md bg-black/40 border border-white/5 text-white"
              placeholder="Password"
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-3 text-yellow-300 text-sm"
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>

          {mode === "login" && (
            <div
              className="text-sm text-yellow-300 cursor-pointer"
              onClick={() => onForgot(email)}
            >
              Forgot password?
            </div>
          )}

          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={() => {
                if (mode === "login") onLogin(email, password);
                else onSignUp(username, email, password);
              }}
              className={`${goldBtn} flex-1`}
            >
              {mode === "login" ? "Sign in" : "Create"}
            </button>
            <button
              onClick={() =>
                setMode((m) => (m === "login" ? "signup" : "login"))
              }
              className={`${glassBtn}`}
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </div>

          <p className="text-xs text-gray-400 mt-2">
            This project stores everything locally (localStorage). Passwords are
            stored plain-text for demo purposes — don’t use real passwords here.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// === Dashboard (full) ===
function DashboardPanel({
  user,
  onLogout,
}: {
  user: User;
  onLogout: () => void;
}) {
  const notesKey = `user_notes_${user.email}`;
  const timelineKey = `user_timeline_${user.email}`;
  const reflectionKey = `user_reflection_${user.email}`;
  const chatKey = `user_chat_${user.email}`;

  // timeline
  const [timeline, setTimeline] = useState<TimelineItem[]>(() => {
    const s = localStorage.getItem(timelineKey);
    return s ? JSON.parse(s) : DEFAULT_TIMELINE;
  });
  const [animated, setAnimated] = useState<number[]>(timeline.map(() => 0));
  const [countdowns, setCountdowns] = useState<string[]>(
    timeline.map(() => "")
  );

  // notes
  const [notes, setNotes] = useState<Note[]>(() =>
    JSON.parse(localStorage.getItem(notesKey) || "[]")
  );
  const [noteSearch, setNoteSearch] = useState("");

  // reflection
  const [reflection, setReflection] = useState<string>(
    () => localStorage.getItem(reflectionKey) || ""
  );

  // quote
  const [quote, setQuote] = useState<string>(quoteOfTheDay());

  // chat
  const [chatMessages, setChatMessages] = useState<
    { from: "bot" | "user"; text: string }[]
  >(() => JSON.parse(localStorage.getItem(chatKey) || "[]"));
  const [chatInput, setChatInput] = useState("");

  // misc UI
  const [view, setView] = useState<
    "timeline" | "notes" | "reflection" | "extras"
  >("timeline");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [editingEvent, setEditingEvent] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDate, setEditDate] = useState("");

  // belgium time
  const [belgiumTime, setBelgiumTime] = useState<Date>(new Date());

  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      setBelgiumTime(new Date(utc + 2 * 60 * 60000));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // countdowns
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      const arr = timeline.map((it) => {
        if (!it.targetDate) return "";
        const diff = Math.max(new Date(it.targetDate).getTime() - now, 0);
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / (1000 * 60)) % 60);
        const s = Math.floor((diff / 1000) % 60);
        return `${d}d ${h}h ${m}m ${s}s`;
      });
      setCountdowns(arr);
    }, 1000);
    return () => clearInterval(id);
  }, [timeline]);

  // persist
  useEffect(
    () => localStorage.setItem(notesKey, JSON.stringify(notes)),
    [notes, notesKey]
  );
  useEffect(
    () => localStorage.setItem(timelineKey, JSON.stringify(timeline)),
    [timeline, timelineKey]
  );
  useEffect(
    () => localStorage.setItem(reflectionKey, reflection),
    [reflection, reflectionKey]
  );
  useEffect(
    () => localStorage.setItem(chatKey, JSON.stringify(chatMessages)),
    [chatMessages, chatKey]
  );

  // animate timeline bubbles (simple)
  const animateTimeline = () => {
    setAnimated(timeline.map(() => 0));
    timeline.forEach((it, idx) => {
      setTimeout(() => {
        let cur = 0;
        const inc = Math.max(1, Math.round(it.pct / 40));
        const step = () => {
          cur = Math.min(it.pct, cur + inc);
          setAnimated((old) => old.map((v, i) => (i === idx ? cur : v)));
          if (cur < it.pct) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, idx * 220);
    });
  };

  // notes CRUD
  const addNote = () =>
    setNotes((s) => [...s, { id: Date.now(), title: "Untitled", content: "" }]);
  const updateNote = (id: number, field: keyof Note, value: any) =>
    setNotes((s) => s.map((n) => (n.id === id ? { ...n, [field]: value } : n)));
  const deleteNote = (id: number) =>
    setNotes((s) => s.filter((n) => n.id !== id));
  const togglePin = (id: number) =>
    updateNote(id, "pinned", !notes.find((n) => n.id === id)?.pinned);
  const exportNotes = () => {
    const text = notes
      .map((n, i) => `Note ${i + 1}: ${n.title}\n${n.content}\n---\n`)
      .join("\n");
    const b = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(b);
    const a = document.createElement("a");
    a.href = url;
    a.download = `notes_${user.username}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // timeline edit
  const startEdit = (id: number) => {
    const t = timeline.find((x) => x.id === id);
    if (!t) return;
    setEditingEvent(id);
    setEditName(t.name);
    setEditDate(t.targetDate || "");
  };
  const saveEdit = () => {
    if (editingEvent === null) return;
    setTimeline((s) =>
      s.map((t) =>
        t.id === editingEvent
          ? { ...t, name: editName, targetDate: editDate }
          : t
      )
    );
    setEditingEvent(null);
    setEditName("");
    setEditDate("");
  };

  // chat
  const sendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = { from: "user" as const, text: chatInput.trim() };
    setChatMessages((s) => [...s, userMsg]);

    // canned bot reply
    const lower = chatInput.toLowerCase();
    let bot = "Nice — tell me more.";
    if (lower.includes("hi") || lower.includes("hello"))
      bot = "Hey! I'm Aurora, your tiny companion. How can I help today?";
    else if (lower.includes("sad") || lower.includes("down"))
      bot =
        "I'm sorry you're feeling that way. Small steps: breathe, walk, write one thing you appreciate.";
    else if (lower.includes("advice"))
      bot =
        "Trust your gut. Then test it kindly. You're doing better than you think.";
    else if (lower.includes("joke"))
      bot =
        "Why don't scientists trust atoms? Because they make up everything. 😄";

    setTimeout(
      () => setChatMessages((s) => [...s, { from: "bot", text: bot }]),
      600 + Math.random() * 800
    );
    setChatInput("");
  };

  // chatbot quick prompts
  const quickChat = (q: string) => {
    setChatInput(q);
    setTimeout(sendChat, 120);
  };

  // quote refresh (same daily) — user may click to randomize
  const randomizeQuote = () =>
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  // small guard for empty timeline
  const resetTimeline = () => {
    setTimeline(DEFAULT_TIMELINE);
  };

  const filteredNotes = notes
    .filter(
      (n) =>
        n.title.toLowerCase().includes(noteSearch.toLowerCase()) ||
        n.content.toLowerCase().includes(noteSearch.toLowerCase())
    )
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#020617] via-[#0b1220] to-[#08111a] text-white">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Aurora Flow
          </h1>
          <div className="text-xs text-gray-400">
            Welcome,{" "}
            <span className="text-yellow-300 font-semibold">
              {user.username}
            </span>{" "}
            — Belgium time:{" "}
            <span className="text-yellow-200">
              {belgiumTime.toLocaleTimeString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setView("timeline")}
            className={`${glassBtn} ${
              view === "timeline" ? "ring-2 ring-yellow-400/40" : ""
            }`}
          >
            Timeline
          </button>
          <button
            onClick={() => setView("notes")}
            className={`${glassBtn} ${
              view === "notes" ? "ring-2 ring-yellow-400/40" : ""
            }`}
          >
            Notes
          </button>
          <button
            onClick={() => setView("reflection")}
            className={`${glassBtn} ${
              view === "reflection" ? "ring-2 ring-yellow-400/40" : ""
            }`}
          >
            Reflection
          </button>
          <button
            onClick={() => setView("extras")}
            className={`${glassBtn} ${
              view === "extras" ? "ring-2 ring-yellow-400/40" : ""
            }`}
          >
            Extras
          </button>
          <button
            onClick={onLogout}
            className="ml-4 px-3 py-2 rounded-md bg-red-700/80"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div className="mt-6 grid grid-cols-12 gap-6">
        <div className="col-span-8">
          {/* Timeline view */}
          {view === "timeline" && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Timeline</h2>
                <div className="flex items-center gap-2">
                  <button onClick={animateTimeline} className={goldBtn}>
                    Animate
                  </button>
                  <button onClick={resetTimeline} className={glassBtn}>
                    Reset
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-4">
                {timeline.map((t, i) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }}
                    className="bg-gradient-to-r from-black/40 to-black/30 rounded-xl p-4 ring-1 ring-white/5"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-yellow-300 font-bold text-lg">
                          {t.icon} {t.name}
                        </div>
                        <div className="text-sm text-gray-300 mt-1">
                          {t.copy}
                        </div>
                        <div className="text-xs text-gray-400 mt-2">
                          Countdown:{" "}
                          <span className="text-yellow-200">
                            {countdowns[i] || "—"}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-3xl font-extrabold text-yellow-300">
                          {animated[i] ?? 0}%
                        </div>
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() =>
                              setTimeline((s) =>
                                s.map((x) =>
                                  x.id === t.id
                                    ? { ...x, pct: Math.min(100, x.pct + 5) }
                                    : x
                                )
                              )
                            }
                            className="px-3 py-1 rounded-md bg-yellow-400/80 font-semibold"
                          >
                            +5%
                          </button>
                          <button
                            onClick={() =>
                              setTimeline((s) =>
                                s.map((x) =>
                                  x.id === t.id
                                    ? { ...x, pct: Math.max(0, x.pct - 5) }
                                    : x
                                )
                              )
                            }
                            className="px-3 py-1 rounded-md bg-yellow-300/60 font-semibold"
                          >
                            -5%
                          </button>
                          <button
                            onClick={() => startEdit(t.id)}
                            className="px-3 py-1 rounded-md border border-white/10"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 h-3 rounded-full bg-white/5 overflow-hidden">
                      <div
                        style={{ width: `${animated[i] ?? 0}%` }}
                        className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Notes view */}
          {view === "notes" && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Notes</h2>
                <div className="flex items-center gap-2">
                  <button onClick={addNote} className={goldBtn}>
                    + Add
                  </button>
                  <button onClick={exportNotes} className={glassBtn}>
                    Export
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <input
                  placeholder="Search notes..."
                  value={noteSearch}
                  onChange={(e) => setNoteSearch(e.target.value)}
                  className="flex-1 p-2 rounded-md bg-black/30 border border-white/5"
                />
              </div>

              <div className="mt-3 space-y-3">
                {filteredNotes.length === 0 ? (
                  <div className="text-gray-400 italic">
                    No notes yet — add one.
                  </div>
                ) : (
                  filteredNotes.map((n) => (
                    <div key={n.id} className="bg-black/40 p-3 rounded-lg">
                      <div className="flex items-start gap-3">
                        <input
                          value={n.title}
                          onChange={(e) =>
                            updateNote(n.id, "title", e.target.value)
                          }
                          className="flex-1 p-2 bg-transparent border-none text-yellow-200 font-bold"
                        />
                        <button
                          onClick={() => togglePin(n.id)}
                          className="text-yellow-300"
                        >
                          {n.pinned ? "📌" : "📍"}
                        </button>
                      </div>
                      <textarea
                        value={n.content}
                        onChange={(e) =>
                          updateNote(n.id, "content", e.target.value)
                        }
                        className="w-full mt-2 p-2 bg-transparent resize-y min-h-[80px]"
                      />
                      <div className="mt-2 flex justify-end gap-2">
                        <button
                          onClick={() => deleteNote(n.id)}
                          className="px-3 py-1 rounded-md bg-red-600/80"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => updateNote(n.id, "tags", n.tags)}
                          className={glassBtn}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Reflection view */}
          {view === "reflection" && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Daily Reflection</h2>
                <div className="text-sm text-gray-400">Saved locally</div>
              </div>

              <div className="mt-3">
                <div className="text-sm text-gray-300 mb-2">
                  Question: What did I do today that moved me forward?
                </div>
                <textarea
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  className="w-full p-3 rounded-md bg-black/30 min-h-[140px]"
                />
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      setReflection("");
                    }}
                    className={glassBtn}
                  >
                    Clear
                  </button>
                  <button
                    onClick={() => {
                      localStorage.setItem(reflectionKey, reflection);
                    }}
                    className={goldBtn}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Extras view */}
          {view === "extras" && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Extras</h2>
                <div className="text-sm text-gray-400">Little helpers</div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="p-4 bg-black/40 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-300">
                        Quote of the day
                      </div>
                      <div className="mt-2 text-yellow-200 font-semibold">
                        {quote}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button onClick={randomizeQuote} className={glassBtn}>
                        Shuffle
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-black/40 rounded-lg flex flex-col">
                  <div className="text-sm text-gray-300">Chat with Aurora</div>
                  <div className="mt-2 flex-1 bg-black/30 rounded-md p-3 overflow-auto max-h-[180px] space-y-2">
                    {chatMessages.length === 0 && (
                      <div className="text-gray-500">
                        Say hi — Aurora responds with friendly canned replies.
                      </div>
                    )}
                    {chatMessages.map((m, idx) => (
                      <div
                        key={idx}
                        className={
                          m.from === "user" ? "text-right" : "text-left"
                        }
                      >
                        <div
                          className={`inline-block p-2 rounded-md ${
                            m.from === "user"
                              ? "bg-yellow-400 text-black"
                              : "bg-gray-800 text-gray-200"
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Type..."
                      className="flex-1 p-2 rounded-md bg-black/20"
                    />
                    <button onClick={sendChat} className={goldBtn}>
                      Send
                    </button>
                  </div>
                  <div className="mt-2 flex gap-2 text-xs">
                    <button
                      onClick={() => quickChat("hello")}
                      className={glassBtn}
                    >
                      Hello
                    </button>
                    <button
                      onClick={() => quickChat("i feel sad")}
                      className={glassBtn}
                    >
                      I'm sad
                    </button>
                    <button
                      onClick={() => quickChat("advice")}
                      className={glassBtn}
                    >
                      Advice
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="col-span-4">
          <div className="space-y-4">
            <div className="p-4 bg-black/40 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-300">Profile</div>
                  <div className="font-semibold text-yellow-300">
                    {user.username}
                  </div>
                  <div className="text-xs text-gray-400">{user.email}</div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-black/40 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-300">Mini Controls</div>
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => setView("timeline")}
                      className={glassBtn}
                    >
                      Go Timeline
                    </button>
                    <button
                      onClick={() => setView("notes")}
                      className={glassBtn}
                    >
                      Go Notes
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-black/40 rounded-xl">
              <div className="text-sm text-gray-300">Quick Stats</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="p-2 bg-black/20 rounded">
                  Notes: <strong>{notes.length}</strong>
                </div>
                <div className="p-2 bg-black/20 rounded">
                  Events: <strong>{timeline.length}</strong>
                </div>
              </div>
            </div>

            <div className="p-4 bg-black/40 rounded-xl">
              <div className="text-sm text-gray-300">Tips</div>
              <ul className="mt-2 text-xs text-gray-400 space-y-1">
                <li>
                  Press <strong>Animate</strong> to see progress flow.
                </li>
                <li>
                  Use <strong>Reflection</strong> to log daily wins.
                </li>
                <li>Chat with Aurora for a mood boost.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Edit modal */}
      <AnimatePresence>
        {editingEvent !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black/70"
          >
            <motion.div
              initial={{ y: 30 }}
              animate={{ y: 0 }}
              exit={{ y: -30 }}
              className="bg-[#071018] p-5 rounded-xl w-[420px]"
            >
              <h3 className="text-lg font-bold">Edit event</h3>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full p-2 mt-3 rounded-md bg-black/20"
              />
              <input
                type="datetime-local"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full p-2 mt-3 rounded-md bg-black/20"
              />
              <div className="mt-4 flex justify-end gap-2">
                <button
                  onClick={() => setEditingEvent(null)}
                  className={glassBtn}
                >
                  Cancel
                </button>
                <button onClick={saveEdit} className={goldBtn}>
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// === App (root) ===
export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const s = localStorage.getItem("currentUser");
    return s ? JSON.parse(s) : null;
  });

  // Auth handlers
  const signIn = (email: string, password: string) => {
    const users: User[] = JSON.parse(localStorage.getItem("users") || "[]");
    const found = users.find(
      (u) => u.email === email && u.password === password
    );
    if (found) {
      setUser(found);
      localStorage.setItem("currentUser", JSON.stringify(found));
    } else {
      alert("Invalid credentials — or sign up first.");
    }
  };

  const signUp = (username: string, email: string, password: string) => {
    if (!username || !email || !password) return alert("Fill all fields");
    const users: User[] = JSON.parse(localStorage.getItem("users") || "[]");
    if (users.some((u) => u.email === email)) return alert("Email in use");
    const newUser: User = { username, email, password };
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    setUser(newUser);
    localStorage.setItem("currentUser", JSON.stringify(newUser));
  };

  const forgot = (email: string) => {
    if (!email) return alert("Enter your email to reset (simulation)");
    const users: User[] = JSON.parse(localStorage.getItem("users") || "[]");
    if (users.some((u) => u.email === email)) {
      alert(`Password reset link (simulated) sent to ${email}`);
    } else {
      alert("No account with that email found (sign up first)");
    }
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem("currentUser");
  };

  return (
    <div className="min-h-screen">
      <AnimatePresence mode="wait">
        {user ? (
          <motion.div
            key="dash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <DashboardPanel user={user} onLogout={signOut} />
          </motion.div>
        ) : (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LoginPanel onLogin={signIn} onSignUp={signUp} onForgot={forgot} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
