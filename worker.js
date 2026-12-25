/**
 * agent-bypass-worker ⚡
 * Ultra-fast, zero-overhead Cloudflare Worker proxy for AI Coding Agents.
 * 
 * Supports transparent reverse-proxying for:
 *  - Anthropic API (Claude Code / Claude CLI)
 *  - OpenAI API (Codex, GPT-4o, ChatGPT CLI)
 *  - Google Generative AI (Gemini CLI / API)
 *  - Groq Cloud API
 *  - DeepSeek API
 *  - Telegram Bot API (Hermes, Telegram Gateway, Bots)
 * 
 * Features:
 *  - Zero-log, zero-caching privacy
 *  - Full SSE / Streaming support (Server-Sent Events)
 *  - Automated CORS handling
 *  - Path prefix routing or Host-header dynamic routing
 */

const ROUTE_MAP = {
  '/v1/claude': 'https://api.anthropic.com',
  '/anthropic': 'https://api.anthropic.com',
  '/v1/openai': 'https://api.openai.com',
  '/openai': 'https://api.openai.com',
  '/v1/gemini': 'https://generativelanguage.googleapis.com',
  '/gemini': 'https://generativelanguage.googleapis.com',
  '/v1/groq': 'https://api.groq.com',
  '/groq': 'https://api.groq.com',
  '/v1/deepseek': 'https://api.deepseek.com',
  '/deepseek': 'https://api.deepseek.com',
  '/telegram': 'https://api.telegram.org',
  '/bot': 'https://api.telegram.org/bot'
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Expose-Headers': '*'
};

export default {
  async fetch(request, env) {
    // 1. Handle CORS Preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS
      });
    }

    const url = new URL(request.url);
    const pathname = url.pathname;

    // 2. Health check & landing info
    if (pathname === '/' || pathname === '/health') {
      return new Response(JSON.stringify({
        status: 'online',
        service: 'agent-bypass-worker',
        version: '1.0.0',
        author: 'arianradshan1-cloud',
        supported_providers: [
          'Anthropic (/anthropic)',
          'OpenAI (/openai)',
          'Gemini (/gemini)',
          'DeepSeek (/deepseek)',
          'Groq (/groq)',
          'Telegram Bot API (/telegram)'
        ],
        documentation: 'https://github.com/arianradshan1-cloud/agent-bypass-worker'
      }, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...CORS_HEADERS
        }
      });
    }

    // 3. Resolve Target Origin & Upstream Path
    let targetOrigin = null;
    let targetPath = pathname;

    // Check path prefix routing
    for (const [prefix, origin] of Object.entries(ROUTE_MAP)) {
      if (pathname.startsWith(prefix)) {
        targetOrigin = origin;
        targetPath = pathname.slice(prefix.length) || '/';
        break;
      }
    }

    // Dynamic Host header fallback or default provider override
    if (!targetOrigin) {
      const customTarget = request.headers.get('x-target-host');
      if (customTarget) {
        targetOrigin = customTarget.startsWith('http') ? customTarget : `https://${customTarget}`;
      } else if (env && env.DEFAULT_TARGET) {
        targetOrigin = env.DEFAULT_TARGET;
      } else {
        // Fallback default: OpenAI compatible or root proxy
        targetOrigin = 'https://api.openai.com';
      }
    }

    // Construct upstream URL with original search params
    const upstreamUrl = new URL(targetPath + url.search, targetOrigin);

    // 4. Clone and sanitize request headers
    const headers = new Headers(request.headers);
    headers.set('Host', upstreamUrl.host);
    headers.delete('cf-connecting-ip');
    headers.delete('cf-ipcountry');
    headers.delete('cf-ray');
    headers.delete('cf-visitor');
    headers.delete('x-forwarded-proto');
    headers.delete('x-real-ip');

    // 5. Proxy request with streaming support
    try {
      const upstreamResponse = await fetch(upstreamUrl.toString(), {
        method: request.method,
        headers: headers,
        body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
        redirect: 'follow'
      });

      // 6. Return response with CORS headers
      const responseHeaders = new Headers(upstreamResponse.headers);
      for (const [k, v] of Object.entries(CORS_HEADERS)) {
        responseHeaders.set(k, v);
      }

      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: responseHeaders
      });
    } catch (err) {
      return new Response(JSON.stringify({
        error: 'Proxy Error',
        message: err.message,
        target: upstreamUrl.toString()
      }), {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
          ...CORS_HEADERS
        }
      });
    }
  }
};
