const express = require('express');
const router = express.Router();
const {
    createClassroom,
    joinClassroom,
    getClassroom,
    getMyClassrooms,
    updateProblem
} = require('../controllers/classroomController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Get user's classrooms (works for both roles)
router.get('/', getMyClassrooms);

// Create classroom (instructor only)
router.post('/', authorize('instructor'), createClassroom);

// Join classroom (student only)
router.post('/join', authorize('student'), joinClassroom);

// Get specific classroom
router.get('/:id', getClassroom);

// Update problem statement (instructor only)
router.put('/:id/problem', authorize('instructor'), updateProblem);

module.exports = router;
