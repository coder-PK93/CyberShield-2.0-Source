import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { analyzeUrl, INPUT_LIMITS } from './src/engine/riskAssessmentEngine.ts';
import type { DemoUser } from './src/types/security.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Session signing key: read from process.env with a secure ephemeral fallback
const SESSION_SIGNING_KEY: Buffer = process.env.SESSION_SECRET
  ? crypto.createHash('sha256').update(process.env.SESSION_SECRET).digest()
  : crypto.randomBytes(32);

interface ServerAccountRecord {
  user: DemoUser;
  saltHex: string;
  passwordHashHex: string;
}

const serverAccounts = new Map<string, ServerAccountRecord>();
const failedLoginTracker = new Map<string, { count: number; lockedUntil: number }>();

function logSecurityEvent(event: string, details: Record<string, string | number | boolean>): void {
  const safeEntry = {
    timestamp: new Date().toISOString(),
    event,
    ...details,
  };
  console.info('[security-audit]', JSON.stringify(safeEntry));
}

function createSlidingRateLimiter(windowMs: number, maxRequests: number, scope: string) {
  const buckets = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (buckets.get(ip) || []).filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      logSecurityEvent('rate_limit_exceeded', { scope, ip });
      res.status(429).json({
        error: 'Too many requests. Please wait briefly before trying again.',
      });
      return;
    }

    recent.push(now);
    buckets.set(ip, recent);
    next();
  };
}

function hashPasswordScrypt(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyPasswordScrypt(password: string, saltHex: string, storedHex: string): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const stored = Buffer.from(storedHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function signBearerToken(user: DemoUser): string {
  const payloadObj = {
    sub: user.id,
    email: user.email,
    name: user.fullName,
    role: user.role,
    isDemoAccount: user.isDemoAccount,
    exp: Date.now() + 1000 * 60 * 60 * 8, // 8 hours
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

function verifyBearerToken(token: string): DemoUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sub: string;
      email: string;
      name: string;
      role: DemoUser['role'];
      isDemoAccount: boolean;
      exp: number;
    };
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return {
      id: parsed.sub,
      fullName: parsed.name,
      email: parsed.email,
      role: parsed.role,
      createdAt: new Date().toISOString(),
      isDemoAccount: Boolean(parsed.isDemoAccount),
    };
  } catch {
    return null;
  }
}

function validateEmail(email: string): boolean {
  return email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers (preserving AI Studio iframe compatibility)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isProduction) {
      res.setHeader(
        'Content-Security-Policy',
        [
          "default-src 'self'",
          "script-src 'self'",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com data:",
          "img-src 'self' data: blob:",
          "connect-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; ')
      );
    }
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  const authRateLimiter = createSlidingRateLimiter(15 * 60 * 1000, 20, 'auth');
  const analyzeRateLimiter = createSlidingRateLimiter(60 * 1000, 60, 'analyze');

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', mode: isProduction ? 'production' : 'development' });
  });

  app.post('/api/auth/register', authRateLimiter, (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      fullName?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (!validateEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      res.status(400).json({
        error: 'Password must be 8–128 characters and include at least one letter and one number.',
      });
      return;
    }
    if (serverAccounts.has(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const saltHex = crypto.randomBytes(16).toString('hex');
    const passwordHashHex = hashPasswordScrypt(password, saltHex);

    // Always assign least-privilege default role on self-registration
    const user: DemoUser = {
      id: `usr_${crypto.randomUUID()}`,
      fullName,
      email,
      role: 'Student',
      createdAt: new Date().toISOString(),
      isDemoAccount: true,
    };

    serverAccounts.set(email, { user, saltHex, passwordHashHex });
    const token = signBearerToken(user);
    logSecurityEvent('auth_register_success', { userId: user.id });
    res.status(201).json({ user, token });
  });

  app.post('/api/auth/login', authRateLimiter, (req: Request, res: Response) => {
    const body = (req.body || {}) as { email?: unknown; password?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!validateEmail(email) || !password || password.length > 128) {
      res.status(400).json({ error: 'Invalid email or password format.' });
      return;
    }

    const lockState = failedLoginTracker.get(email);
    if (lockState && lockState.lockedUntil > Date.now()) {
      const waitSec = Math.ceil((lockState.lockedUntil - Date.now()) / 1000);
      logSecurityEvent('auth_login_locked', { emailDomain: email.split('@')[1] || 'unknown' });
      res.status(429).json({
        error: `Too many failed sign-in attempts. Please wait ${waitSec} seconds before retrying.`,
      });
      return;
    }

    const record = serverAccounts.get(email);
    const valid = record ? verifyPasswordScrypt(password, record.saltHex, record.passwordHashHex) : false;

    if (!valid || !record) {
      const prevCount = lockState ? lockState.count : 0;
      const nextCount = prevCount + 1;
      const lockedUntil = nextCount >= 5 ? Date.now() + 30_000 : 0;
      failedLoginTracker.set(email, { count: nextCount, lockedUntil });
      logSecurityEvent('auth_login_failed', { attempts: nextCount });
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    failedLoginTracker.delete(email);
    const token = signBearerToken(record.user);
    logSecurityEvent('auth_login_success', { userId: record.user.id });
    res.json({ user: record.user, token });
  });

  app.post('/api/auth/demo', authRateLimiter, (_req: Request, res: Response) => {
    const demoUser: DemoUser = {
      id: 'demo_student_presenter',
      fullName: 'Aarav Sharma (Demo Presenter)',
      email: 'presenter@cybershield.edu.demo',
      role: 'Student',
      createdAt: new Date().toISOString(),
      isDemoAccount: true,
    };
    const token = signBearerToken(demoUser);
    logSecurityEvent('auth_demo_login', { userId: demoUser.id });
    res.json({ user: demoUser, token });
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const user = token ? verifyBearerToken(token) : null;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized or expired session token.' });
      return;
    }
    res.json({ user });
  });

  // SSRF-safe server-side URL inspection endpoint (static lexical analysis only; never fetches URL)
  app.post('/api/analyze/url', analyzeRateLimiter, (req: Request, res: Response) => {
    const body = (req.body || {}) as { url?: unknown };
    const urlStr = typeof body.url === 'string' ? body.url.trim() : '';
    if (!urlStr || urlStr.length > INPUT_LIMITS.URL) {
      logSecurityEvent('validation_rejected', { endpoint: '/api/analyze/url' });
      res.status(400).json({ error: `URL must be between 1 and ${INPUT_LIMITS.URL} characters.` });
      return;
    }

    const report = analyzeUrl({ url: urlStr });
    if (report.indicators.some((i) => i.id === 'url_ssrf_internal' || i.id === 'url_dangerous_scheme')) {
      logSecurityEvent('high_risk_url_indicator_flagged', { riskLevel: report.riskLevel });
    }
    res.json({ report });
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CyberShield 2.0 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CyberShield 2.0 server:', err);
  process.exit(1);
});
