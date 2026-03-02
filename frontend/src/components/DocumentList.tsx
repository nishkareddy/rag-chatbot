import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Document, deleteDocument } from "../api";

interface Props {
  documents: Document[];
  onDeleted: (docId: string) => void;
}

export default function DocumentList({ documents, onDeleted }: Props) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const handleDelete = async (docId: string) => {
    setDeletingId(docId);
    try {
      await deleteDocument(docId);
      onDeleted(docId);
    } catch {
      // silently ignore — user can retry
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  };

  if (documents.length === 0) {
    return (
      <p style={{ fontSize: "0.78rem", color: "var(--cream-dim)", opacity: 0.5, textAlign: "center", padding: "12px 0" }}>
        No documents yet
      </p>
    );
  }

  return (
    <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
      <AnimatePresence initial={false}>
        {documents.map((doc) => (
          <motion.li
            key={doc.doc_id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.22 }}
            whileHover={{ x: 2 }}
            style={{
              background: "var(--glass)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "default",
            }}
          >
            <span style={{ fontSize: "1rem", flexShrink: 0 }}>📑</span>

            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  fontSize: "0.80rem",
                  color: "var(--cream)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  fontWeight: 500,
                }}
              >
                {doc.filename}
              </p>
              <p style={{ fontSize: "0.70rem", color: "var(--cream-dim)", opacity: 0.6, marginTop: 2 }}>
                {doc.chunk_count} chunks
              </p>
            </div>

            {/* Delete / Confirm */}
            <AnimatePresence mode="wait">
              {confirmId === doc.doc_id ? (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  style={{ display: "flex", gap: 6 }}
                >
                  <button
                    onClick={() => handleDelete(doc.doc_id)}
                    disabled={deletingId === doc.doc_id}
                    style={dangerBtn}
                  >
                    {deletingId === doc.doc_id ? "…" : "Yes"}
                  </button>
                  <button onClick={() => setConfirmId(null)} style={ghostBtn}>
                    No
                  </button>
                </motion.div>
              ) : (
                <motion.button
                  key="trash"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.45 }}
                  whileHover={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setConfirmId(doc.doc_id)}
                  title="Remove document"
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.95rem", padding: 2 }}
                >
                  🗑️
                </motion.button>
              )}
            </AnimatePresence>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

const dangerBtn: React.CSSProperties = {
  fontSize: "0.72rem",
  padding: "3px 9px",
  background: "rgba(200,60,60,0.2)",
  border: "1px solid rgba(200,60,60,0.5)",
  borderRadius: 6,
  color: "#e87070",
  cursor: "pointer",
};

const ghostBtn: React.CSSProperties = {
  fontSize: "0.72rem",
  padding: "3px 9px",
  background: "transparent",
  border: "1px solid var(--border)",
  borderRadius: 6,
  color: "var(--cream-dim)",
  cursor: "pointer",
};
