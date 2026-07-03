import { Router } from 'express';
import { telegramAuth, type AuthedRequest } from '../../common/middleware/auth.js';
import { createInvoice, storeProducts } from './store.service.js';

export const storeRouter: Router = Router();

storeRouter.use(telegramAuth);

storeRouter.get('/products', (_req, res) => {
  res.json(storeProducts());
});

// POST /store/invoice — body { productId } → a Telegram Stars invoice link.
storeRouter.post('/invoice', async (req: AuthedRequest, res) => {
  const link = await createInvoice(String(req.userId), String(req.body?.productId ?? ''));
  if (!link) {
    res.status(400).json({ error: 'Store unavailable (bot not configured)' });
    return;
  }
  res.json({ link });
});
