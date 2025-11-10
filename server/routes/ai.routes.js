import { Router } from 'express';
import { summarizeController } from '../controllers/summarize.controller.js';
import { 
  flashcardsController,
  getPdfsForFlashcardsController,
  generateFlashcardsForPdfController,
  getFlashcardsForPdfController
} from '../controllers/flashcards.controller.js';
import { quizController } from '../controllers/quiz.controller.js';
import { solveController } from '../controllers/solve.controller.js';

const router = Router();

router.post('/summarize', summarizeController);
router.post('/flashcards', flashcardsController); // Legacy endpoint
router.get('/flashcards/pdfs', getPdfsForFlashcardsController);
router.post('/flashcards/generate/:documentId', generateFlashcardsForPdfController);
router.get('/flashcards/document/:documentId', getFlashcardsForPdfController);
router.post('/quiz', quizController);
router.post('/solve', solveController);

export default router;


