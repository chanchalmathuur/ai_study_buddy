import { useState } from 'react';
import api from '../utils/api.js';

export default function Quizzes() {
  const [source, setSource] = useState('');
  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);

  const generate = async () => {
    const r = await api.post('/quiz', { text: source, numQuestions: 10 });
    setQuiz(r.data.quiz || []);
    setAnswers({});
    setScore(null);
  };

  const submit = async () => {
    let s = 0;
    quiz.forEach((q, i) => { if (answers[i] === q.answer) s += 1; });
    setScore(s);
    await api.post('/quiz/result', {
      score: s,
      total: quiz.length,
      topic: 'Generated Quiz',
      timeTakenSec: 0,
    });
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Quizzes</h2>
      <textarea className="w-full h-32 border rounded p-2" value={source} onChange={e => setSource(e.target.value)} placeholder="Paste chapter text" />
      <div className="mt-2">
        <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={generate}>Generate MCQs</button>
      </div>

      {quiz.length > 0 && (
        <div className="mt-4 space-y-4">
          {quiz.map((q, i) => (
            <div key={i} className="p-4 bg-white border rounded">
              <div className="font-medium">{i + 1}. {q.question}</div>
              <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                {(q.options || []).map((opt, idx) => (
                  <label key={idx} className="flex items-center gap-2 border rounded px-3 py-2">
                    <input type="radio" name={`q-${i}`} checked={answers[i] === idx} onChange={() => setAnswers(a => ({ ...a, [i]: idx }))} />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              {score !== null && (
                <div className={`mt-2 text-sm ${answers[i] === q.answer ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {answers[i] === q.answer ? 'Correct' : 'Wrong'} • {q.explanation}
                </div>
              )}
            </div>
          ))}

          <button className="px-3 py-2 bg-emerald-600 text-white rounded" onClick={submit}>Submit</button>
          {score !== null && (
            <div className="text-sm text-gray-700">Score: {score} / {quiz.length}</div>
          )}
        </div>
      )}
    </div>
  );
}


