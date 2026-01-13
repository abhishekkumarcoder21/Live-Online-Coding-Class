const Classroom = require('../models/Classroom');
const User = require('../models/User');

/**
 * @desc    Create a new classroom
 * @route   POST /api/classrooms
 * @access  Private (Instructor only)
 */
exports.createClassroom = async (req, res) => {
    try {
        const { name } = req.body;

        // Generate unique join code
        let joinCode;
        let codeExists = true;

        // Keep generating until we get a unique code
        while (codeExists) {
            joinCode = Classroom.generateJoinCode();
            const existing = await Classroom.findOne({ joinCode });
            codeExists = !!existing;
        }

        const classroom = await Classroom.create({
            name,
            joinCode,
            instructor: req.user.id
        });

        res.status(201).json({
            success: true,
            classroom: {
                id: classroom._id,
                name: classroom.name,
                joinCode: classroom.joinCode,
                isActive: classroom.isActive
            }
        });
    } catch (error) {
        console.error('Create classroom error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating classroom',
            error: error.message
        });
    }
};

/**
 * @desc    Join a classroom with code
 * @route   POST /api/classrooms/join
 * @access  Private (Student only)
 */
exports.joinClassroom = async (req, res) => {
    try {
        const { joinCode } = req.body;

        const classroom = await Classroom.findOne({
            joinCode: joinCode.toUpperCase(),
            isActive: true
        });

        if (!classroom) {
            return res.status(404).json({
                success: false,
                message: 'Classroom not found or inactive'
            });
        }

        // Check if already joined
        if (classroom.students.includes(req.user.id)) {
            return res.status(400).json({
                success: false,
                message: 'Already joined this classroom'
            });
        }

        // Add student to classroom
        classroom.students.push(req.user.id);

        // Initialize student's code entry
        classroom.studentCodes.push({
            student: req.user.id,
            code: classroom.problemStatement.starterCode || ''
        });

        await classroom.save();

        // Add classroom to user's joined classrooms
        await User.findByIdAndUpdate(req.user.id, {
            $addToSet: { joinedClassrooms: classroom._id }
        });

        res.json({
            success: true,
            classroom: {
                id: classroom._id,
                name: classroom.name,
                joinCode: classroom.joinCode
            }
        });
    } catch (error) {
        console.error('Join classroom error:', error);
        res.status(500).json({
            success: false,
            message: 'Error joining classroom',
            error: error.message
        });
    }
};

/**
 * @desc    Get classroom by ID
 * @route   GET /api/classrooms/:id
 * @access  Private
 */
exports.getClassroom = async (req, res) => {
    try {
        const classroom = await Classroom.findById(req.params.id)
            .populate('instructor', 'name email')
            .populate('students', 'name email')
            .populate('studentCodes.student', 'name email');

        if (!classroom) {
            return res.status(404).json({
                success: false,
                message: 'Classroom not found'
            });
        }

        // Check if user has access
        const isInstructor = classroom.instructor._id.toString() === req.user.id;
        const isStudent = classroom.students.some(s => s._id.toString() === req.user.id);

        if (!isInstructor && !isStudent) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this classroom'
            });
        }

        res.json({
            success: true,
            classroom: {
                id: classroom._id,
                name: classroom.name,
                joinCode: classroom.joinCode,
                instructor: classroom.instructor,
                students: classroom.students,
                problemStatement: classroom.problemStatement,
                instructorCode: classroom.instructorCode,
                studentCodes: isInstructor ? classroom.studentCodes : [],
                isActive: classroom.isActive,
                role: isInstructor ? 'instructor' : 'student'
            }
        });
    } catch (error) {
        console.error('Get classroom error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching classroom',
            error: error.message
        });
    }
};

/**
 * @desc    Get user's classrooms
 * @route   GET /api/classrooms
 * @access  Private
 */
exports.getMyClassrooms = async (req, res) => {
    try {
        let classrooms;

        if (req.user.role === 'instructor') {
            // Get classrooms created by instructor
            classrooms = await Classroom.find({ instructor: req.user.id })
                .select('name joinCode isActive students createdAt')
                .sort('-createdAt');
        } else {
            // Get classrooms joined by student
            classrooms = await Classroom.find({
                students: req.user.id,
                isActive: true
            })
                .select('name joinCode instructor')
                .populate('instructor', 'name')
                .sort('-createdAt');
        }

        res.json({
            success: true,
            count: classrooms.length,
            classrooms
        });
    } catch (error) {
        console.error('Get classrooms error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching classrooms',
            error: error.message
        });
    }
};

/**
 * @desc    Update problem statement
 * @route   PUT /api/classrooms/:id/problem
 * @access  Private (Instructor only)
 */
exports.updateProblem = async (req, res) => {
    try {
        const { title, description, starterCode } = req.body;

        const classroom = await Classroom.findById(req.params.id);

        if (!classroom) {
            return res.status(404).json({
                success: false,
                message: 'Classroom not found'
            });
        }

        // Verify instructor
        if (classroom.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Only the instructor can update the problem'
            });
        }

        classroom.problemStatement = { title, description, starterCode };
        await classroom.save();

        res.json({
            success: true,
            problemStatement: classroom.problemStatement
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating problem',
            error: error.message
        });
    }
};
