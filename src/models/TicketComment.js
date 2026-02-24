const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    comment: { type: String, required: true },
    created_at: { type: Date, default: Date.now }
});

commentSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret) => {
        delete ret._id;
        delete ret.ticket;
    }
});

module.exports = mongoose.model('TicketComment', commentSchema);
