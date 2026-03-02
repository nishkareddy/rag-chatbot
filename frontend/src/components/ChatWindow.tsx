import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Message, streamChat } from "../api";
import MessageBubble from "./MessageBubble";

export default function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submit = useCallback(async () => {
    const question = input.trim();
    if (!question || streaming) return;

    setInput("");
    setError(null);

    const userMsg: Message = { role: "user", content: question };
    const assistantMsg: Message = { role: "assistant", content: "" };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setStreaming(true);

    // history is previous turns only — chat.py appends the current question
    const history = [...messages];

    await streamChat(
      question,
      history,
      (token) => {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            content: updated[updated.length - 1].content + token,
          };
          return updated;
        });
      },
      () => setStreaming(false),
      (err) => {
        setError(err);
        setStreaming(false);
        // Remove empty assistant placeholder
        setMessages((prev) => prev.slice(0, -1));
      }
    );
  }, [input, streaming, messages]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: 0 }}>
      {/* Messages area */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "24px 28px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <AnimatePresence initial={false}>
          {isEmpty ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                gap: 16,
                padding: "60px 40px",
              }}
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                style={{ fontSize: "3rem", opacity: 0.6 }}
              >
                ✦
              </motion.div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", color: "#f5f0e8", fontWeight: 400 }}>
                Ask anything about your documents
              </h2>
              <p style={{ fontSize: "0.85rem", color: "#d4ccb8", opacity: 0.6, maxWidth: 320, lineHeight: 1.6 }}>
                Upload a PDF or text file in the sidebar, then ask questions in natural language.
              </p>
            </motion.div>
          ) : (
            messages.map((msg, i) => (
              <MessageBubble
                key={i}
                message={msg}
                isStreaming={streaming && i === messages.length - 1 && msg.role === "assistant"}
              />
            ))
          )}
        </AnimatePresence>

        {/* Typing indicator — shown while waiting for first token */}
        <AnimatePresence>
          {streaming && messages[messages.length - 1]?.content === "" && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 4 }}
            >
              <div style={{ ...assistantAvatar }}>L</div>
              <div style={{ display: "flex", gap: 4 }}>
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    style={{
                      width: 6, height: 6, borderRadius: "50%",
                      background: "#c9a84c", display: "block",
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ fontSize: "0.80rem", color: "#e87070", textAlign: "center", padding: "4px 0" }}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div
        style={{
          padding: "14px 20px 18px",
          borderTop: "1px solid rgba(201,168,76,0.12)",
          background: "rgba(15,27,45,0.8)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 10,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(201,168,76,0.2)",
            borderRadius: 14,
            padding: "10px 14px",
            transition: "border-color 0.2s",
          }}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask a question about your documents…"
            rows={1}
            disabled={streaming}
            style={{
              flex: 1,
              background: "none",
              border: "none",
              outline: "none",
              color: "#f5f0e8",
              fontSize: "0.88rem",
              resize: "none",
              lineHeight: 1.5,
              maxHeight: 120,
              overflow: "auto",
              fontFamily: "'Inter', sans-serif",
            }}
          />
          <motion.button
            whileHover={{ scale: streaming ? 1 : 1.08 }}
            whileTap={{ scale: streaming ? 1 : 0.94 }}
            onClick={submit}
            disabled={!input.trim() || streaming}
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              border: "none",
              background:
                !input.trim() || streaming
                  ? "rgba(201,168,76,0.2)"
                  : "linear-gradient(135deg, #a8883a, #c9a84c)",
              color: "#0f1b2d",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: !input.trim() || streaming ? "default" : "pointer",
              flexShrink: 0,
              fontSize: "1rem",
              transition: "background 0.2s",
            }}
            title="Send (Enter)"
          >
            ↑
          </motion.button>
        </div>
        <p style={{ fontSize: "0.70rem", color: "#d4ccb8", opacity: 0.4, textAlign: "center", marginTop: 8 }}>
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}

const assistantAvatar: React.CSSProperties = {
  width: 28,
  height: 28,
  borderRadius: "50%",
  background: "rgba(30,48,80,1)",
  border: "1px solid rgba(201,168,76,0.18)",
  color: "#c9a84c",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "0.70rem",
  fontWeight: 600,
  flexShrink: 0,
};
