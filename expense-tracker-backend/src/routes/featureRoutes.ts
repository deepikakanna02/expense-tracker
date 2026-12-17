import express, { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware';
import { rateLimit } from '../middleware/rateLimit';
import { getChart, getOverview, getQuotes } from '../controllers/marketController';
import { getFireProfile, saveFireProfile } from '../controllers/fireController';
import { getSmsToken, importSms, parseSmsText, rotateSmsToken, smsWebhook } from '../controllers/smsController';
import { ask, suggestions } from '../controllers/assistantController';

export const marketRoutes = Router()
  .use(authenticate, rateLimit({ windowMs: 60_000, max: 60 }))
  .get('/overview', getOverview)
  .get('/quotes', getQuotes)
  .get('/chart/:symbol', getChart);

export const fireRoutes = Router().use(authenticate).get('/', getFireProfile).put('/', saveFireProfile);

export const smsRoutes = Router()
  // Public, token-authenticated webhook for SMS forwarding apps. Registered before `authenticate`.
  .post('/webhook/:token', rateLimit({ windowMs: 60_000, max: 60 }), express.text({ type: 'text/*', limit: '8kb' }), smsWebhook)
  .use(authenticate)
  .post('/parse', parseSmsText)
  .post('/import', importSms)
  .get('/token', getSmsToken)
  .post('/token/rotate', rotateSmsToken);

export const assistantRoutes = Router()
  .use(authenticate, rateLimit({ windowMs: 60_000, max: 60 }))
  .get('/suggestions', suggestions)
  .post('/ask', ask);
