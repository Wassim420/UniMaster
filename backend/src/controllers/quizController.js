const { Quiz, Question, QuizAttempt, User } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { body, validationResult } = require('express-validator');
const { pick, readPage } = require('../utils');

const QUIZ_FIELDS = [
    'title', 'description', 'instructions', 'time_limit', 'total_questions', 'total_marks', 'passing_marks',
    'difficulty_level', 'quiz_type', 'is_published', 'scheduled_date', 'due_date'
];
const QUESTION_FIELDS = [
    'question_type', 'question_text', 'options', 'correct_answer', 'explanation', 'marks', 'difficulty', 'order_index'
];

const withoutAnswers = ({ correct_answer, explanation, ...question }) => question;

// Validation rules
const quizValidation = [
    body('title').trim().isLength({ min: 1, max: 255 }).withMessage('Quiz title is required'),
    body('total_questions').isInt({ min: 1 }).toInt().withMessage('Total questions must be a positive integer'),
    body('total_marks').isInt({ min: 1 }).toInt().withMessage('Total marks must be a positive integer'),
    body('time_limit').optional().isInt({ min: 1, max: 480 }).toInt().withMessage('Time limit must be between 1 and 480 minutes'),
    body('quiz_type').isIn(['practice', 'graded', 'timed']).withMessage('Invalid quiz type'),
    body('difficulty_level').optional().isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty level')
];

const questionValidation = [
    body('question_type').isIn(['multiple_choice', 'true_false', 'short_answer', 'essay', 'matching', 'fill_blank']),
    body('question_text').trim().isLength({ min: 1 }).withMessage('Question text is required'),
    body('correct_answer').trim().isLength({ min: 1 }).withMessage('Correct answer is required'),
    body('marks').optional().isInt({ min: 1 }).toInt().withMessage('Marks must be a positive integer')
];

// Get available quizzes
const getAvailableQuizzes = asyncHandler(async (req, res) => {
    const { courseId } = req.query;
    const quizzes = await Quiz.getAvailableQuizzes(req.user.id, courseId);
    
    res.json({ quizzes });
});

// Get quiz by ID. Answers are shown to its managers, and to students who can no longer retake it.
const getQuiz = asyncHandler(async (req, res) => {
    const questions = (await Question.findByQuiz(req.quiz.id)).map((q) => q.toJSON());
    if (req.canManageCourse) {
        return res.json({ quiz: { ...req.quiz.toJSON(), questions }, canAttempt: false, reason: null });
    }
    if (!req.quiz.is_published) {
        return res.status(404).json({ error: 'Not found', message: 'Quiz not found' });
    }

    const { canAttempt, reason } = await Quiz.canUserAttempt(req.quiz.id, req.user.id);
    const finished = !canAttempt && await Quiz.hasUserAttempted(req.quiz.id, req.user.id);
    return res.json({
        quiz: { ...req.quiz.toJSON(), questions: finished ? questions : questions.map(withoutAnswers) },
        canAttempt,
        reason
    });
});

// Create quiz
const createQuiz = asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
        });
    }

    const quiz = await Quiz.query().insert({
        ...pick(req.body, QUIZ_FIELDS),
        course_id: req.course.id,
        created_by: req.user.id
    });

    res.status(201).json({
        message: 'Quiz created successfully',
        quiz
    });
});

// Update quiz
const updateQuiz = asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
        });
    }

    const quiz = await req.quiz.$query().patchAndFetch(pick(req.body, QUIZ_FIELDS));

    res.json({
        message: 'Quiz updated successfully',
        quiz
    });
});

// Delete quiz
const deleteQuiz = asyncHandler(async (req, res) => {
    await req.quiz.$query().delete();
    
    res.json({
        message: 'Quiz deleted successfully'
    });
});

// Start quiz attempt
const startQuizAttempt = asyncHandler(async (req, res) => {
    const { quiz } = req;
    const { canAttempt, reason } = await Quiz.canUserAttempt(quiz.id, req.user.id);
    if (!canAttempt) {
        return res.status(403).json({ error: 'Access denied', message: reason });
    }

    // Check for existing incomplete attempt
    const existingAttempt = await QuizAttempt.query()
        .where('student_id', req.user.id)
        .where('quiz_id', quiz.id)
        .where('is_completed', false)
        .first();

    if (existingAttempt) {
        return res.json({
            message: 'Resuming existing attempt',
            attempt_id: existingAttempt.id,
            start_time: existingAttempt.start_time
        });
    }

    // Create new attempt
    const attempt = await QuizAttempt.startAttempt(
        req.user.id,
        quiz.id,
        req.ip,
        req.get('User-Agent')
    );

    res.status(201).json({
        message: 'Quiz attempt started',
        attempt_id: attempt.id,
        start_time: attempt.start_time,
        time_limit: quiz.time_limit
    });
});

// Submit quiz answers
const submitQuizAnswers = asyncHandler(async (req, res) => {
    const { attemptId } = req.params;
    const { answers } = req.body;
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
        return res.status(400).json({ error: 'Bad request', message: 'Answers must be an object keyed by question id' });
    }

    // Get the attempt
    const attempt = await QuizAttempt.query().findById(attemptId);
    if (!attempt || attempt.student_id !== req.user.id) {
        return res.status(404).json({
            error: 'Not found',
            message: 'Quiz attempt not found'
        });
    }

    if (attempt.is_completed) {
        return res.status(400).json({
            error: 'Bad request',
            message: 'Quiz already completed'
        });
    }

    // Get quiz questions
    const quiz = await Quiz.query()
        .findById(attempt.quiz_id)
        .withGraphFetched('questions');

    // Late answers do not count. Thirty seconds are allowed for a slow connection.
    const elapsed = (Date.now() - new Date(attempt.start_time)) / 1000;
    const timedOut = Boolean(quiz.time_limit) && elapsed > quiz.time_limit * 60 + 30;
    const accepted = timedOut ? {} : answers;

    // Calculate score
    let totalScore = 0;
    let totalMarks = 0;
    const results = [];

    for (const question of quiz.questions) {
        const userAnswer = accepted[question.id];
        const isCorrect = question.validateAnswer(userAnswer);
        
        totalMarks += question.marks;
        
        if (isCorrect) {
            totalScore += question.marks;
        }

        results.push({
            question_id: question.id,
            user_answer: userAnswer,
            correct_answer: question.correct_answer,
            is_correct: isCorrect,
            marks: question.marks
        });
    }

    const percentage = totalMarks > 0 ? (totalScore / totalMarks) * 100 : 0;

    await User.updateStudyStreak(req.user.id);
    const completedAttempt = await attempt.complete(accepted, totalScore, Math.round(percentage * 100) / 100);

    res.json({
        message: 'Quiz submitted successfully',
        results: {
            score: totalScore,
            total_marks: totalMarks,
            percentage: Math.round(percentage * 100) / 100,
            timed_out: timedOut,
            // Essays and matching questions score 0 until a teacher grades them
            needs_grading: results.some((r) => r.is_correct === null),
            questions: results
        },
        attempt_id: completedAttempt.id
    });
});

// Get quiz results
const getQuizResults = asyncHandler(async (req, res) => {
    const { attemptId } = req.params;
    
    const attempt = await QuizAttempt.query()
        .findById(attemptId)
        .where({ student_id: req.user.id, is_completed: true })
        .withGraphFetched('quiz.[course, questions]');

    if (!attempt) {
        return res.status(404).json({
            error: 'Not found',
            message: 'Quiz attempt not found'
        });
    }

    res.json({
        attempt,
        results: {
            score: attempt.score,
            total_marks: attempt.quiz.total_marks,
            percentage: attempt.percentage,
            time_taken: attempt.formattedDuration
        }
    });
});

// Get quiz statistics
const getQuizStats = asyncHandler(async (req, res) => {
    const stats = await Quiz.getQuizStats(req.quiz.id);
    
    if (!stats) {
        return res.status(404).json({
            error: 'Not found',
            message: 'Quiz not found'
        });
    }

    res.json({ stats });
});

// Get user quiz history
const getQuizHistory = asyncHandler(async (req, res) => {
    const { page, limit, offset } = readPage(req.query, 10);
    
    const history = await QuizAttempt.getUserQuizHistory(req.user.id, limit, offset);
    
    res.json({
        history,
        pagination: {
            page,
            limit
        }
    });
});

// Get quiz leaderboard
const getQuizLeaderboard = asyncHandler(async (req, res) => {
    const { limit } = readPage(req.query, 10);
    const leaderboard = await QuizAttempt.getQuizLeaderboard(req.quiz.id, limit);
    
    res.json({ leaderboard });
});

// Add question to quiz
const addQuestion = asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
        });
    }

    const question = await Question.query().insert({
        ...pick(req.body, QUESTION_FIELDS),
        quiz_id: req.quiz.id
    });

    res.status(201).json({
        message: 'Question added successfully',
        question
    });
});

module.exports = {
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
};