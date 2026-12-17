import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes';
import transactionRoutes from './routes/transactionRoutes';
import categoryRoutes from './routes/categoryRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import { assistantRoutes, fireRoutes, marketRoutes, smsRoutes } from './routes/featureRoutes';
import { errorHandler, notFound } from './middleware/errorHandler';

const app = express();

// Behind a hosting proxy (Render, Heroku, Nginx) set TRUST_PROXY to the number of proxy hops,
// so rate limiting sees each visitor's real IP instead of the proxy's.
if (process.env.TRUST_PROXY) {
  const hops = Number(process.env.TRUST_PROXY);
  app.set('trust proxy', Number.isInteger(hops) ? hops : process.env.TRUST_PROXY);
}

const origins = (process.env.CORS_ORIGINS ?? '').split(',').map((o) => o.trim()).filter(Boolean);
app.use(cors(origins.length ? { origin: origins } : undefined));
app.use(express.json({ limit: '100kb' }));
app.disable('x-powered-by');

app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/fire', fireRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/assistant', assistantRoutes);

app.use('/api', notFound);
app.use(errorHandler);

export default app;
