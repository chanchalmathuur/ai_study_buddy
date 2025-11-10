import { useEffect, useRef, useState } from 'react';
import api from '../utils/api.js';

export default function PdfTools() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [docs, setDocs] = useState([]);
  const audioRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis || null);

  const loadDocs = () => {
    api.get('/pdf')
      .then(r => setDocs(r.data.items))
      .catch(() => setDocs([]));
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const upload = async () => {
    if (!file) return;
    const form = new FormData();
    form.append('pdf', file);
    const r = await api.post('/pdf/upload', form);
    setText(r.data.text);
    loadDocs(); // Refresh the list after upload
  };

  const deleteDoc = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this PDF? This will also delete all associated flashcards.')) {
      return;
    }
    try {
      await api.delete(`/pdf/${id}`);
      loadDocs(); // Refresh the list after deletion
      if (text && docs.find(d => d.id === id)) {
        setText(''); // Clear text if deleted PDF was open
      }
    } catch (error) {
      console.error('Error deleting PDF:', error);
      alert('Failed to delete PDF. Please try again.');
    }
  };

  const readAloud = () => {
    if (!synthRef.current) return;
    const utter = new SpeechSynthesisUtterance(text.slice(0, 1000));
    synthRef.current.cancel();
    synthRef.current.speak(utter);
  };

  const summarize = async (detail) => {
    const r = await api.post('/summarize', { text, detail });
    setText(r.data.summary);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">PDF Tools</h2>
      <div className="flex gap-2 items-center">
        <input type="file" accept="application/pdf" onChange={e => setFile(e.target.files?.[0] || null)} />
        <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={upload}>Upload</button>
        <button className="px-3 py-2 bg-gray-800 text-white rounded" onClick={() => summarize('short')}>Summarize Short</button>
        <button className="px-3 py-2 bg-gray-800 text-white rounded" onClick={() => summarize('medium')}>Summarize Medium</button>
        <button className="px-3 py-2 bg-gray-800 text-white rounded" onClick={() => summarize('detailed')}>Summarize Detailed</button>
        <button className="px-3 py-2 bg-emerald-600 text-white rounded" onClick={readAloud}>Read Aloud</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
        <div className="md:col-span-3 p-4 bg-white rounded border shadow-sm min-h-[400px]">
          <textarea className="w-full h-[360px] border rounded p-2" value={text} onChange={e => setText(e.target.value)} />
        </div>
        <div className="p-4 bg-white rounded border shadow-sm">
          <h3 className="font-medium mb-2">Recent PDFs</h3>
          <ul className="space-y-2 text-sm">
            {docs.length === 0 ? (
              <li className="text-gray-500 text-center py-4">No PDFs uploaded yet</li>
            ) : (
              docs.map(d => (
                <li key={d.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                  <span className="flex-1 truncate mr-2" title={d.filename}>{d.filename}</span>
                  <div className="flex gap-2">
                    <button 
                      className="text-indigo-600 hover:text-indigo-700 font-medium" 
                      onClick={async () => {
                        const r = await api.get('/pdf/' + d.id);
                        setText(r.data.text);
                      }}
                    >
                      Open
                    </button>
                    <button 
                      className="text-red-600 hover:text-red-700 font-medium" 
                      onClick={(e) => deleteDoc(d.id, e)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
      <audio ref={audioRef} hidden />
    </div>
  );
}


