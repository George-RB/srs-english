import { Router } from 'express';
import { getTodayCards } from '../services/cards.js';
import { reviewCard } from '../services/review.js';

export const cardsRouter = Router();

cardsRouter.get('/today', async (req, res, next) => {
  try {
    const data = await getTodayCards(req.user.id);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

cardsRouter.post('/:id/review', async (req, res, next) => {
  try {
    const cardId = Number(req.params.id);
    if (!Number.isInteger(cardId) || cardId <= 0) {
      return res.status(400).json({ error: { code: 'INVALID_CARD_ID', message: 'card id must be a positive integer' } });
    }

    const quality = req.body?.quality;
    const result = await reviewCard(req.user.id, cardId, quality);

    // BigInt/Date → JSON: dueDate в ISO-строке (как в остальных ответах).
    res.json({
      easeFactor: result.easeFactor,
      repetitions: result.repetitions,
      intervalDays: result.intervalDays,
      dueDate: result.dueDate.toISOString(),
    });
  } catch (err) {
    next(err);
  }
});