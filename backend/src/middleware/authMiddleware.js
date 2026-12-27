const { verifyToken } = require('../config/auth');
const { User, Course, Quiz, Enrollment } = require('../models');
const { asyncHandler } = require('./errorMiddleware');

// Authenticate user based on JWT token
const authenticate = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                error: 'Access denied',
                message: 'No token provided'
            });
        }

        const decoded = verifyToken(token);
        const user = await User.query().findById(decoded.id);

        // A new token version (after a password change) ends older sessions
        if (!user || !user.is_active || user.token_version !== decoded.tokenVersion) {
            return res.status(401).json({
                error: 'Access denied',
                message: 'Invalid or expired token'
            });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            error: 'Access denied',
            message: 'Invalid or expired token'
        });
    }
};

// Require specific roles
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Access denied',
                message: 'Authentication required'
            });
        }

        const userRole = req.user.role;
        const authorizedRoles = Array.isArray(roles) ? roles : [roles];

        if (!authorizedRoles.includes(userRole)) {
            return res.status(403).json({
                error: 'Access denied',
                message: `Insufficient permissions. Required role: ${roles}`
            });
        }

        next();
    };
};

// Require admin role
const requireAdmin = requireRole('admin');

// Require teacher or admin role
const requireTeacher = requireRole(['teacher', 'admin']);

// Require student role
const requireStudent = requireRole('student');

const deny = (res, status, message) => res.status(status).json({
    error: { 400: 'Bad request', 403: 'Access denied', 404: 'Not found' }[status], message
});

/**
 * Load the course a request is about and work out the user's part in it.
 * `findCourseId` says where the course id comes from for that route.
 */
const loadCourse = (findCourseId) => asyncHandler(async (req, res, next) => {
    const courseId = await findCourseId(req);
    const course = courseId && await Course.query().findById(courseId);
    if (!course) return deny(res, 404, 'Course not found');

    req.course = course;
    req.canManageCourse = req.user.role === 'admin' || course.instructor_id === req.user.id;
    return next();
});

const courseFromParams = loadCourse((req) => req.params.courseId);
const courseFromBody = loadCourse((req) => req.body.course_id);
const courseFromQuiz = loadCourse(async (req) => {
    req.quiz = await Quiz.query().findById(req.params.quizId);
    return req.quiz?.course_id;
});

// Use after one of the loaders above
const requireCourseManager = (req, res, next) => (
    req.canManageCourse ? next() : deny(res, 403, 'You must be the course instructor or an admin')
);

const requireCourseMember = asyncHandler(async (req, res, next) => {
    if (req.canManageCourse) return next();
    const enrollment = await Enrollment.query().findOne({
        student_id: req.user.id, course_id: req.course.id, status: 'active'
    });
    return enrollment ? next() : deny(res, 403, 'You must be enrolled in this course');
});

module.exports = {
    authenticate,
    requireAdmin,
    requireTeacher,
    requireStudent,
    courseFromParams,
    courseFromBody,
    courseFromQuiz,
    requireCourseManager,
    requireCourseMember
};
