import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { Message } from "../api";

interface Props {
  message: Message;
  isStreaming?: boolean;
}

export default function MessageBubble({ message, isStreaming }: Props) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 4,
      }}
    >
      {!isUser && <div style={assistantAvatar}>L</div>}

      <div
        style={{
          maxWidth: "72%",
          padding: "12px 16px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          background: isUser
            ? "linear-gradient(135deg, #a8883a, #c9a84c)"
            : "rgba(255,255,255,0.05)",
          border: isUser ? "none" : "1px solid rgba(201,168,76,0.18)",
          fontSize: "0.88rem",
          lineHeight: 1.65,
          backdropFilter: isUser ? "none" : "blur(8px)",
          boxShadow: isUser
            ? "0 4px 20px rgba(201,168,76,0.25)"
            : "0 2px 12px rgba(0,0,0,0.2)",
        }}
      >
        {isUser ? (
          <p style={{ color: "#0f1b2d", fontWeight: 500 }}>{message.content}</p>
        ) : (
          <div className="prose" style={{ color: "#f5f0e8" }}>
            <ReactMarkdown>{message.content}</ReactMarkdown>
            {isStreaming && (
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                style={{
                  display: "inline-block",
                  width: 2,
                  height: "1em",
                  background: "#c9a84c",
                  verticalAlign: "text-bottom",
                  marginLeft: 2,
                  borderRadius: 1,
                }}
              />
            )}
          </div>
        )}
      </div>

      {isUser && <div style={userAvatar}>U</div>}
    </motion.div>
  );
}

const baseAvatar: React.CSSProperties = {
  width: 30,
  height: 30,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "0.72rem",
  fontWeight: 600,
  flexShrink: 0,
  alignSelf: "flex-end",
};

const assistantAvatar: React.CSSProperties = {
  ...baseAvatar,
  background: "rgba(30,48,80,1)",
  border: "1px solid rgba(201,168,76,0.18)",
  color: "#c9a84c",
  marginRight: 8,
};

const userAvatar: React.CSSProperties = {
  ...baseAvatar,
  background: "#c9a84c",
  color: "#0f1b2d",
  marginLeft: 8,
};
