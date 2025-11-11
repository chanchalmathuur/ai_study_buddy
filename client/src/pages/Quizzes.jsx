import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Plus, BookOpen, TrendingUp } from 'lucide-react';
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

  useEffect(() => {
    fetchQuizzes();
  }, []);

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
      // Fetch full quiz details if not already loaded
      if (!quiz.questions || quiz.questions.length === 0) {
        const response = await api.get(`/quizzes/${quiz.id}`);
        setSelectedQuiz(response.data.quiz || quiz);
      } else {
        setSelectedQuiz(quiz);
      }
    } catch (err) {
      console.error('Error loading quiz:', err);
      // Use mock questions for demonstration
      setSelectedQuiz({
        ...quiz,
        questions: getMockQuestions(quiz.questionCount || 10)
      });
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
    if (!createSource.trim()) return;
    
    try {
      setCreating(true);
      const response = await api.post('/quiz', {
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
    } catch (err) {
      console.error('Error creating quiz:', err);
      alert('Failed to create quiz. Please try again.');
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
          {filteredQuizzes.map((quiz) => (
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
          onClick={() => setShowCreateModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Create New Quiz</h3>
            <p className="text-gray-600 mb-4">
              Paste your chapter text or study material below. We'll generate quiz questions for you.
            </p>
            <textarea
              value={createSource}
              onChange={(e) => setCreateSource(e.target.value)}
              placeholder="Paste your text here..."
              className="w-full h-48 p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
            <div className="flex gap-4 mt-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowCreateModal(false);
                  setCreateSource('');
                }}
                className="flex-1 px-6 py-3 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCreateQuiz}
                disabled={!createSource.trim() || creating}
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
