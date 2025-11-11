import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Plus, BookOpen, TrendingUp, FileText } from 'lucide-react';
import api from '../utils/api.js';
import PageTemplate from '../components/PageTemplate.jsx';
import Card from '../components/Card.jsx';
import QuizCard from '../components/QuizCard.jsx';
import QuizRunner from '../components/QuizRunner.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';

export default function Quizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createSource, setCreateSource] = useState('');
  const [creating, setCreating] = useState(false);
  const [pdfs, setPdfs] = useState([]);
  const [loadingPdfs, setLoadingPdfs] = useState(false);
  const [selectedPdfId, setSelectedPdfId] = useState('');
  const [createMode, setCreateMode] = useState('text'); // 'text' or 'pdf'

  useEffect(() => {
    fetchQuizzes();
    fetchPdfs();
  }, []);

  const fetchPdfs = async () => {
    try {
      setLoadingPdfs(true);
      const pdfResponse = await api.get('/pdf');
      const pdfsList = pdfResponse.data.items || [];
      
      // Check which PDFs already have quizzes
      const quizzesResponse = await api.get('/quizzes');
      const existingQuizzes = quizzesResponse.data.quizzes || [];
      const pdfsWithQuizzes = new Set(
        existingQuizzes
          .filter(q => q.documentId)
          .map(q => q.documentId)
      );
      
      // Add hasQuiz flag to each PDF
      const pdfsWithStatus = pdfsList.map(pdf => ({
        ...pdf,
        hasQuiz: pdfsWithQuizzes.has(pdf.id)
      }));
      
      setPdfs(pdfsWithStatus);
    } catch (err) {
      console.error('Error fetching PDFs:', err);
      setPdfs([]);
    } finally {
      setLoadingPdfs(false);
    }
  };

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/quizzes');
      setQuizzes(response.data.quizzes || []);
    } catch (err) {
      console.error('Error fetching quizzes:', err);
      setError('Failed to load quizzes. Please try again.');
      // Fallback to mock data for UI demonstration
      setQuizzes(getMockQuizzes());
    } finally {
      setLoading(false);
    }
  };

  const getMockQuizzes = () => [
    {
      id: '1',
      title: 'Introduction to React',
      subject: 'Web Development',
      difficulty: 'Easy',
      questionCount: 10,
      timeLimit: 15,
      description: 'Test your knowledge of React fundamentals',
      questions: []
    },
    {
      id: '2',
      title: 'Advanced JavaScript Concepts',
      subject: 'Programming',
      difficulty: 'Hard',
      questionCount: 15,
      timeLimit: 30,
      description: 'Challenge yourself with advanced JS topics',
      questions: []
    },
    {
      id: '3',
      title: 'Database Design Principles',
      subject: 'Database',
      difficulty: 'Medium',
      questionCount: 12,
      timeLimit: 20,
      description: 'Master database design and normalization',
      questions: []
    }
  ];

  const handleStartQuiz = async (quiz) => {
    try {
      // Check if quiz has questions loaded
      if (quiz.questions && quiz.questions.length > 0) {
        // Questions are already loaded, use them directly
        setSelectedQuiz(quiz);
        return;
      }
      
      // If no questions in the quiz object, fetch full details
      if (!quiz.questions || quiz.questions.length === 0) {
        const response = await api.get(`/quizzes/${quiz.id}`);
        const fullQuiz = response.data.quiz || quiz;
        
        if (!fullQuiz?.questions || fullQuiz.questions.length === 0) {
          alert('No questions available for this quiz. Please try generating a new quiz from a PDF.');
          return;
        }
        
        setSelectedQuiz(fullQuiz);
      } else {
        setSelectedQuiz(quiz);
      }
    } catch (err) {
      console.error('Error loading quiz:', err);
      alert('Failed to load quiz. Please try again.');
    }
  };

  const getMockQuestions = (count) => {
    return Array.from({ length: count }, (_, i) => ({
      question: `Sample question ${i + 1}?`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      answer: 0,
      correctAnswer: 'Option A',
      explanation: 'This is a sample explanation for the correct answer.'
    }));
  };

  const handleSubmitQuiz = async (result) => {
    try {
      await api.post(`/quizzes/${result.quizId}/submit`, result);
      // Refresh quizzes list
      fetchQuizzes();
    } catch (err) {
      console.error('Error submitting quiz:', err);
      // Still submit to analytics endpoint as fallback
      try {
        await api.post('/quiz/result', {
          score: result.score,
          total: result.total,
          topic: selectedQuiz?.title || 'Quiz',
          timeTakenSec: result.timeTakenSec
        });
      } catch (e) {
        console.error('Error saving to analytics:', e);
      }
    }
  };

  const handleCreateQuiz = async () => {
    if (createMode === 'text' && !createSource.trim()) return;
    if (createMode === 'pdf' && !selectedPdfId) return;
    
    try {
      setCreating(true);
      let response;
      
      if (createMode === 'pdf') {
        // Generate quiz from PDF (will use cached if exists)
        response = await api.post(`/quizzes/generate/${selectedPdfId}`, {
          numQuestions: 10,
          regenerate: false
        });
        
        const newQuiz = response.data.quiz || {
          id: response.data.id,
          title: 'Generated Quiz',
          subject: 'General',
          difficulty: 'Medium',
          questionCount: response.data.quiz?.questions?.length || 10,
          timeLimit: 15,
          description: 'Quiz generated from PDF',
          questions: response.data.quiz?.questions || []
        };
        
        // Show message if using cached quiz
        if (response.data.cached) {
          // Quiz was loaded from cache (saved tokens!)
        }
        
        setQuizzes(prev => [newQuiz, ...prev]);
        setShowCreateModal(false);
        setSelectedPdfId('');
        if (newQuiz?.questions && newQuiz.questions.length > 0) {
          setSelectedQuiz(newQuiz);
        } else {
          alert('No questions could be generated from this PDF. Try another file or paste text instead.');
        }
      } else {
        // Generate quiz from text
        response = await api.post('/quiz', {
          text: createSource,
          numQuestions: 10
        });
        
        const newQuiz = {
          id: Date.now().toString(),
          title: 'Generated Quiz',
          subject: 'General',
          difficulty: 'Medium',
          questionCount: response.data.quiz?.length || 10,
          timeLimit: 15,
          description: 'Quiz generated from your text',
          questions: response.data.quiz || []
        };
        
        setQuizzes(prev => [newQuiz, ...prev]);
        setShowCreateModal(false);
        setCreateSource('');
        setSelectedQuiz(newQuiz);
      }
      
      // Refresh quizzes list to get updated data
      fetchQuizzes();
    } catch (err) {
      console.error('Error creating quiz:', err);
      alert(err.response?.data?.error || 'Failed to create quiz. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         quiz.subject?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = selectedDifficulty === 'all' || 
                             quiz.difficulty?.toLowerCase() === selectedDifficulty.toLowerCase();
    const matchesSubject = selectedSubject === 'all' || 
                          quiz.subject?.toLowerCase() === selectedSubject.toLowerCase();
    return matchesSearch && matchesDifficulty && matchesSubject;
  });

  const subjects = [...new Set(quizzes.map(q => q.subject).filter(Boolean))];
  const difficulties = ['Easy', 'Medium', 'Hard'];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <PageTemplate
      title="Quizzes"
      subtitle="Test your knowledge and track your progress"
    >
      {/* Search and Filters */}
      <Card className="p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search quizzes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">All Difficulties</option>
              {difficulties.map(d => (
                <option key={d} value={d.toLowerCase()}>{d}</option>
              ))}
            </select>
          </div>

          {/* Subject Filter */}
          {subjects.length > 0 && (
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">All Subjects</option>
              {subjects.map(s => (
                <option key={s} value={s.toLowerCase()}>{s}</option>
              ))}
            </select>
          )}

          {/* Create Quiz Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Create Quiz
          </motion.button>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">{quizzes.length}</div>
              <div className="text-sm text-gray-600">Total Quizzes</div>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">{filteredQuizzes.length}</div>
              <div className="text-sm text-gray-600">Available Now</div>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">
                {quizzes.reduce((sum, q) => sum + (q.questionCount || 0), 0)}
              </div>
              <div className="text-sm text-gray-600">Total Questions</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Error State */}
      {error && (
        <Card className="p-6 mb-6 bg-red-50 border-red-200">
          <div className="flex items-center justify-between">
            <div className="text-red-800">{error}</div>
            <button
              onClick={fetchQuizzes}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </Card>
      )}

      {/* Loading State */}
      {loading ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </motion.div>
      ) : filteredQuizzes.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Quizzes Found</h3>
          <p className="text-gray-600 mb-6">
            {searchQuery || selectedDifficulty !== 'all' || selectedSubject !== 'all'
              ? 'Try adjusting your filters'
              : 'Create your first quiz to get started'}
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
          >
            Create Quiz
          </motion.button>
        </Card>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredQuizzes
            .filter(quiz => quiz.questionCount > 0 || (quiz.questions && quiz.questions.length > 0))
            .map((quiz) => (
              <motion.div key={quiz.id} variants={itemVariants}>
                <QuizCard quiz={quiz} onStart={handleStartQuiz} />
              </motion.div>
            ))}
        </motion.div>
      )}

      {/* Create Quiz Modal */}
      {showCreateModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => {
            setShowCreateModal(false);
            setCreateSource('');
            setSelectedPdfId('');
            setCreateMode('text');
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Create New Quiz</h3>
            
            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
              <button
                onClick={() => setCreateMode('text')}
                className={`px-4 py-2 font-semibold transition-colors ${
                  createMode === 'text'
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                From Text
              </button>
              <button
                onClick={() => setCreateMode('pdf')}
                className={`px-4 py-2 font-semibold transition-colors ${
                  createMode === 'pdf'
                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                From PDF
              </button>
            </div>

            {/* Text Mode */}
            {createMode === 'text' && (
              <>
                <p className="text-gray-600 mb-4">
                  Paste your chapter text or study material below. We'll generate quiz questions for you.
                </p>
                <textarea
                  value={createSource}
                  onChange={(e) => setCreateSource(e.target.value)}
                  placeholder="Paste your text here..."
                  className="w-full h-48 p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </>
            )}

            {/* PDF Mode */}
            {createMode === 'pdf' && (
              <>
                <p className="text-gray-600 mb-4">
                  Select a PDF document to generate quiz questions from its content.
                </p>
                {loadingPdfs ? (
                  <div className="w-full h-48 flex items-center justify-center border border-gray-200 rounded-xl">
                    <div className="text-gray-500">Loading PDFs...</div>
                  </div>
                ) : pdfs.length === 0 ? (
                  <div className="w-full h-48 flex flex-col items-center justify-center border border-gray-200 rounded-xl bg-gray-50">
                    <FileText className="w-12 h-12 text-gray-400 mb-2" />
                    <p className="text-gray-500 text-center mb-2">No PDFs uploaded yet</p>
                    <p className="text-sm text-gray-400 text-center">Upload a PDF in the PDF Tools page first</p>
                  </div>
                ) : (
                  <div className="w-full max-h-48 overflow-y-auto border border-gray-200 rounded-xl">
                    {pdfs.map((pdf) => (
                      <button
                        key={pdf.id}
                        onClick={() => setSelectedPdfId(pdf.id)}
                        className={`w-full text-left p-4 border-b border-gray-100 last:border-b-0 transition-colors ${
                          selectedPdfId === pdf.id
                            ? 'bg-indigo-50 border-indigo-200'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            selectedPdfId === pdf.id
                              ? 'border-indigo-600 bg-indigo-600'
                              : 'border-gray-300'
                          }`}>
                            {selectedPdfId === pdf.id && (
                              <div className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <div className="font-medium text-gray-800 truncate">{pdf.filename}</div>
                              {pdf.hasQuiz && (
                                <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                                  Quiz exists
                                </span>
                              )}
                            </div>
                            {pdf.createdAt && (
                              <div className="text-xs text-gray-500">
                                {new Date(pdf.createdAt).toLocaleDateString()}
                                {pdf.hasQuiz && ' • Will use existing quiz (saves tokens)'}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            <div className="flex gap-4 mt-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowCreateModal(false);
                  setCreateSource('');
                  setSelectedPdfId('');
                  setCreateMode('text');
                }}
                className="flex-1 px-6 py-3 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCreateQuiz}
                disabled={
                  (createMode === 'text' && !createSource.trim()) ||
                  (createMode === 'pdf' && !selectedPdfId) ||
                  creating
                }
                className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? 'Creating...' : 'Generate Quiz'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Quiz Runner */}
      {selectedQuiz && (
        <QuizRunner
          quiz={selectedQuiz}
          onClose={() => setSelectedQuiz(null)}
          onSubmit={handleSubmitQuiz}
        />
      )}
    </PageTemplate>
  );
}
