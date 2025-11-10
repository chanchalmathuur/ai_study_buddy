import { generateFlashcards } from '../services/together.service.js';

export async function flashcardsController(req, res) {
  try {
    const { text } = req.body || {};
    if (!text) return res.status(400).json({ error: 'text is required' });
    const flashcards = await generateFlashcards(text);
    res.json({ flashcards });
  } catch (e) {
    res.status(500).json({ error: 'Failed to generate flashcards' });
  }
}


