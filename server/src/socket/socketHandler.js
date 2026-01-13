const jwt = require('jsonwebtoken');
const Classroom = require('../models/Classroom');
const Message = require('../models/Message');
const User = require('../models/User');

/**
 * Socket.IO Handler
 * Manages real-time events for:
 * - Room joining/leaving
 * - Code synchronization (debounced on client)
 * - Chat messages
 * - Problem statement updates
 * - Student activity tracking
 */
module.exports = (io) => {
    // Verify JWT from socket handshake
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error('Authentication required'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);

            if (!user) {
                return next(new Error('User not found'));
            }

            // Attach user to socket
            socket.user = {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            };

            next();
        } catch (error) {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`✅ User connected: ${socket.user.name} (${socket.user.role})`);

        /**
         * Join Classroom Room
         * Creates a Socket.IO room for the classroom
         */
        socket.on('join-room', async (classroomId) => {
            try {
                const classroom = await Classroom.findById(classroomId);

                if (!classroom) {
                    socket.emit('error', { message: 'Classroom not found' });
                    return;
                }

                // Verify access
                const isInstructor = classroom.instructor.toString() === socket.user.id;
                const isStudent = classroom.students.some(s => s.toString() === socket.user.id);

                if (!isInstructor && !isStudent) {
                    socket.emit('error', { message: 'Not authorized to join this classroom' });
                    return;
                }

                // Join the room
                socket.join(classroomId);
                socket.classroomId = classroomId;
                socket.isInstructor = isInstructor;

                console.log(`👤 ${socket.user.name} joined room: ${classroomId}`);

                // Notify others
                socket.to(classroomId).emit('user-joined', {
                    userId: socket.user.id,
                    name: socket.user.name,
                    role: socket.user.role
                });

                // Send current state to joining user
                socket.emit('room-state', {
                    instructorCode: classroom.instructorCode,
                    problemStatement: classroom.problemStatement,
                    studentCodes: isInstructor ? classroom.studentCodes : []
                });

                // Load recent chat messages
                const messages = await Message.find({ classroom: classroomId })
                    .sort('-createdAt')
                    .limit(50)
                    .populate('sender', 'name role');

                socket.emit('chat-history', messages.reverse());

            } catch (error) {
                console.error('Join room error:', error);
                socket.emit('error', { message: 'Failed to join room' });
            }
        });

        /**
         * Code Update from Instructor
         * Broadcasts to all students in the room
         */
        socket.on('instructor-code-update', async ({ code }) => {
            if (!socket.classroomId || !socket.isInstructor) return;

            try {
                // Save to database
                await Classroom.findByIdAndUpdate(socket.classroomId, {
                    instructorCode: code
                });

                // Broadcast to students
                socket.to(socket.classroomId).emit('instructor-code-sync', { code });
            } catch (error) {
                console.error('Instructor code update error:', error);
            }
        });

        /**
         * Code Update from Student
         * Saves to database and notifies instructor
         */
        socket.on('student-code-update', async ({ code }) => {
            if (!socket.classroomId || socket.isInstructor) return;

            try {
                // Update student's code in database
                await Classroom.findOneAndUpdate(
                    {
                        _id: socket.classroomId,
                        'studentCodes.student': socket.user.id
                    },
                    {
                        $set: {
                            'studentCodes.$.code': code,
                            'studentCodes.$.lastUpdated': new Date()
                        }
                    }
                );

                // Notify instructor
                socket.to(socket.classroomId).emit('student-code-sync', {
                    studentId: socket.user.id,
                    studentName: socket.user.name,
                    code,
                    lastUpdated: new Date()
                });
            } catch (error) {
                console.error('Student code update error:', error);
            }
        });

        /**
         * Chat Message
         * Saves to database and broadcasts to room
         */
        socket.on('chat-message', async ({ content }) => {
            if (!socket.classroomId || !content.trim()) return;

            try {
                const message = await Message.create({
                    classroom: socket.classroomId,
                    sender: socket.user.id,
                    content: content.trim()
                });

                // Broadcast to room (including sender)
                io.to(socket.classroomId).emit('new-message', {
                    id: message._id,
                    content: message.content,
                    sender: {
                        id: socket.user.id,
                        name: socket.user.name,
                        role: socket.user.role
                    },
                    createdAt: message.createdAt
                });
            } catch (error) {
                console.error('Chat message error:', error);
            }
        });

        /**
         * Problem Statement Update (Instructor Only)
         * Updates database and broadcasts to all students
         */
        socket.on('problem-update', async ({ title, description, starterCode }) => {
            if (!socket.classroomId || !socket.isInstructor) return;

            try {
                await Classroom.findByIdAndUpdate(socket.classroomId, {
                    problemStatement: { title, description, starterCode }
                });

                // Broadcast to students
                socket.to(socket.classroomId).emit('problem-sync', {
                    title,
                    description,
                    starterCode
                });
            } catch (error) {
                console.error('Problem update error:', error);
            }
        });

        /**
         * Typing Indicator
         * Shows when a student is typing
         */
        socket.on('typing-start', () => {
            if (!socket.classroomId) return;
            socket.to(socket.classroomId).emit('user-typing', {
                userId: socket.user.id,
                name: socket.user.name
            });
        });

        socket.on('typing-stop', () => {
            if (!socket.classroomId) return;
            socket.to(socket.classroomId).emit('user-stopped-typing', {
                userId: socket.user.id
            });
        });

        /**
         * Leave Room
         */
        socket.on('leave-room', () => {
            if (socket.classroomId) {
                socket.to(socket.classroomId).emit('user-left', {
                    userId: socket.user.id,
                    name: socket.user.name
                });
                socket.leave(socket.classroomId);
                socket.classroomId = null;
            }
        });

        /**
         * Disconnect
         */
        socket.on('disconnect', () => {
            console.log(`❌ User disconnected: ${socket.user.name}`);

            if (socket.classroomId) {
                socket.to(socket.classroomId).emit('user-left', {
                    userId: socket.user.id,
                    name: socket.user.name
                });
            }
        });
    });
};
