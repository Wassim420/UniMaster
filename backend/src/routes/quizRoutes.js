const express = require('express');
const router = express.Router();
const {
    getAvailableQuizzes,
    getQuiz,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    startQuizAttempt,
    submitQuizAnswers,
    getQuizResults,
    getQuizStats,
    getQuizHistory,
    getQuizLeaderboard,
    addQuestion,
    quizValidation,
    questionValidation
} = require('../controllers/quizController');
const {
    requireStudent,
    requireTeacher,
    courseFromBody,
    courseFromQuiz,
    requireCourseManager,
    requireCourseMember
} = require('../middleware/authMiddleware');

// Quiz attempts
router.get('/available', getAvailableQuizzes);
router.get('/history', getQuizHistory);
router.post('/attempts/:attemptId/submit', submitQuizAnswers);
router.get('/attempts/:attemptId/results', getQuizResults);
router.post('/:quizId/start', requireStudent, courseFromQuiz, requireCourseMember, startQuizAttempt);

// Quizzes
router.get('/:quizId', courseFromQuiz, requireCourseMember, getQuiz);
router.get('/:quizId/leaderboard', courseFromQuiz, requireCourseMember, getQuizLeaderboard);
router.get('/:quizId/stats', courseFromQuiz, requireCourseManager, getQuizStats);

// Quiz management, for the course's teacher and admins
router.post('/', requireTeacher, courseFromBody, requireCourseManager, quizValidation, createQuiz);
router.put('/:quizId', courseFromQuiz, requireCourseManager, quizValidation, updateQuiz);
router.delete('/:quizId', courseFromQuiz, requireCourseManager, deleteQuiz);
router.post('/:quizId/questions', courseFromQuiz, requireCourseManager, questionValidation, addQuestion);

module.exports = router;
