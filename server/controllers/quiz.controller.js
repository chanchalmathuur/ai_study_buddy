import { generateQuiz } from '../services/together.service.js';
import Quiz from '../models/Quiz.js';

export async function quizController(req, res) {
  try {
    const { text, numQuestions = 10 } = req.body || {};
    if (!text) return res.status(400).json({ error: 'text is required' });
    const quiz = await generateQuiz(text, { numQuestions });
    
    // Convert quiz format: answer index -> correctAnswer string
    const formattedQuestions = quiz.map(q => ({
      question: q.question,
      options: q.options || [],
      correctAnswer: q.options?.[q.answer] || q.correctAnswer || q.options?.[0] || '',
      explanation: q.explanation || ''
    }));
    
    // Save quiz to database
    const savedQuiz = await Quiz.create({
      questions: formattedQuestions,
      sourceText: text,
      topic: 'Generated Quiz'
    });
    
    res.json({ quiz, id: savedQuiz._id });
  } catch (e) {
    console.error('Error generating quiz:', e);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
}

export async function getQuizzesController(req, res) {
  try {
    const quizzes = await Quiz.find().sort({ createdAt: -1 }).limit(50);
    const formattedQuizzes = quizzes.map(quiz => ({
      id: quiz._id.toString(),
      title: quiz.topic || 'Untitled Quiz',
      subject: 'General',
      difficulty: 'Medium',
      questionCount: quiz.questions?.length || 0,
      timeLimit: 15,
      description: `Quiz generated from ${quiz.sourceText?.substring(0, 50)}...` || 'Generated quiz',
      questions: quiz.questions || []
    }));
    res.json({ quizzes: formattedQuizzes });
  } catch (e) {
    console.error('Error fetching quizzes:', e);
    res.status(500).json({ error: 'Failed to fetch quizzes' });
  }
}

export async function getQuizByIdController(req, res) {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    const formattedQuiz = {
      id: quiz._id.toString(),
      title: quiz.topic || 'Untitled Quiz',
      subject: 'General',
      difficulty: 'Medium',
      questionCount: quiz.questions?.length || 0,
      timeLimit: 15,
      questions: quiz.questions.map((q) => {
        const answerIndex = q.options?.indexOf(q.correctAnswer);
        return {
          question: q.question,
          options: q.options || [],
          answer: answerIndex >= 0 ? answerIndex : 0,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation || ''
        };
      })
    };
    
    res.json({ quiz: formattedQuiz });
  } catch (e) {
    console.error('Error fetching quiz:', e);
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
}

export async function submitQuizController(req, res) {
  try {
    const { quizId, score, total, answers, timeTakenSec } = req.body;
    
    // Save to analytics
    const Analytics = (await import('../models/Analytics.js')).default;
    const analytics = await Analytics.getOrCreate();
    analytics.history.push({
      score,
      total,
      topic: 'Quiz',
      timeTakenSec: timeTakenSec || 0,
      at: new Date()
    });
    await analytics.save();
    
    res.json({ success: true, score, total });
  } catch (e) {
    console.error('Error submitting quiz:', e);
    res.status(500).json({ error: 'Failed to submit quiz' });
  }
}


