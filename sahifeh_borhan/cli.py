"""Sahifeh Borhan (صحیفه برهان) CLI — Universal Local & Cloud Nahj al-Balagha Wisdom Council."""

from __future__ import annotations

from typing import Optional
import click
try:
    from dotenv import load_dotenv
except ImportError:
    def load_dotenv() -> bool:
        return False
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

from . import __version__
from .core.council import SahifehCouncil
from .core.knowledge import NahjKnowledgeBase
from .core.providers import ProviderConfig, UniversalLLMClient, list_provider_presets, resolve_config_from_env

load_dotenv()
console = Console()


@click.group()
@click.version_option(__version__, prog_name="sahifeh")
def cli() -> None:
    """Sahifeh Borhan (صحیفه برهان) — The Digital Living Soul of Nahj al-Balagha."""


@cli.command("providers")
def cmd_providers() -> None:
    """List all supported local (Ollama/vLLM/LM Studio/Offline) & cloud LLM providers."""
    tbl = Table(title="Sahifeh Borhan v2.0 — Universal Local & Cloud LLM Providers", border_style="cyan")
    tbl.add_column("ID", style="bold cyan")
    tbl.add_column("Name", style="white")
    tbl.add_column("Type", style="yellow")
    tbl.add_column("Default Model", style="green")
    tbl.add_column("API Key?", justify="center")
    for p in list_provider_presets():
        tbl.add_row(
            p["id"],
            p["name"],
            p["locality"].upper(),
            p["default_model"],
            "Required" if p["requires_api_key"] else "Optional / None",
        )
    console.print(tbl)


@cli.command("tree")
def cmd_tree() -> None:
    """Display the 7-Agent Hierarchical Nahj al-Balagha Cognitive Tree."""
    kb = NahjKnowledgeBase()
    tbl = Table(title="Sahifeh Borhan — 7-Agent Nahj al-Balagha Cognitive Council", border_style="yellow")
    tbl.add_column("ID", justify="center", style="bold yellow")
    tbl.add_column("Role (FA)", style="bold cyan")
    tbl.add_column("Role (EN)", style="white")
    tbl.add_column("Children", style="dim")
    tbl.add_column("Passages", justify="right", style="green")
    for n in kb.get_tree_payload():
        tbl.add_row(str(n["id"]), n["role_fa"], n["role_en"], str(n["children"]), str(n["citations_count"]))
    console.print(tbl)


@cli.command("knowledge")
@click.option("--query", "-q", default="", help="Search Arabic/Persian Nahj al-Balagha citations.")
@click.option("--agent", default=None, type=int, help="Filter by Agent ID (1..7).")
def cmd_knowledge(query: str, agent: Optional[int]) -> None:
    """Explore & search authentic Nahj al-Balagha passages across the 7 knowledge graphs."""
    kb = NahjKnowledgeBase()
    cits = kb.search_citations(query or "حکمت", agent_ids=[agent] if agent else None, limit=6)
    for c in cits:
        console.print(
            Panel(
                f"[bold yellow]{c['arabic_text']}[/bold yellow]\n\n"
                f"[white]{c['persian_translation']}[/white]\n\n"
                f"[dim]Agent #{c['agent_id']} ({c['agent_role_fa']}) · {c['category']} {c['number']}[/dim]",
                border_style="cyan",
            )
        )


@cli.command("ask")
@click.argument("question")
@click.option("--provider", default=None, help="ollama | lmstudio | vllm | gemini | openai | anthropic | openrouter | deepseek | groq | custom | offline")
@click.option("--api-key", default=None, help="Optional API key (or set SAHIFEH_API_KEY in .env).")
@click.option("--base-url", default=None, help="Optional custom/local OpenAI-compatible base URL.")
@click.option("--model", default=None, help="Optional model identifier.")
@click.option("--tone", default="classical", type=click.Choice(["classical", "youth"]), show_default=True)
def cmd_ask(
    question: str,
    provider: Optional[str],
    api_key: Optional[str],
    base_url: Optional[str],
    model: Optional[str],
    tone: str,
) -> None:
    """Consult the 7-Agent Digital Soul of Nahj al-Balagha with ANY local or cloud model."""
    env_cfg = resolve_config_from_env()
    cfg = ProviderConfig(
        provider=provider or env_cfg.provider,
        api_key=api_key or env_cfg.api_key,
        base_url=base_url or env_cfg.base_url,
        model=model or env_cfg.model,
    ).resolved()
    council = SahifehCouncil()
    res = council.ask(question, provider_config=cfg, tone=tone)
    console.print(
        Panel(
            res.answer,
            title=f"Sahifeh Borhan · Provider={res.provider} ({res.model}) · Trace={res.trace} · {res.elapsed_ms}ms",
            border_style="yellow",
        )
    )


@cli.command("test-provider")
@click.option("--provider", required=True, help="Provider ID to test.")
@click.option("--api-key", default="", help="API key (if required).")
@click.option("--base-url", default="", help="Custom/local endpoint URL.")
@click.option("--model", default="", help="Model name.")
def cmd_test_provider(provider: str, api_key: str, base_url: str, model: str) -> None:
    """Ping any local or cloud LLM endpoint to verify live readiness."""
    cfg = ProviderConfig(provider=provider, api_key=api_key, base_url=base_url, model=model).resolved()
    result = UniversalLLMClient(cfg).ping()
    if result.get("ok"):
        console.print(f"[bold green]✔ Connected to {result['provider']} ({result['model']})[/bold green]")
    else:
        console.print(f"[bold red]✖ Failed ({result['provider']}): {result.get('error')}[/bold red]")


@cli.command("serve")
@click.option("--host", default="0.0.0.0", show_default=True)
@click.option("--port", default=8051, show_default=True)
def cmd_serve(host: str, port: int) -> None:
    """Launch the Sahifeh Borhan FastAPI backend powering the Next.js 15 Illuminated Studio."""
    import uvicorn
    console.print(f"[bold cyan]Starting Sahifeh Borhan (صحیفه برهان) API on http://{host}:{port}[/bold cyan]")
    uvicorn.run("sahifeh_borhan.api:app", host=host, port=port, reload=False)


if __name__ == "__main__":
    cli()
