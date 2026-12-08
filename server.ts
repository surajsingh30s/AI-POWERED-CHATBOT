import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { GoogleGenAI } from '@google/genai';

const PORT = 3000;
const ROOT_DIR = process.cwd();

function resolvePythonExecutable(): string {
  const containerVenv = '/opt/venv/bin/python';
  if (fs.existsSync(containerVenv)) {
    return containerVenv;
  }
  const localVenv = path.join(ROOT_DIR, '.venv', 'bin', 'python');
  if (fs.existsSync(localVenv)) {
    return localVenv;
  }
  return process.platform === 'win32' ? 'python' : 'python3';
}

function getAvailablePort(preferred = 8001): Promise<number> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on('error', () => {
      const fallback = net.createServer();
      fallback.unref();
      fallback.listen(0, '127.0.0.1', () => {
        const addr = fallback.address();
        const port = typeof addr === 'object' && addr ? addr.port : 8005;
        fallback.close(() => resolve(port));
      });
    });
    server.listen(preferred, '127.0.0.1', () => {
      server.close(() => resolve(preferred));
    });
  });
}

async function waitForPythonBackend(baseUrl: string, timeoutMs = 20000): Promise<boolean> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return true;
    } catch {
      // Backend still warming up
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const pythonPort = await getAvailablePort(8001);
  const pythonBaseUrl = `http://127.0.0.1:${pythonPort}`;
  const pythonBin = resolvePythonExecutable();

  let pyProc: ChildProcess | null = spawn(
    pythonBin,
    ['-m', 'uvicorn', 'backend.app:app', '--host', '127.0.0.1', '--port', String(pythonPort)],
    {
      cwd: ROOT_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, PYTHONUNBUFFERED: '1' },
    }
  );

  pyProc.stdout?.on('data', (chunk) => {
    const text = chunk.toString().trim();
    if (text) console.log(`[python-ml] ${text}`);
  });
  pyProc.stderr?.on('data', (chunk) => {
    const text = chunk.toString().trim();
    if (text) console.error(`[python-ml] ${text}`);
  });
  pyProc.on('exit', (code) => {
    console.warn(`[python-ml] exited with code ${code}`);
    pyProc = null;
  });

  const cleanup = () => {
    if (pyProc && !pyProc.killed) {
      pyProc.kill('SIGTERM');
    }
  };
  process.on('SIGINT', () => {
    cleanup();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    cleanup();
    process.exit(0);
  });
  process.on('exit', cleanup);

  const pythonReady = await waitForPythonBackend(pythonBaseUrl);
  if (!pythonReady) {
    console.warn('[python-ml] Backend did not respond within startup timeout; proxy requests will report status.');
  } else {
    console.log(`[python-ml] FastAPI ML engine listening on ${pythonBaseUrl}`);
  }

  // Proxy ML endpoints to Python FastAPI backend
  async function proxyToPython(req: express.Request, res: express.Response, targetPath: string) {
    try {
      const init: RequestInit = {
        method: req.method,
        headers: { 'Content-Type': 'application/json' },
      };
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        init.body = JSON.stringify(req.body ?? {});
      }
      const upstream = await fetch(`${pythonBaseUrl}${targetPath}`, init);
      const data = await upstream.json();
      res.status(upstream.status).json(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Python ML backend unavailable';
      res.status(503).json({ detail: `ML backend unavailable: ${message}` });
    }
  }

  app.get('/api/health', async (_req, res) => {
    try {
      const upstream = await fetch(`${pythonBaseUrl}/api/health`);
      const mlHealth = await upstream.json();
      res.json({
        ...mlHealth,
        gemini_configured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
      });
    } catch {
      res.status(503).json({
        status: 'offline',
        engine: 'scikit-learn Logistic Regression + TF-IDF',
        model_loaded: false,
        gemini_configured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
      });
    }
  });

  app.post('/api/chat', (req, res) => proxyToPython(req, res, '/api/chat'));
  app.get('/api/model-info', (req, res) => proxyToPython(req, res, '/api/model-info'));
  app.post('/api/retrain', (req, res) => proxyToPython(req, res, '/api/retrain'));
  app.get('/api/sessions', (req, res) => proxyToPython(req, res, '/api/sessions'));
  app.get('/api/sessions/:id', (req, res) => proxyToPython(req, res, `/api/sessions/${encodeURIComponent(req.params.id)}`));
  app.post('/api/sessions/:id/clear', (req, res) =>
    proxyToPython(req, res, `/api/sessions/${encodeURIComponent(req.params.id)}/clear`)
  );
  app.delete('/api/sessions/:id', (req, res) =>
    proxyToPython(req, res, `/api/sessions/${encodeURIComponent(req.params.id)}`)
  );

  // Optional Gemini conversational feature (server-side proxy using @google/genai)
  app.post('/api/gemini/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Switch to the built-in ML Classifier mode for offline NLP + Logistic Regression responses.',
      });
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const threshold = typeof req.body?.threshold === 'number' ? req.body.threshold : undefined;
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

    // Run local ML intent classifier first so we always provide real NLP telemetry alongside Gemini
    let mlPrediction: Record<string, unknown> | null = null;
    try {
      const mlRes = await fetch(`${pythonBaseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          session_id: req.body?.session_id,
          threshold,
        }),
      });
      if (mlRes.ok) {
        const mlData = (await mlRes.json()) as { prediction?: Record<string, unknown> };
        mlPrediction = mlData.prediction ?? null;
      }
    } catch {
      // Proceed with Gemini even if local ML telemetry is unavailable
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const conversationContext = history
        .map((m: { sender?: string; text?: string }) =>
          `${m.sender === 'user' ? 'Student' : 'Assistant'}: ${String(m.text ?? '').slice(0, 400)}`
        )
        .join('\n');

      const prompt = conversationContext
        ? `Recent conversation:\n${conversationContext}\n\nStudent: ${message}`
        : message;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are the AI Intelligent Chatbot for a B.Tech CSE (AIML) academic project. Answer clearly, accurately, and concisely in plain prose (2-4 sentences unless more detail is needed) about Artificial Intelligence, Machine Learning, Deep Learning, NLP, Python, and engineering college academics. Avoid markdown clutter or fake telemetry.',
        },
      });

      const text = response.text?.trim();
      if (!text) {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      res.json({
        response: text,
        engine: 'gemini',
        ml_telemetry: mlPrediction,
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Gemini request failed';
      res.status(502).json({
        error: `Gemini API error: ${detail}. You can continue using the offline ML Classifier mode anytime.`,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(ROOT_DIR, 'dist'));
  if (isProd) {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] AI Intelligent Chatbot running at http://localhost:${PORT}`);
  });
}

startServer();
