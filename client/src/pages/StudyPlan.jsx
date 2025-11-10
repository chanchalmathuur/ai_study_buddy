import { useState } from 'react';
import axios from 'axios';

export default function StudyPlan() {
  const [performance, setPerformance] = useState({ DS: { correctRate: 0.5 }, OS: { correctRate: 0.8 } });
  const [rec, setRec] = useState([]);

  const getPlan = async () => {
    const r = await axios.post(import.meta.env.VITE_API_BASE + '/study-path', { performance });
    setRec(r.data.recommendation || []);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Study Plan</h2>
      <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={getPlan}>Get Recommendations</button>
      <ul className="mt-4 list-disc list-inside">
        {rec.map((r, i) => (
          <li key={i}>{r.topic} — {r.level}</li>
        ))}
      </ul>
    </div>
  );
}


