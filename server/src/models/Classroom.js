const mongoose = require('mongoose');

/**
 * Classroom Schema
 * Each classroom has a unique join code for students
 * Stores current problem statement and tracks participants
 */
const classroomSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a classroom name'],
        trim: true,
        maxlength: [100, 'Classroom name cannot exceed 100 characters']
    },
    joinCode: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        minlength: 6,
        maxlength: 6
    },
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Classroom must have an instructor']
    },
    students: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    // Current problem statement being worked on
    problemStatement: {
        title: { type: String, default: '' },
        description: { type: String, default: '' },
        starterCode: { type: String, default: '// Start coding here...' }
    },
    // Instructor's current code (for broadcasting)
    instructorCode: {
        type: String,
        default: '// Start coding here...'
    },
    // Track student code submissions
    studentCodes: [{
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        code: {
            type: String,
            default: ''
        },
        lastUpdated: {
            type: Date,
            default: Date.now
        }
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Generate unique 6-character join code
classroomSchema.statics.generateJoinCode = function () {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars like 0, O, 1, I
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
};

module.exports = mongoose.model('Classroom', classroomSchema);
