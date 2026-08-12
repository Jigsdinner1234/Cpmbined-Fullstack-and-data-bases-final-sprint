const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
    {
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        username: {
            type: String,
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        timestamp: {
            type: Date,
            default: Date.now
        }
    }
);

module.exports = mongoose.model('Message', messageSchema);
