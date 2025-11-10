import { generateQuiz } from '../services/together.service.js';

export async function quizController(req, res) {
  try {
    const { text, numQuestions = 10 } = req.body || {};
    if (!text) return res.status(400).json({ error: 'text is required' });
    const quiz = await generateQuiz(text, { numQuestions });
    res.json({ quiz });
  } catch (e) {
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
}


