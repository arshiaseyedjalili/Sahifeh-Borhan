"""Nahj al-Balagha 7-Node Knowledge Corpus, Arabic/Persian Normalizer & BM25 Semantic Retriever."""

from __future__ import annotations

from collections import Counter
from dataclasses import dataclass, field
import json
import math
from pathlib import Path
import re
from typing import Any, Dict, List, Optional, Tuple


_CHAR_NORM = str.maketrans({
    "ك": "ک",
    "ي": "ی",
    "ى": "ی",
    "ة": "ه",
    "ۀ": "ه",
    "أ": "ا",
    "إ": "ا",
    "ٱ": "ا",
    "آ": "ا",
    "ؤ": "و",
    "ئ": "ی",
    "ـ": "",
})
_DIACRITICS_RE = re.compile(r"[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]")
_TOKEN_RE = re.compile(r"[\w\u0600-\u06FF]+")


def normalize_persian_arabic(text: str) -> str:
    if not text:
        return ""
    s = _DIACRITICS_RE.sub("", text).translate(_CHAR_NORM).lower()
    return re.sub(r"\s+", " ", s).strip()


def tokenize(text: str) -> List[str]:
    return _TOKEN_RE.findall(normalize_persian_arabic(text))


AGENT_EN_ROLES: Dict[int, str] = {
    1: "Grand Wisdom Synthesizer",
    2: "Spiritual Psychologist",
    3: "Islamic Jurist & Justice Scholar",
    4: "Child Upbringing & Tarbiyah Specialist",
    5: "Marriage & Family Counselor",
    6: "Child Rights Advocate",
    7: "Women's Dignity & Rights Scholar",
}

AGENT_DOMAIN_HINTS: Dict[int, List[str]] = {
    1: ["حکمت", "اخلاق", "تقوی", "زندگی", "معنا", "خدا", "ایمان", "نهج البلاغه", "wisdom", "meaning", "soul"],
    2: ["روان", "دل", "قلب", "اضطراب", "خستگی", "عقل", "صبر", "آرامش", "روح", "psychology", "heart", "anxiety", "patience"],
    3: ["حقوق", "عدالت", "قانون", "ظلم", "حاکم", "جامعه", "مدیریت", "اداری", "justice", "law", "rights", "governance"],
    4: ["کودک", "فرزند", "تربیت", "پدر", "مادر", "نوجوان", "همنشین", "پسرم", "parenting", "child", "upbringing", "youth"],
    5: ["همسر", "ازدواج", "زوج", "خانواده", "محبت", "عشق", "اختلاف", "طلاق", "marriage", "spouse", "family", "love"],
    6: ["حق کودک", "حقوق کودک", "فرزندان", "آموزش کودک", "امنیت کودک", "child rights", "education"],
    7: ["زن", "زنان", "بانوان", "حقوق زن", "مالکیت زن", "کرامت زن", "همسر", "women", "woman", "dignity"],
}


@dataclass
class CitationEntry:
    agent_id: int
    agent_role_fa: str
    agent_role_en: str
    category: str
    number: str
    arabic_text: str
    persian_translation: str
    keywords: List[str] = field(default_factory=list)
    insights: List[str] = field(default_factory=list)
    raw_text: str = ""


def _flatten_strings(obj: Any, limit: int = 12) -> List[str]:
    out: List[str] = []
    if isinstance(obj, str):
        if len(obj.strip()) > 3:
            out.append(obj.strip())
    elif isinstance(obj, list):
        for item in obj:
            out.extend(_flatten_strings(item, limit))
            if len(out) >= limit:
                break
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(v, str) and len(v.strip()) > 3:
                out.append(f"{k}: {v.strip()}")
            else:
                out.extend(_flatten_strings(v, limit))
            if len(out) >= limit:
                break
    return out[:limit]


class NahjKnowledgeBase:
    """Structured multi-agent knowledge corpus grounded in Nahj al-Balagha sermons, letters & wisdoms."""

    def __init__(self, data_dir: str | Path | None = None) -> None:
        self.data_dir = Path(data_dir) if data_dir else (Path(__file__).resolve().parents[2] / "data")
        self.structure: Dict[str, Dict[str, Any]] = {}
        self.knowledges: Dict[int, Dict[str, Any]] = {}
        self.tone_prompts: Dict[str, Dict[str, str]] = {}
        self.citations: List[CitationEntry] = []
        self._agent_docs: Dict[int, Counter] = {}
        self._df: Counter = Counter()
        self._avgdl: float = 1.0
        self.load()

    def load(self) -> None:
        struct_path = self.data_dir / "agent_structure.json"
        if struct_path.exists():
            self.structure = json.loads(struct_path.read_text(encoding="utf-8"))

        tp_path = self.data_dir / "tone_prompts.json"
        if tp_path.exists():
            self.tone_prompts = json.loads(tp_path.read_text(encoding="utf-8"))

        kdir = self.data_dir / "knowledges"
        self.knowledges = {}
        self.citations = []
        self._agent_docs = {}
        self._df = Counter()

        for aid_str, info in self.structure.items():
            aid = int(aid_str)
            p = kdir / f"{aid}.json"
            data = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
            self.knowledges[aid] = data
            self._extract_citations(aid, info.get("role", f"Agent {aid}"), data)

            hint_text = " ".join(AGENT_DOMAIN_HINTS.get(aid, []))
            full_text = f"{info.get('role', '')} {AGENT_EN_ROLES.get(aid, '')} {hint_text} {json.dumps(data, ensure_ascii=False)}"
            tf = Counter(tokenize(full_text))
            self._agent_docs[aid] = tf
            for term in tf.keys():
                self._df[term] += 1

        lens = [sum(tf.values()) for tf in self._agent_docs.values()]
        self._avgdl = sum(lens) / max(1, len(lens))

    def _extract_citations(self, aid: int, role_fa: str, data: Dict[str, Any]) -> None:
        for key, block in data.items():
            if not isinstance(block, dict):
                continue
            arabic = str(block.get("متن_اصلی") or block.get("متن_کلیدی") or "").strip()
            translation = str(block.get("ترجمه") or "").strip()
            number = str(block.get("شماره") or (key.split("_")[1] if "_" in key else "")).strip()
            if not arabic and not translation:
                continue
            kw_list: List[str] = []
            for k, v in block.items():
                if "کلیدواژه" in k and isinstance(v, list):
                    kw_list.extend(str(x) for x in v)
            insights = _flatten_strings(
                {k: v for k, v in block.items() if k not in ("متن_اصلی", "متن_کلیدی", "ترجمه", "شماره")},
                limit=6,
            )
            self.citations.append(
                CitationEntry(
                    agent_id=aid,
                    agent_role_fa=role_fa,
                    agent_role_en=AGENT_EN_ROLES.get(aid, role_fa),
                    category=key.replace("_", " "),
                    number=number,
                    arabic_text=arabic,
                    persian_translation=translation,
                    keywords=kw_list,
                    insights=insights,
                    raw_text=json.dumps(block, ensure_ascii=False),
                )
            )

    def score_agents(self, query: str) -> Dict[int, float]:
        """Compute BM25 + domain-hint relevance scores for all 7 cognitive agents."""
        q_toks = tokenize(query)
        n_docs = max(1, len(self._agent_docs))
        k1, b = 1.5, 0.75
        scores: Dict[int, float] = {}

        for aid, tf in self._agent_docs.items():
            dl = sum(tf.values())
            score = 0.0
            for term in q_toks:
                f = tf.get(term, 0)
                if f > 0:
                    df = self._df.get(term, 0)
                    idf = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))
                    denom = f + k1 * (1.0 - b + b * (dl / max(1.0, self._avgdl)))
                    score += idf * (f * (k1 + 1.0) / denom)
            # Boost exact domain hint matches
            q_norm = normalize_persian_arabic(query)
            for hint in AGENT_DOMAIN_HINTS.get(aid, []):
                if normalize_persian_arabic(hint) in q_norm:
                    score += 2.2
            scores[aid] = round(score, 4)
        return scores

    def search_citations(self, query: str, agent_ids: Optional[List[int]] = None, limit: int = 5) -> List[Dict[str, Any]]:
        """Retrieve exact Arabic + Persian Nahj al-Balagha passages matching the query."""
        q_toks = set(tokenize(query))
        scored: List[Tuple[float, CitationEntry]] = []
        seen_arabic = set()

        for c in self.citations:
            if agent_ids and c.agent_id not in agent_ids:
                continue
            if c.arabic_text in seen_arabic:
                continue
            doc_toks = set(tokenize(f"{c.arabic_text} {c.persian_translation} {' '.join(c.keywords)} {c.raw_text}"))
            overlap = len(q_toks & doc_toks)
            score = float(overlap)
            if agent_ids and c.agent_id in agent_ids:
                score += 0.5
            scored.append((score, c))
            seen_arabic.add(c.arabic_text)

        scored.sort(key=lambda x: x[0], reverse=True)
        return [
            {
                "agent_id": c.agent_id,
                "agent_role_fa": c.agent_role_fa,
                "agent_role_en": c.agent_role_en,
                "category": c.category,
                "number": c.number,
                "arabic_text": c.arabic_text,
                "persian_translation": c.persian_translation,
                "keywords": c.keywords[:6],
                "insights": c.insights[:4],
                "relevance": round(sc, 3),
            }
            for sc, c in scored[:limit]
        ]

    def get_tree_payload(self) -> List[Dict[str, Any]]:
        depths = {1: 0, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2, 7: 2}
        nodes = []
        for aid_str, info in sorted(self.structure.items(), key=lambda kv: int(kv[0])):
            aid = int(aid_str)
            nodes.append({
                "id": aid,
                "role_fa": info.get("role", f"عامل {aid}"),
                "role_en": AGENT_EN_ROLES.get(aid, f"Agent {aid}"),
                "depth": depths.get(aid, 2),
                "children": info.get("children", []),
                "citations_count": sum(1 for c in self.citations if c.agent_id == aid),
            })
        return nodes
