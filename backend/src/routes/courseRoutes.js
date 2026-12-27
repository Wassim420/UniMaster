const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
    getCourses,
    getMyCourses,
    getCourse,
    createCourse,
    updateCourse,
    deleteCourse,
    enrollInCourse,
    getCourseMaterials,
    uploadCourseMaterial,
    getCourseAssignments,
    createAssignment,
    getCourseStats,
    courseValidation
} = require('../controllers/courseController');
const {
    requireTeacher,
    requireAdmin,
    requireStudent,
    courseFromParams,
    requireCourseManager,
    requireCourseMember
} = require('../middleware/authMiddleware');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, '../../uploads');
        // Create uploads directory if it doesn't exist
        if (!require('fs').existsSync(uploadPath)) {
            require('fs').mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const ALLOWED_EXTENSIONS = [
    '.jpg', '.jpeg', '.png', '.gif', '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.mp4', '.mov', '.avi', '.mp3', '.wav'
];

const fileFilter = (req, file, cb) => {
    if (ALLOWED_EXTENSIONS.includes(path.extname(file.originalname).toLowerCase())) return cb(null, true);
    const error = new Error('Invalid file type');
    error.statusCode = 400;
    return cb(error);
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
    },
    fileFilter: fileFilter
});

// Course routes
router.get('/', getCourses);
router.get('/my-courses', getMyCourses);
router.get('/:courseId', courseFromParams, getCourse);
router.get('/:courseId/stats', courseFromParams, requireCourseManager, getCourseStats);

// Course management
router.post('/', requireTeacher, courseValidation, createCourse);
router.put('/:courseId', courseFromParams, requireCourseManager, courseValidation, updateCourse);
router.delete('/:courseId', requireAdmin, courseFromParams, deleteCourse);

// Enrollment routes
router.post('/:courseId/enroll', requireStudent, courseFromParams, enrollInCourse);

// Course materials routes
router.get('/:courseId/materials', courseFromParams, requireCourseMember, getCourseMaterials);
router.post('/:courseId/materials', courseFromParams, requireCourseManager, upload.single('file'), uploadCourseMaterial);

// Assignment routes
router.get('/:courseId/assignments', courseFromParams, requireCourseMember, getCourseAssignments);
router.post('/:courseId/assignments', courseFromParams, requireCourseManager, createAssignment);

module.exports = router;
