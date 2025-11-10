import path from 'path';
import { saveJson, readJson } from '../services/storage.service.js';

const ANALYTICS_FILE = path.join(process.cwd(), 'server', 'data', 'analytics.json');

export async function studyPathController(req, res) {
  const { performance = {} } = req.body || {};
  // Very simple adaptive logic example
  const weakTopics = Object.entries(performance)
    .filter(([, v]) => v.correctRate < 0.6)
    .map(([k]) => k);

  const recommendation = weakTopics.length
    ? weakTopics.map(t => ({ topic: t, level: 'easy' }))
    : [{ topic: 'Next Chapter', level: 'medium' }];

  res.json({ recommendation });
}

export async function analyticsController(_req, res) {
  const data = (await readJson(ANALYTICS_FILE)) || { history: [] };
  res.json(data);
}

export async function quizResultController(req, res) {
  const { score, total, topic, timeTakenSec } = req.body || {};
  const data = (await readJson(ANALYTICS_FILE)) || { history: [] };
  data.history.push({ score, total, topic, timeTakenSec, at: new Date().toISOString() });
  await saveJson(ANALYTICS_FILE, data);
  res.json({ ok: true });
}


