import { motion } from 'framer-motion';
import { Clock, BookOpen, TrendingUp, Play, FileText } from 'lucide-react';
import Card from '../components/Card.jsx';

export default function QuizCard({ quiz, onStart }) {
  const difficultyColors = {
    easy: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    hard: 'bg-red-100 text-red-700'
  };

  return (
    <Card hover className="p-6">
      <div className="flex flex-col h-full">
        {/* PDF Name - Prominent Header */}
        {quiz.documentName && (
          <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-200">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-indigo-600 truncate">
                {quiz.documentName}
              </div>
              <div className="text-xs text-gray-500">PDF Quiz</div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              {quiz.documentName ? quiz.documentName.replace('.pdf', '') : (quiz.title || 'Untitled Quiz')}
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                difficultyColors[quiz.difficulty?.toLowerCase()] || difficultyColors.medium
              }`}>
                {quiz.difficulty || 'Medium'}
              </span>
              {quiz.subject && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                  {quiz.subject}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            <span>{quiz.questionCount || quiz.questions?.length || 0} questions</span>
          </div>
          {quiz.timeLimit && (
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{quiz.timeLimit} min</span>
            </div>
          )}
        </div>

        {/* Description */}
        {quiz.description && !quiz.documentName && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{quiz.description}</p>
        )}

        {/* Footer */}
        <div className="mt-auto pt-4 border-t border-gray-100">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onStart(quiz)}
            disabled={!quiz.questions || quiz.questions.length === 0}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4" />
            {quiz.questions && quiz.questions.length > 0 ? 'Start Quiz' : 'Loading...'}
          </motion.button>
        </div>
      </div>
    </Card>
  );
}

