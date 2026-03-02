import json
import os
import shutil
import uuid
from pathlib import Path

import chromadb
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from chat import build_system_prompt, stream_answer
from ingestion import delete_document, get_collection, ingest_document, list_documents
from retrieval import search

load_dotenv()

app = FastAPI(title="RAG Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

chroma_client = chromadb.PersistentClient(path="./chroma_db")
collection = get_collection(chroma_client)

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".md"}


# ── Upload ──────────────────────────────────────────────────────────────────

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    suffix = Path(file.filename).suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{suffix}'. Allowed: {ALLOWED_EXTENSIONS}",
        )

    doc_id = str(uuid.uuid4())
    dest = UPLOAD_DIR / f"{doc_id}{suffix}"

    with dest.open("wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        chunk_count = ingest_document(str(dest), doc_id, file.filename, collection)
    except Exception as e:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Ingestion failed: {e}")

    return {"doc_id": doc_id, "filename": file.filename, "chunk_count": chunk_count}


# ── Documents ────────────────────────────────────────────────────────────────

@app.get("/documents")
def get_documents():
    return list_documents(collection)


@app.delete("/documents/{doc_id}")
def remove_document(doc_id: str):
    # Remove from vector store
    delete_document(doc_id, collection)

    # Remove uploaded file
    for f in UPLOAD_DIR.iterdir():
        if f.stem == doc_id:
            f.unlink(missing_ok=True)
            break

    return {"status": "deleted", "doc_id": doc_id}


# ── Chat ─────────────────────────────────────────────────────────────────────

class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    question: str
    history: list[Message] = []


@app.post("/chat")
def chat(req: ChatRequest):
    chunks = search(req.question, collection, n_results=5)
    system_prompt = build_system_prompt(chunks)
    history = [{"role": m.role, "content": m.content} for m in req.history]

    def event_stream():
        for token in stream_answer(system_prompt, history, req.question):
            # JSON-encode token so newlines don't break SSE line framing
            yield f"data: {json.dumps(token)}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
