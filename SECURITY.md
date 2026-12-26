# Security Policy — Sahifeh Borhan (صحیفه برهان)

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `main` (latest release) | :white_check_mark: |
| Older commits | :x: |

## Security Practices

- **Zero Hardcoded Secrets:** API keys for cloud LLM providers are never stored in code or git history. Always pass keys via local `.env` (gitignored), CLI flags, or Studio runtime headers.
- **Local-First Privacy:** Full offline operation is supported via `ollama`, `vllm`, `lmstudio`, or the built-in `offline` verified knowledge-graph council.

## Reporting a Vulnerability

Please **do not** open a public GitHub Issue for security vulnerabilities or leaked credentials.

Instead, report responsibly via email to **seyedjalili.ai@gmail.com** with:
1. Repository name (`arshiaseyedjalili/Sahifeh-Borhan`) and affected file/version.
2. Clear reproduction steps or proof-of-concept.
3. Suggested mitigation (if available).

We acknowledge reports within **48 hours** and coordinate a verified patch before public disclosure.
