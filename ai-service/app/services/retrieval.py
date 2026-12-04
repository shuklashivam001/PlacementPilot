import math
import re
from pathlib import Path


KNOWLEDGE_DIR = Path(__file__).resolve().parent.parent / "knowledge"
TOKEN_RE = re.compile(r"[a-z0-9]+")
STOP_WORDS = {
    "a", "about", "an", "and", "are", "as", "at", "be", "by", "can", "do", "for",
    "from", "how", "i", "in", "is", "it", "of", "on", "or", "should", "the", "this",
    "to", "what", "when", "where", "which", "why", "with", "you",
}


def _tokens(text: str) -> list[str]:
    return [word for word in TOKEN_RE.findall(text.lower()) if word not in STOP_WORDS and len(word) > 1]


def load_knowledge() -> list[dict[str, str]]:
    chunks = []
    for path in sorted(KNOWLEDGE_DIR.glob("*.md")):
        title = path.stem.replace("-", " ").title()
        section = "Overview"
        text_parts: list[str] = []
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.startswith("# "):
                title = line[2:].strip()
            elif line.startswith("## "):
                if text_parts:
                    chunks.append(_make_chunk(path, title, section, "\n".join(text_parts)))
                    text_parts = []
                section = line[3:].strip()
            elif line.strip():
                text_parts.append(line.strip())
        if text_parts:
            chunks.append(_make_chunk(path, title, section, "\n".join(text_parts)))
    return chunks


def _make_chunk(path: Path, title: str, section: str, content: str) -> dict[str, str]:
    section_id = re.sub(r"[^a-z0-9]+", "-", section.lower()).strip("-")
    return {
        "id": f"{path.stem}#{section_id}",
        "title": title,
        "section": section,
        "content": content[:3000],
    }


def retrieve(question: str, chunks: list[dict[str, str]], limit: int = 4) -> list[dict[str, str]]:
    query_terms = set(_tokens(question))
    if not query_terms or not chunks:
        return []

    tokenized = [_tokens(chunk["content"]) for chunk in chunks]
    document_frequency = {
        term: sum(term in set(words) for words in tokenized)
        for term in query_terms
    }
    average_length = sum(map(len, tokenized)) / max(len(tokenized), 1)
    scored = []
    for chunk, words in zip(chunks, tokenized):
        frequencies = {term: words.count(term) for term in query_terms}
        score = 0.0
        for term, frequency in frequencies.items():
            if not frequency:
                continue
            inverse_document_frequency = math.log(1 + (len(chunks) - document_frequency[term] + 0.5) / (document_frequency[term] + 0.5))
            denominator = frequency + 1.2 * (0.25 + 0.75 * len(words) / max(average_length, 1))
            score += inverse_document_frequency * frequency * 2.2 / denominator
        if score >= 0.35:
            scored.append((score, chunk))

    return [chunk for _, chunk in sorted(scored, key=lambda item: item[0], reverse=True)[:limit]]
