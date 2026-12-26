"""Comprehensive test suite for Sahifeh Borhan v2.0 (Universal Providers + 7-Agent Council + Corpus + CLI)."""

from __future__ import annotations

from unittest.mock import MagicMock, patch
from click.testing import CliRunner

from sahifeh_borhan.cli import cli
from sahifeh_borhan.core.council import SahifehCouncil
from sahifeh_borhan.core.knowledge import NahjKnowledgeBase, normalize_persian_arabic
from sahifeh_borhan.core.providers import (
    PROVIDER_PRESETS,
    ProviderConfig,
    UniversalLLMClient,
    list_provider_presets,
)


def test_knowledge_base_loads_all_7_agents_and_citations():
    kb = NahjKnowledgeBase()
    assert len(kb.structure) == 7
    assert len(kb.citations) >= 10
    assert normalize_persian_arabic("كَلِمَةُ الحَقِّ يَهدي") == "کلمه الحق یهدی"

    scores = kb.score_agents("تربیت کودک و نقش همنشین در ایمان فرزند")
    assert scores[4] > 0.0
    cits = kb.search_citations("حقوق زن و کرامت", limit=3)
    assert len(cits) >= 1


def test_all_11_provider_presets_present():
    presets = {p["id"] for p in list_provider_presets()}
    for expected in ("ollama", "lmstudio", "vllm", "gemini", "openai", "anthropic", "openrouter", "deepseek", "groq", "custom", "offline"):
        assert expected in presets
    assert PROVIDER_PRESETS["ollama"].requires_api_key is False
    assert PROVIDER_PRESETS["gemini"].requires_api_key is True


def test_offline_council_multi_agent_routing():
    council = SahifehCouncil()
    res = council.ask("در تربیت کودک و حقوق فرزندان، نهج‌البلاغه چه توصیه‌ای دارد؟", tone="classical")
    assert res.provider == "offline"
    assert 1 in res.trace
    assert len(res.trace) >= 2
    assert len(res.citations) >= 1
    assert "نهج‌البلاغه" in res.answer


def test_universal_llm_dispatches_openai_ollama_gemini_anthropic():
    # 1. Local Ollama (no API key needed)
    with patch("requests.post") as mock_post:
        mock_post.return_value = MagicMock(status_code=200, json=lambda: {"message": {"content": "پاسخ محلی Ollama"}})
        client = UniversalLLMClient(ProviderConfig(provider="ollama", model="qwen2.5:14b"))
        assert client.complete("sys", "usr") == "پاسخ محلی Ollama"
        assert "/api/chat" in mock_post.call_args[0][0]

    # 2. Custom OpenAI-compatible gateway (e.g. AvalAI / Liara / LM Studio)
    with patch("requests.post") as mock_post:
        mock_post.return_value = MagicMock(status_code=200, json=lambda: {"choices": [{"message": {"content": "پاسخ سفارشی"}}]})
        client = UniversalLLMClient(ProviderConfig(provider="custom", base_url="https://api.avalai.ir/v1", api_key="test-k", model="gpt-4o-mini"))
        assert client.complete("sys", "usr") == "پاسخ سفارشی"
        assert mock_post.call_args[0][0] == "https://api.avalai.ir/v1/chat/completions"

    # 3. Google Gemini
    with patch("requests.post") as mock_post:
        mock_post.return_value = MagicMock(
            status_code=200,
            json=lambda: {"candidates": [{"content": {"parts": [{"text": "پاسخ جمنای"}]}}]},
        )
        client = UniversalLLMClient(ProviderConfig(provider="gemini", api_key="test-g"))
        assert client.complete("sys", "usr") == "پاسخ جمنای"

    # 4. Anthropic Claude
    with patch("requests.post") as mock_post:
        mock_post.return_value = MagicMock(status_code=200, json=lambda: {"content": [{"type": "text", "text": "پاسخ کلود"}]})
        client = UniversalLLMClient(ProviderConfig(provider="anthropic", api_key="test-a"))
        assert client.complete("sys", "usr") == "پاسخ کلود"


def test_cli_commands():
    runner = CliRunner()
    assert runner.invoke(cli, ["providers"]).exit_code == 0
    assert runner.invoke(cli, ["tree"]).exit_code == 0
    res_ask = runner.invoke(cli, ["ask", "آرامش دل و حکمت در نهج‌البلاغه", "--provider", "offline", "--tone", "youth"])
    assert res_ask.exit_code == 0
    assert "offline" in res_ask.output
