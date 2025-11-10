import { useState } from 'react';
import api from '../utils/api.js';

export default function Flashcards() {
  const [input, setInput] = useState('');
  const [cards, setCards] = useState([]);
  const [idx, setIdx] = useState(0);

  const generate = async () => {
    const r = await api.post('/flashcards', { text: input });
    setCards(r.data.flashcards || []);
    setIdx(0);
  };

  const card = cards[idx];
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Flashcards</h2>
      <textarea className="w-full h-32 border rounded p-2" value={input} onChange={e => setInput(e.target.value)} placeholder="Paste notes or extracted PDF text" />
      <div className="mt-2">
        <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={generate}>Generate</button>
      </div>
      {card && (
        <div className="mt-4 p-4 bg-white border rounded shadow-sm">
          <div className="text-sm text-gray-500 mb-2">Tag: {card.tag}</div>
          <div className="font-medium">Q: {card.question}</div>
          <div className="mt-2">A: {card.answer}</div>
          <div className="mt-4 flex gap-2">
            <button className="px-3 py-2 border rounded" onClick={() => setIdx(Math.max(0, idx - 1))}>Prev</button>
            <button className="px-3 py-2 border rounded" onClick={() => setIdx(Math.min(cards.length - 1, idx + 1))}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}


