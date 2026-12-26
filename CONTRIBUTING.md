# Contributing to Sahifeh Borhan (مشارکت در صحیفه برهان)

Thank you for your interest in contributing to **Sahifeh Borhan (صحیفه برهان)** — *The Digital Living Soul of Nahj al-Balagha*.  
از همراهی و مشارکت شما در توسعه این پروژه ملی و فرهنگی صمیمانه سپاسگزاریم.

## High-Impact Ways to Contribute

1. **Nahj al-Balagha Knowledge Corpus (`data/knowledges/*.json`)**
   - Add verified Arabic sermons (*خطبه*), letters (*نامه*), and wisdoms (*حکمت*) with authentic Persian translations, linguistic root analysis (*تحلیل لغوی*), and citations to any of the 7 specialist agents (`1.json`–`7.json`).
   - Always cite exact sermon/letter/wisdom numbers (e.g., Subhi Salih numbering).
2. **Universal LLM Provider Adapters (`sahifeh_borhan/core/providers.py`)**
   - Add or refine local/cloud providers, streaming support, or custom OpenAI-compatible Iranian/global gateway presets.
   - **Security rule:** Never hardcode API keys or secrets; always pass keys via environment variables or runtime headers.
3. **Next.js 15 Illuminated Sanctuary UI (`web/`)**
   - Improve accessibility, RTL/LTR typography, 7-node cognitive tree animations, or citation export features.
4. **Feedback, Ideas & Theology/NLP Review**
   - Share suggestions in [GitHub Discussions](https://github.com/arshiaseyedjalili/Sahifeh-Borhan/discussions) or pick up an issue labeled `good first issue`.

## Local Development Setup

```bash
git clone https://github.com/arshiaseyedjalili/Sahifeh-Borhan.git
cd Sahifeh-Borhan
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[web,dev]"
pytest -v
```

For the Next.js 15 Studio:

```bash
cd web && npm install && npm run build
```

## Pull Request Checklist

- [ ] All Python tests pass (`pytest -v`).
- [ ] Next.js Studio builds cleanly (`cd web && npm run build`) if UI files were modified.
- [ ] Zero API keys, tokens, or `.env` files are included in the diff.
- [ ] Any new Nahj al-Balagha citations include verified Arabic text, Persian translation, and source number.
