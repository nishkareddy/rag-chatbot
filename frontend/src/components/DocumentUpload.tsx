import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { uploadDocument, Document } from "../api";

interface Props {
  onUploaded: (doc: Document) => void;
}

export default function DocumentUpload({ onUploaded }: Props) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: "success" | "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleFile = useCallback(
    async (file: File) => {
      if (uploading) return;
      setUploading(true);
      setProgress(10);

      // Simulate progress while waiting
      const tick = setInterval(() => setProgress((p) => Math.min(p + 8, 85)), 300);

      try {
        const doc = await uploadDocument(file);
        clearInterval(tick);
        setProgress(100);
        setTimeout(() => { setProgress(0); setUploading(false); }, 600);
        showToast(`"${doc.filename}" ingested — ${doc.chunk_count} chunks`, "success");
        onUploaded(doc);
      } catch (e) {
        clearInterval(tick);
        setProgress(0);
        setUploading(false);
        showToast(e instanceof Error ? e.message : "Upload failed", "error");
      }
    },
    [uploading, onUploaded]
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            style={{
              position: "absolute",
              top: -48,
              left: 0,
              right: 0,
              padding: "8px 14px",
              borderRadius: "var(--radius-sm)",
              background: toast.type === "success" ? "rgba(201,168,76,0.15)" : "rgba(200,60,60,0.15)",
              border: `1px solid ${toast.type === "success" ? "var(--gold)" : "#c83c3c"}`,
              fontSize: "0.82rem",
              color: toast.type === "success" ? "var(--gold)" : "#e87070",
              zIndex: 10,
              textAlign: "center",
            }}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drop zone */}
      <motion.div
        animate={{
          borderColor: dragging
            ? "var(--gold)"
            : uploading
            ? "var(--gold-dim)"
            : "var(--border)",
          background: dragging ? "rgba(201,168,76,0.07)" : "var(--glass)",
        }}
        transition={{ duration: 0.15 }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        style={{
          border: "1.5px dashed var(--border)",
          borderRadius: "var(--radius)",
          padding: "22px 16px",
          textAlign: "center",
          cursor: uploading ? "default" : "pointer",
          transition: "background 0.15s",
          userSelect: "none",
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt,.md"
          style={{ display: "none" }}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }}
        />

        <AnimatePresence mode="wait">
          {uploading ? (
            <motion.div key="uploading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p style={{ fontSize: "0.82rem", color: "var(--cream-dim)", marginBottom: 10 }}>
                Processing document...
              </p>
              <div style={{ height: 4, background: "var(--navy-mid)", borderRadius: 2, overflow: "hidden" }}>
                <motion.div
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                  style={{ height: "100%", background: "var(--gold)", borderRadius: 2 }}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div style={{ fontSize: "1.6rem", marginBottom: 6, opacity: 0.7 }}>📄</div>
              <p style={{ fontSize: "0.82rem", color: "var(--cream-dim)", lineHeight: 1.5 }}>
                Drop a file or <span style={{ color: "var(--gold)" }}>browse</span>
              </p>
              <p style={{ fontSize: "0.72rem", color: "var(--cream-dim)", opacity: 0.6, marginTop: 4 }}>
                PDF · TXT · MD
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
