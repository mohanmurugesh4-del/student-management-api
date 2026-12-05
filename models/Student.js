const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    rollNumber: {
        type: String,
        unique: true
    },

    email: {
        type: String,
        unique: true,
        required: true
    },

    marks: [
        {
            subject: String,
            score: Number
        }
    ],

    enrolledAt: {
        type: Date,
        default: Date.now
    },

    isActive: {
        type: Boolean,
        default: true
    }

});

module.exports = mongoose.model('Student', studentSchema);