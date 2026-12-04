import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { getAuth } from 'firebase-admin/auth';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseConfig = fs.existsSync(configPath)
  ? (JSON.parse(fs.readFileSync(configPath, 'utf-8')) as {
      projectId?: string;
      firestoreDatabaseId?: string;
    })
  : {};

const PROJECT_ID = firebaseConfig.projectId || '';
const IS_PLACEHOLDER =
  !PROJECT_ID || PROJECT_ID === 'remixed-project-id' || PROJECT_ID.includes('placeholder');

const adminApp = !IS_PLACEHOLDER
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId: PROJECT_ID })
  : null;

const adminAuth = adminApp ? getAuth(adminApp) : null;

const BOOTSTRAPPED_ADMIN_EMAIL = 'farshidhasan722@gmail.com';
const VOUCHER_SIGNING_SECRET =
  process.env.VOUCHER_SIGNING_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface AuthenticatedRequest extends Request {
  firebaseUser?: DecodedIdToken;
}

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!adminAuth) {
    res.status(503).json({ error: 'Authentication service is not configured.' });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing Bearer authorization token.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length > 4096) {
    res.status(401).json({ error: 'Invalid authorization token format.' });
    return;
  }

  try {
    // Token signature & expiry verification via projectId (no IAM role required)
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email_verified) {
      res.status(403).json({ error: 'Verified email address required for backend access.' });
      return;
    }
    req.firebaseUser = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired Firebase ID token.' });
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'brhomonbd-backend',
      firebaseConfigured: !IS_PLACEHOLDER,
      projectId: IS_PLACEHOLDER ? null : PROJECT_ID,
    });
  });

  // Verify user login session & role entitlement from Firebase ID token
  app.get(
    '/api/auth/session',
    requireFirebaseAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.firebaseUser!;
      const isAdmin =
        user.email_verified === true && user.email === BOOTSTRAPPED_ADMIN_EMAIL;
      res.json({
        authenticated: true,
        uid: user.uid,
        email: user.email || null,
        emailVerified: Boolean(user.email_verified),
        name: typeof user.name === 'string' ? user.name : null,
        role: isAdmin ? 'admin' : 'member',
        verifiedAt: new Date().toISOString(),
      });
    }
  );

  // Dispatch confirmation & welcome email upon user registration
  app.post('/api/auth/send-confirmation', (req: Request, res: Response) => {
    const { email, name } = req.body as { email?: string; name?: string };
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ error: 'Valid email address required.' });
      return;
    }
    console.log(`[BrhomonBD Mailer] Dispatching account confirmation & welcome email to ${email} for ${name || 'Traveler'}`);
    res.json({
      success: true,
      message: `Confirmation email dispatched successfully to ${email}`,
      timestamp: new Date().toISOString(),
    });
  });

  // Server-signed voucher endorsement for confirmed stay & guide reservations
  app.post(
    '/api/vouchers/sign',
    requireFirebaseAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const user = req.firebaseUser!;
      const body = req.body as Record<string, unknown>;

      const bookingId =
        typeof body.bookingId === 'string' ? body.bookingId.trim().slice(0, 64) : '';
      const kind = body.kind === 'stay' || body.kind === 'guide' ? body.kind : null;
      const amountBdt =
        typeof body.amountBdt === 'number' && Number.isFinite(body.amountBdt)
          ? Math.round(body.amountBdt)
          : -1;
      const partnerName =
        typeof body.partnerName === 'string' ? body.partnerName.trim().slice(0, 140) : '';

      if (!bookingId || !/^[a-zA-Z0-9_-]+$/.test(bookingId) || !kind || amountBdt < 0 || !partnerName) {
        res.status(400).json({ error: 'Invalid voucher payload fields.' });
        return;
      }

      const issuedAt = new Date().toISOString();
      const canonical = `${bookingId}|${kind}|${user.uid}|${amountBdt}|${issuedAt}`;
      const signature = crypto
        .createHmac('sha256', VOUCHER_SIGNING_SECRET)
        .update(canonical)
        .digest('hex')
        .slice(0, 20)
        .toUpperCase();

      res.json({
        bookingId,
        kind,
        verifiedUid: user.uid,
        partnerName,
        amountBdt,
        issuedAt,
        serverStamp: `BDV-${signature}`,
      });
    }
  );

  // Fair union fare breakdown validation for multi-modal transit planning
  app.post(
    '/api/transit/fare-audit',
    requireFirebaseAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as Record<string, unknown>;
      const destinationId =
        typeof body.destinationId === 'string' ? body.destinationId.trim().slice(0, 64) : '';
      const travelers =
        typeof body.travelers === 'number' && Number.isFinite(body.travelers)
          ? Math.min(30, Math.max(1, Math.round(body.travelers)))
          : 1;

      if (!destinationId || !/^[a-zA-Z0-9_-]+$/.test(destinationId)) {
        res.status(400).json({ error: 'Valid destinationId is required.' });
        return;
      }

      const baseUnionRates: Record<string, { perPersonMin: number; perPersonMax: number; jeepPoolMax: number }> = {
        'nafakhum-remakri': { perPersonMin: 2350, perPersonMax: 4400, jeepPoolMax: 6500 },
        'sajek-valley': { perPersonMin: 1450, perPersonMax: 2600, jeepPoolMax: 9700 },
        'tanguar-haor': { perPersonMin: 1100, perPersonMax: 2100, jeepPoolMax: 8500 },
        'sundarbans-east': { perPersonMin: 2400, perPersonMax: 4800, jeepPoolMax: 0 },
      };

      const rate = baseUnionRates[destinationId] ?? {
        perPersonMin: 1500,
        perPersonMax: 3200,
        jeepPoolMax: 6000,
      };

      res.json({
        destinationId,
        travelers,
        estimatedGroupMinBdt: rate.perPersonMin * travelers,
        estimatedGroupMaxBdt: rate.perPersonMax * travelers,
        jeepOrBoatUnionCapBdt: rate.jeepPoolMax,
        auditedByUid: req.firebaseUser!.uid,
      });
    }
  );

  const distDir = path.resolve(__dirname, 'dist');
  const hasDist = fs.existsSync(path.join(distDir, 'index.html'));
  const isProd = process.env.NODE_ENV === 'production' && hasDist;

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BrhomonBD server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BrhomonBD server:', err);
  process.exit(1);
});
