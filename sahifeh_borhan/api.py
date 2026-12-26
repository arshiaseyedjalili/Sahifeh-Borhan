"""Sahifeh Borhan (صحیفه برهان) FastAPI Backend — Universal Multi-Provider + 7-Agent Council API."""

from __future__ import annotations

import os
from typing import Any, Dict, List, Optional
try:
    from dotenv import load_dotenv
except ImportError:
    def load_dotenv() -> bool:
        return False
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from . import __version__
from .core.council import SahifehCouncil
from .core.knowledge import NahjKnowledgeBase
from .core.providers import ProviderConfig, UniversalLLMClient, list_provider_presets, resolve_config_from_env

load_dotenv()

app = FastAPI(
    title="Sahifeh Borhan (صحیفه برهان) — Digital Living Soul of Nahj al-Balagha API",
    version=__version__,
    description="Hierarchical 7-Agent Nahj al-Balagha Wisdom Council with Universal Local & Cloud LLM Plug-In Support.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_KB = NahjKnowledgeBase()
_COUNCIL = SahifehCouncil(_KB)


class ProviderOverrides(BaseModel):
    provider: Optional[str] = None
    api_key: Optional[str] = None
    base_url: Optional[str] = None
    model: Optional[str] = None
    temperature: float = 0.35


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    tone: str = Field(default="classical", pattern="^(classical|youth)$")
    multi_step: bool = True
    provider_config: Optional[ProviderOverrides] = None


@app.get("/api/health")
async def health() -> Dict[str, Any]:
    env_cfg = resolve_config_from_env()
    return {
        "status": "ok",
        "service": "Sahifeh Borhan (صحیفه برهان)",
        "version": __version__,
        "agents_loaded": len(_KB.structure),
        "citations_indexed": len(_KB.citations),
        "default_provider": env_cfg.provider,
        "default_model": env_cfg.model,
    }


@app.get("/api/providers")
async def api_providers() -> Dict[str, Any]:
    return {"providers": list_provider_presets()}


@app.get("/api/tree")
async def api_tree() -> Dict[str, Any]:
    return {"nodes": _KB.get_tree_payload()}


@app.get("/api/knowledge")
async def api_knowledge_search(q: str = "", agent_id: Optional[int] = None, limit: int = 12) -> Dict[str, Any]:
    aids = [agent_id] if agent_id else None
    if q.strip():
        return {"citations": _KB.search_citations(q, agent_ids=aids, limit=limit)}
    out = [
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
        }
        for c in _KB.citations
        if not aids or c.agent_id in aids
    ]
    return {"citations": out[:limit]}


@app.post("/api/provider/test")
async def api_provider_test(req: ProviderOverrides) -> Dict[str, Any]:
    env_cfg = resolve_config_from_env()
    cfg = ProviderConfig(
        provider=req.provider or env_cfg.provider,
        api_key=req.api_key or env_cfg.api_key,
        base_url=req.base_url or env_cfg.base_url,
        model=req.model or env_cfg.model,
        temperature=req.temperature,
    ).resolved()
    return UniversalLLMClient(cfg).ping()


@app.post("/api/chat")
async def api_chat(req: ChatRequest) -> Dict[str, Any]:
    env_cfg = resolve_config_from_env()
    ov = req.provider_config
    cfg = ProviderConfig(
        provider=(ov.provider if ov and ov.provider else env_cfg.provider),
        api_key=(ov.api_key if ov and ov.api_key else env_cfg.api_key),
        base_url=(ov.base_url if ov and ov.base_url else env_cfg.base_url),
        model=(ov.model if ov and ov.model else env_cfg.model),
        temperature=(ov.temperature if ov else env_cfg.temperature),
    ).resolved()
    try:
        res = _COUNCIL.ask(req.message, provider_config=cfg, tone=req.tone, multi_step=req.multi_step)
        return res.to_dict()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"LLM provider error ({cfg.provider}): {exc}") from exc
