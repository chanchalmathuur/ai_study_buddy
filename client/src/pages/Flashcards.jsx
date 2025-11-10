import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api.js';

export default function Flashcards() {
  const navigate = useNavigate();
  const [pdfs, setPdfs] = useState([]);
  const [pdfFlashcardCounts, setPdfFlashcardCounts] = useState({});
  const [loadingPdfs, setLoadingPdfs] = useState(true);
  const [generatingId, setGeneratingId] = useState(null);

  // Fetch PDFs and their flashcard counts
  useEffect(() => {
    const fetchPdfs = async () => {
      try {
        setLoadingPdfs(true);
        const response = await api.get('/flashcards/pdfs');
        const pdfsList = response.data.pdfs || [];
        setPdfs(pdfsList);

        // Fetch flashcard counts for each PDF
        const counts = {};
        for (const pdf of pdfsList) {
          try {
            const flashcardResponse = await api.get(`/flashcards/document/${pdf.id}`);
            counts[pdf.id] = flashcardResponse.data.flashcards?.length || 0;
          } catch (error) {
            counts[pdf.id] = 0;
          }
        }
        setPdfFlashcardCounts(counts);
      } catch (error) {
        console.error('Error fetching PDFs:', error);
      } finally {
        setLoadingPdfs(false);
      }
    };
    fetchPdfs();
  }, []);

  const generateFlashcards = async (documentId, e) => {
    e.stopPropagation(); // Prevent card click
    try {
      setGeneratingId(documentId);
      const response = await api.post(`/flashcards/generate/${documentId}`);
      // Update the count after generation
      setPdfFlashcardCounts(prev => ({
        ...prev,
        [documentId]: response.data.flashcards?.length || 0
      }));
      // Navigate to view the flashcards
      navigate(`/flashcards/${documentId}`);
    } catch (error) {
      console.error('Error generating flashcards:', error);
      alert(error.response?.data?.error || 'Failed to generate flashcards. Please try again.');
    } finally {
      setGeneratingId(null);
    }
  };

  const handleCardClick = (documentId, hasFlashcards) => {
    if (hasFlashcards) {
      navigate(`/flashcards/${documentId}`);
    }
  };

  const getCardName = (filename) => {
    if (!filename) return 'Unknown';
    return filename.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Flashcards</h2>
        <p className="text-gray-600">Select a PDF to view or generate flashcards</p>
      </div>

      {loadingPdfs ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading PDFs...</p>
          </div>
        </div>
      ) : pdfs.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No PDFs Found</h3>
          <p className="text-gray-600 mb-4">Upload a PDF first from the PDF Tools page to create flashcards.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pdfs.map((pdf) => {
            const hasFlashcards = (pdfFlashcardCounts[pdf.id] || 0) > 0;
            const cardName = getCardName(pdf.filename);
            
            return (
              <div
                key={pdf.id}
                onClick={() => handleCardClick(pdf.id, hasFlashcards)}
                className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer border-2 ${
                  hasFlashcards
                    ? 'border-indigo-200 hover:border-indigo-400'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {/* Card Header */}
                <div className={`h-32 flex items-center justify-center ${
                  hasFlashcards
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                    : 'bg-gradient-to-br from-gray-400 to-gray-500'
                }`}>
                  <div className="text-5xl">🎴</div>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2">
                    {cardName}
                  </h3>
                  <p className="text-sm text-gray-500 mb-4 truncate">{pdf.filename}</p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Created:</span>
                      <span className="text-sm font-medium text-gray-800">
                        {new Date(pdf.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {hasFlashcards && (
                      <div className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                        {pdfFlashcardCounts[pdf.id]} cards
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    {hasFlashcards ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/flashcards/${pdf.id}`);
                        }}
                        className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                      >
                        View Cards
                      </button>
                    ) : (
                      <button
                        onClick={(e) => generateFlashcards(pdf.id, e)}
                        disabled={generatingId === pdf.id}
                        className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                      >
                        {generatingId === pdf.id ? 'Generating...' : 'Generate Cards'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


