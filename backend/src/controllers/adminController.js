const { User, Course, Quiz, QuizAttempt } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { hashPassword } = require('../config/auth');
const { db } = require('../config/database');
const { pick, readPage } = require('../utils');

const USER_FIELDS = ['first_name', 'last_name', 'email', 'role', 'student_id', 'major', 'year_level', 'gpa', 'is_active'];

// Get system analytics
const getSystemAnalytics = asyncHandler(async (req, res) => {
    const [
        totalUsers,
        totalCourses,
        totalQuizzes,
        totalQuizAttempts,
        recentUsers,
        recentCourses,
        userRoleDistribution,
        courseEnrollmentStats
    ] = await Promise.all([
        // Basic counts
        User.query().where('is_active', true).resultSize(),
        Course.query().where('is_active', true).resultSize(),
        Quiz.query().where('is_published', true).resultSize(),
        QuizAttempt.query().where('is_completed', true).resultSize(),
        
        // Recent activity
        User.query()
            .where('is_active', true)
            .orderBy('created_at', 'desc')
            .limit(10)
            .select('id', 'first_name', 'last_name', 'email', 'role', 'created_at'),
        
        Course.query()
            .where('is_active', true)
            .orderBy('created_at', 'desc')
            .limit(10)
            .withGraphFetched('instructor'),
        
        // User role distribution
        User.query()
            .where('is_active', true)
            .select('role')
            .count('* as count')
            .groupBy('role'),
        
        // Course enrollment statistics
        Course.query()
            .where('is_active', true)
            .withGraphFetched('enrollments')
            .select('id', 'title', 'course_code')
    ]);

    // Calculate enrollment counts
    const courseStats = courseEnrollmentStats.map(course => ({
        id: course.id,
        title: course.title,
        course_code: course.course_code,
        enrollment_count: course.enrollments ? course.enrollments.length : 0
    }));

    const analytics = {
        overview: {
            total_users: totalUsers,
            total_courses: totalCourses,
            total_quizzes: totalQuizzes,
            total_quiz_attempts: totalQuizAttempts
        },
        user_distribution: userRoleDistribution.reduce((acc, item) => {
            acc[item.role] = parseInt(item.count);
            return acc;
        }, {}),
        recent_activity: {
            users: recentUsers,
            courses: recentCourses
        },
        course_enrollments: courseStats
    };

    res.json({ analytics });
});

// Get all users
const getAllUsers = asyncHandler(async (req, res) => {
    const { search, role, is_active } = req.query;
    const { page, limit, offset } = readPage(req.query);

    const query = User.query();
    if (search) {
        query.where((builder) => ['first_name', 'last_name', 'email', 'student_id']
            .forEach((column) => builder.orWhere(column, 'ilike', `%${search}%`)));
    }
    if (role) query.where('role', role);
    if (is_active !== undefined) query.where('is_active', is_active === 'true');

    const total = await query.resultSize();
    const users = await query.orderBy('created_at', 'desc').limit(limit).offset(offset);

    res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

// Get user by ID
const getUser = asyncHandler(async (req, res) => {
    const user = await User.query()
        .findById(req.params.id)
        .withGraphFetched('[enrollments.course, quizAttempts, achievements.achievement]');

    if (!user) {
        return res.status(404).json({
            error: 'Not found',
            message: 'User not found'
        });
    }

    // Remove password hash
    const userResponse = {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        student_id: user.student_id,
        role: user.role,
        major: user.major,
        year_level: user.year_level,
        gpa: user.gpa,
        total_credits: user.total_credits,
        study_streak: user.study_streak,
        profile_picture: user.profile_picture,
        is_active: user.is_active,
        email_verified: user.email_verified,
        created_at: user.created_at,
        updated_at: user.updated_at,
        enrollments: user.enrollments,
        quiz_attempts: user.quizAttempts,
        achievements: user.achievements
    };

    res.json({ user: userResponse });
});

// An administrator must not lock themselves out
const isSelf = (req, res) => {
    if (req.params.id !== req.user.id) return false;
    res.status(400).json({ error: 'Bad request', message: 'You cannot change your own role or status' });
    return true;
};

// Update user
const updateUser = asyncHandler(async (req, res) => {
    const changes = pick(req.body, USER_FIELDS);
    if (('role' in changes || 'is_active' in changes) && isSelf(req, res)) return;

    const user = await User.query().patchAndFetchById(req.params.id, changes);
    if (!user) {
        res.status(404).json({ error: 'Not found', message: 'User not found' });
        return;
    }
    res.json({ message: 'User updated successfully', user });
});

// Deactivate user
const deleteUser = asyncHandler(async (req, res) => {
    if (isSelf(req, res)) return;
    const updated = await User.query().findById(req.params.id).patch({ is_active: false });
    if (!updated) {
        res.status(404).json({ error: 'Not found', message: 'User not found' });
        return;
    }
    res.json({ message: 'User deactivated successfully' });
});

// Get system health status
const getSystemHealth = asyncHandler(async (req, res) => {
    const database = await db.raw('SELECT 1').then(() => 'connected', () => 'unavailable');
    res.json({
        timestamp: new Date().toISOString(),
        status: database === 'connected' ? 'healthy' : 'degraded',
        services: { database, ai: process.env.OPENAI_API_KEY ? 'configured' : 'not configured' },
        metrics: { system_uptime: process.uptime(), memory_usage: process.memoryUsage() }
    });
});

// Bulk operations
const bulkDeleteUsers = asyncHandler(async (req, res) => {
    const { user_ids } = req.body;

    if (!Array.isArray(user_ids) || user_ids.length === 0) {
        return res.status(400).json({
            error: 'Bad request',
            message: 'User IDs array is required'
        });
    }

    const result = await User.query()
        .whereIn('id', user_ids.filter((id) => id !== req.user.id))
        .patch({ is_active: false });

    res.json({
        message: `${result} users deactivated successfully`,
        affected_count: result
    });
});

const bulkCreateUsers = asyncHandler(async (req, res) => {
    const { users } = req.body;

    if (!Array.isArray(users) || users.length === 0) {
        return res.status(400).json({
            error: 'Bad request',
            message: 'Users array is required'
        });
    }

    if (users.some((user) => typeof user?.password !== 'string' || user.password.length < 8)) {
        return res.status(400).json({
            error: 'Bad request',
            message: 'Every user needs a password of at least 8 characters'
        });
    }

    const records = await Promise.all(users.map(async (user) => ({
        ...pick(user, USER_FIELDS),
        email: String(user.email).trim().toLowerCase(),
        password_hash: await hashPassword(user.password)
    })));
    // All or nothing, so a bad row does not leave half the list created
    const createdUsers = await User.transaction((trx) => User.query(trx).insert(records));

    res.status(201).json({
        message: `${createdUsers.length} users created successfully`,
        users: createdUsers
    });
});

module.exports = {
    getSystemAnalytics,
    getAllUsers,
    getUser,
    updateUser,
    deleteUser,
    getSystemHealth,
    bulkDeleteUsers,
    bulkCreateUsers
};