import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Document, listDocuments } from "./api";
import DocumentUpload from "./components/DocumentUpload";
import DocumentList from "./components/DocumentList";
import ChatWindow from "./components/ChatWindow";

export default function App() {
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    listDocuments().then(setDocuments).catch(() => {});
  }, []);

  const handleUploaded = (doc: Document) => {
    setDocuments((prev) => {
      const exists = prev.find((d) => d.doc_id === doc.doc_id);
      return exists ? prev : [doc, ...prev];
    });
  };

  const handleDeleted = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.doc_id !== docId));
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "var(--navy)",
        overflow: "hidden",
      }}
    >
      {/* ── Sidebar ── */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        style={{
          width: 280,
          flexShrink: 0,
          borderRight: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          background: "rgba(15,27,45,0.95)",
          backdropFilter: "blur(20px)",
        }}
      >
        {/* Logo / Brand */}
        <div
          style={{
            padding: "28px 22px 20px",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "1.5rem",
              fontWeight: 500,
              color: "var(--cream)",
              letterSpacing: "-0.01em",
            }}
          >
            Lexis
          </h1>
          <p style={{ fontSize: "0.72rem", color: "var(--cream-dim)", opacity: 0.5, marginTop: 3 }}>
            Document Intelligence
          </p>
        </div>

        {/* Upload */}
        <div style={{ padding: "18px 18px 12px" }}>
          <p
            style={{
              fontSize: "0.68rem",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "var(--gold)",
              opacity: 0.7,
              marginBottom: 10,
            }}
          >
            Upload
          </p>
          <DocumentUpload onUploaded={handleUploaded} />
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: "var(--border)", margin: "4px 18px" }} />

        {/* Document library */}
        <div style={{ flex: 1, padding: "14px 18px", overflowY: "auto" }}>
          <p
            style={{
              fontSize: "0.68rem",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "var(--gold)",
              opacity: 0.7,
              marginBottom: 10,
            }}
          >
            Library ({documents.length})
          </p>
          <DocumentList documents={documents} onDeleted={handleDeleted} />
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "14px 18px",
            borderTop: "1px solid var(--border)",
            fontSize: "0.68rem",
            color: "var(--cream-dim)",
            opacity: 0.35,
            textAlign: "center",
          }}
        >
          Powered by Claude &amp; ChromaDB
        </div>
      </motion.aside>

      {/* ── Main chat area ── */}
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            padding: "16px 28px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "rgba(15,27,45,0.7)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: documents.length > 0 ? "#4ade80" : "#6b7280",
              boxShadow: documents.length > 0 ? "0 0 8px #4ade80" : "none",
              transition: "all 0.3s",
            }}
          />
          <span style={{ fontSize: "0.80rem", color: "var(--cream-dim)", opacity: 0.6 }}>
            {documents.length > 0
              ? `${documents.length} document${documents.length > 1 ? "s" : ""} loaded`
              : "No documents loaded — upload one to get started"}
          </span>
        </div>

        {/* Chat */}
        <div style={{ flex: 1, overflow: "hidden" }}>
          <ChatWindow />
        </div>
      </motion.main>
    </div>
  );
}
