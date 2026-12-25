# ⚡ agent-bypass-worker

[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/arianradshan1-cloud/agent-bypass-worker)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Cloudflare Workers](https://img.shields.io/badge/Runtime-Cloudflare%20Workers-F38020?logo=cloudflare)](https://workers.cloudflare.com/)
[![Zero Config](https://img.shields.io/badge/Setup-1--Click%20Deploy-success)](#-1-click-deployment)

> **Ultra-fast, zero-overhead, serverless reverse-proxy worker designed specifically for AI Coding Agents and developer CLIs.** Bypass 403 Forbidden errors, geographic sanctions, strict region blocks, and local ISP censorship with zero monthly cost.

---

## 🎯 Why agent-bypass-worker?

Modern AI developer tools (`Claude Code`, `OpenAI Codex`, `Cursor`, `Hermes Agent`, `Aider`, `Gemini CLI`) frequently fail in sanctioned or restricted regions (Iran, China, Russia, parts of Europe) due to:
1. **HTTP 403 Forbidden / Country Blocked** responses from AI provider APIs.
2. **Local censorship** blocking endpoints like `api.telegram.org` or Anthropic servers.
3. **High latency and unstable connections** when using bulky traditional VPNs.

**`agent-bypass-worker`** solves this permanently by deploying a lightweight, high-performance edge proxy on Cloudflare's global anycast network (300+ cities worldwide).

---

## 🚀 Key Features

- ⚡ **1-Click Free Deployment:** Deploy directly to Cloudflare Workers with zero CLI or credit card required.
- 🌊 **Native SSE & Streaming Support:** Real-time token streaming works seamlessly for Claude Code, Codex, and ChatGPT.
- 🛡️ **Zero-Logging Privacy:** No logs, no telemetry, no caching. API keys and payloads pass straight through.
- 🌐 **Header Sanitization:** Automatically scrubs Cloudflare geolocation and connection headers (`cf-ipcountry`, `cf-connecting-ip`) that trigger AI provider 403 blocks.
- 🤖 **Universal Multi-Provider Support:** Single worker URL routes to all major AI and bot APIs via intuitive path prefixes:
  - `/anthropic` or `/v1/claude` ➔ **Anthropic API** (Claude Code, Sonnet 3.7)
  - `/openai` or `/v1/openai` ➔ **OpenAI API** (Codex, GPT-4o)
  - `/gemini` or `/v1/gemini` ➔ **Google Generative AI** (Gemini 2.5/3)
  - `/deepseek` ➔ **DeepSeek API**
  - `/groq` ➔ **GroqCloud API** (Llama 3 ultra-fast inference)
  - `/telegram` ➔ **Telegram Bot API** (Hermes Agent / Bot polling & webhooks)

---

## ⚡ 1-Click Deployment

Click the button below to deploy your private worker in under 60 seconds:

[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/arianradshan1-cloud/agent-bypass-worker)

Or manually:
1. Fork or clone this repository.
2. In the [Cloudflare Dashboard](https://dash.cloudflare.com), go to **Workers & Pages** ➔ **Create Application**.
3. Paste the contents of [`worker.js`](worker.js) and click **Save and Deploy**.
4. *(Recommended)* Bind a Custom Domain under **Settings ➔ Domains & Routes** if your ISP restricts default `workers.dev` subdomains.

---

## 🛠️ Usage & Integration Examples

Once deployed, your worker URL will look like:
`https://your-worker-name.workers.dev` (or your custom domain).

### 1. Claude Code CLI
```bash
export ANTHROPIC_BASE_URL="https://your-worker-name.workers.dev/anthropic"
claude
```

### 2. OpenAI / Cursor / Aider
```bash
export OPENAI_BASE_URL="https://your-worker-name.workers.dev/openai/v1"
```

### 3. Google Gemini (Hermes / Python)
```bash
export GEMINI_API_BASE="https://your-worker-name.workers.dev/gemini"
```

### 4. Telegram Bot API (Hermes Agent & Bots)
In your `config.yaml`:
```yaml
platforms:
  telegram:
    extra:
      base_url: "https://your-worker-name.workers.dev/telegram/bot"
      base_file_url: "https://your-worker-name.workers.dev/telegram/file/bot"
```

---

## 🔒 Security & Privacy

- **No Storage:** Worker does not use KV, D1, or Vectorize. Everything is processed purely in memory.
- **Pass-through Authentication:** Your `Authorization: Bearer <KEY>` or `x-api-key` is forwarded directly to the upstream provider without inspection.

---

## 📄 License

MIT License © 2026 [Arian](https://github.com/arianradshan1-cloud)
