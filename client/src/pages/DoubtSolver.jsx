import { useState } from 'react';
import api from '../utils/api.js';

export default function DoubtSolver() {
  const [image, setImage] = useState(null);
  const [text, setText] = useState('');
  const [solution, setSolution] = useState('');

  const solve = async () => {
    const payload = image ? { imageBase64: image } : { text };
    const r = await api.post('/solve', payload);
    setSolution(r.data.solution);
    if (r.data.extractedText) setText(r.data.extractedText);
  };

  const onFile = (f) => {
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    if (f) reader.readAsDataURL(f);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Screenshot Doubt Solver</h2>
      <div className="flex items-center gap-2">
        <input type="file" accept="image/*" onChange={e => onFile(e.target.files?.[0])} />
        <span className="text-sm text-gray-500">or paste text below</span>
      </div>
      <textarea className="w-full h-40 border rounded p-2 mt-2" value={text} onChange={e => setText(e.target.value)} placeholder="Type your question" />
      <div className="mt-2">
        <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={solve}>Solve</button>
      </div>
      {solution && (
        <div className="mt-4 p-4 bg-white border rounded whitespace-pre-wrap">{solution}</div>
      )}
    </div>
  );
}


