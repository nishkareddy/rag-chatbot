import os
from typing import Generator

import anthropic

MODEL = "claude-sonnet-4-6"
MAX_HISTORY = 10  # keep last N turns for context


def build_system_prompt(context_chunks: list[dict]) -> str:
    if not context_chunks:
        return (
            "You are a helpful assistant. "
            "No documents have been uploaded yet. "
            "Politely ask the user to upload a document first."
        )

    context_text = "\n\n---\n\n".join(
        f"[Source: {c['filename']}, chunk {c['chunk_index']}]\n{c['text']}"
        for c in context_chunks
    )

    return f"""You are a knowledgeable assistant that answers questions strictly based on the provided document context.

Rules:
- Answer only using information found in the context below.
- If the answer is not in the context, say: "I couldn't find that information in the uploaded documents."
- Be concise, precise, and cite the source filename when relevant.
- Format your response with markdown where helpful (bold, lists, code blocks).

Context:
{context_text}"""


def stream_answer(
    system_prompt: str,
    history: list[dict],
    question: str,
) -> Generator[str, None, None]:
    client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])

    messages = history[-MAX_HISTORY:]
    messages = messages + [{"role": "user", "content": question}]

    with client.messages.stream(
        model=MODEL,
        max_tokens=1024,
        system=system_prompt,
        messages=messages,
    ) as stream:
        for text in stream.text_stream:
            yield text
