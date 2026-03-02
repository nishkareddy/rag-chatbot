# Lexis — RAG Chatbot

A portfolio-grade Retrieval-Augmented Generation chatbot. Upload PDFs or text files and ask natural-language questions — answers are grounded in your documents.


<img width="1437" height="658" alt="image" src="https://github.com/user-attachments/assets/32c35df7-e1ab-4d68-9f7e-5ff4f7b01632" />



## Stack

| Layer | Technology |
|-------|-----------|
| LLM | Claude claude-sonnet-4-6 (Anthropic) |
| Vector store | ChromaDB (local, persistent) |
| Embeddings | all-MiniLM-L6-v2 (local, free) |
| Backend | Python + FastAPI |
| Frontend | React + TypeScript + Vite |
| Animations | Framer Motion |

## Quick Start

### 1. Clone & set up environment
```bash
cp .env.example .env
# Add your ANTHROPIC_API_KEY to .env
```

### 2. Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
# Runs on http://localhost:8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

## Usage

1. Open `http://localhost:5173`
2. Upload a PDF or `.txt` file via the sidebar
3. Ask questions in the chat — Claude answers using only your document content
4. Delete documents from the sidebar when done

## Architecture

```
Upload:  File → parse → chunk (600 chars, 100 overlap) → embed → ChromaDB

Query:   Question → embed → top-5 chunks → Claude prompt → streaming response
```
