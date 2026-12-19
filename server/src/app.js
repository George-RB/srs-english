import 'dotenv/config';
import express from 'express';
import { cardsRouter } from './routes/cards.js';
import { currentUser } from './middleware/currentUser.js';

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/cards', currentUser, cardsRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.code === 'INVALID_QUALITY' ? 400 : 500;
  res.status(status).json({ error: { code: err.code ?? 'INTERNAL', message: err.message } });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`srs-english server on :${port}`));