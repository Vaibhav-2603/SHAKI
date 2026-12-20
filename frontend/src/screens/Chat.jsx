import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PaperPlaneTilt, ShieldCheck } from "@phosphor-icons/react";
import ScreenHeader from "../components/ScreenHeader";
import { listMessages, postMessage, getRide } from "../lib/api";
import { useApp } from "../context/AppContext";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

// Pass ?role=driver in the URL to send as driver; default is rider
export default function Chat() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useApp();
  const params = new URLSearchParams(window.location.search);
  const role = params.get("role") === "driver" ? "driver" : "rider";
  const [ride, setRide] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const lastTs = useRef(null);

  const fromName = role === "driver" ? (ride?.driver_name || "Driver") : (user?.name || ride?.rider_name || "Rider");
  const otherName = role === "driver" ? (ride?.rider_name || "Rider") : (ride?.driver_name || "Driver");
  const otherAvatar = ride?.driver_avatar;

  useEffect(() => {
    getRide(id).then(setRide).catch(() => toast.error("Ride not found"));
  }, [id]);

  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const list = await listMessages(id, lastTs.current || undefined);
        if (!alive || list.length === 0) return;
        setMessages((prev) => {
          const seen = new Set(prev.map((m) => m.id));
          const merged = [...prev, ...list.filter((m) => !seen.has(m.id))];
          return merged;
        });
        lastTs.current = list[list.length - 1].ts;
      } catch {}
    };
    poll();
    const t = setInterval(poll, 2500);
    return () => { alive = false; clearInterval(t); };
  }, [id]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  const send = async () => {
    const body = text.trim();
    if (!body) return;
    setSending(true);
    try {
      const msg = await postMessage(id, { from_role: role, from_name: fromName, text: body });
      setMessages((prev) => [...prev, msg]);
      lastTs.current = msg.ts;
      setText("");
    } catch (e) {
      toast.error("Message failed to send");
    } finally { setSending(false); }
  };

  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader
        title={otherName}
        subtitle={ride?.driver_car || "SHAKI Pink · Verified"}
        right={
          <div className="h-10 w-10 rounded-full bg-white border border-black/5 shadow-ambient overflow-hidden flex items-center justify-center">
            {otherAvatar ? <img src={otherAvatar} alt="" className="h-full w-full object-cover" /> : (
              <span className="font-display font-bold text-ink">{(otherName || "?")[0]}</span>
            )}
          </div>
        }
      />

      {/* Safety strip */}
      <div className="mx-5 rounded-2xl bg-ink text-white p-3 flex items-center gap-2">
        <ShieldCheck size={16} weight="fill" color="#E25E3E" />
        <p className="text-[11px] text-white/80">Chats are monitored by SHAKI safety desk. Never share sensitive info.</p>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 space-y-2">
        <AnimatePresence initial={false}>
          {messages.length === 0 && (
            <p className="text-center text-slate2 text-sm mt-8">Say hi — messages are delivered instantly.</p>
          )}
          {messages.map((m) => {
            const mine = m.from_role === role;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${mine ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-ambient ${mine ? "bg-coral text-white rounded-br-md" : "bg-white text-ink rounded-bl-md"}`}>
                  {!mine && <p className="text-[10px] font-semibold text-slate2 mb-0.5">{m.from_name}</p>}
                  <p className="whitespace-pre-wrap break-words">{m.text}</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="p-3 pb-4 bg-white border-t border-black/5">
        <div className="flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Type a message"
            rows={1}
            className="flex-1 resize-none rounded-2xl bg-sand px-4 py-3 outline-none text-ink placeholder:text-ink/30 max-h-32"
            data-testid="chat-input"
          />
          <button
            data-testid="chat-send-btn"
            onClick={send}
            disabled={sending || !text.trim()}
            className="h-12 w-12 rounded-full bg-coral text-white flex items-center justify-center shadow-floating disabled:opacity-40"
          >
            <PaperPlaneTilt size={18} weight="fill" />
          </button>
        </div>
      </div>
    </div>
  );
}
