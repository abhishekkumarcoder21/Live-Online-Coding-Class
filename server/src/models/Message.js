const mongoose = require('mongoose');

/**
 * Message Schema for Chat
 * Real-time chat messages within a classroom
 */
const messageSchema = new mongoose.Schema({
    classroom: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Classroom',
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: [true, 'Message cannot be empty'],
        maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for efficient querying by classroom
messageSchema.index({ classroom: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
