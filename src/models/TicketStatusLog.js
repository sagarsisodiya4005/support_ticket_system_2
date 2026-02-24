const mongoose = require('mongoose');

const statusLogSchema = new mongoose.Schema({
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    old_status: {
        type: String,
        enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
        required: true
    },
    new_status: {
        type: String,
        enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
        required: true
    },
    changed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    changed_at: { type: Date, default: Date.now }
});

statusLogSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret) => {
        delete ret._id;
    }
});

module.exports = mongoose.model('TicketStatusLog', statusLogSchema);
