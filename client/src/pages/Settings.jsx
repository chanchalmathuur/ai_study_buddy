import { useState } from 'react';

export default function Settings() {
  const [language, setLanguage] = useState('en');
  const [tone, setTone] = useState('concise');

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Settings</h2>
      <div className="grid gap-4 max-w-md">
        <label className="grid gap-1">
          <span className="text-sm text-gray-600">Language</span>
          <select value={language} onChange={e => setLanguage(e.target.value)} className="border rounded px-3 py-2">
            <option value="en">English</option>
            <option value="hi">Hindi</option>
          </select>
        </label>
        <label className="grid gap-1">
          <span className="text-sm text-gray-600">Tone</span>
          <select value={tone} onChange={e => setTone(e.target.value)} className="border rounded px-3 py-2">
            <option value="concise">Concise</option>
            <option value="detailed">Detailed</option>
            <option value="friendly">Friendly</option>
          </select>
        </label>
      </div>
    </div>
  );
}


