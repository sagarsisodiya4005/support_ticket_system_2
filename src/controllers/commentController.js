const TicketComment = require('../models/TicketComment');
const Ticket = require('../models/Ticket');

const populateUser = { path: 'user', populate: { path: 'role' } };

exports.postReply = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        const roleName = req.user.role.name;
        if (roleName === 'SUPPORT' && String(ticket.assigned_to) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Access denied' });
        }
        if (roleName === 'USER' && String(ticket.created_by) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const { comment } = req.body;
        if (!comment || comment.trim() === '') {
            return res.status(400).json({ message: 'Comment is required' });
        }

        const newComment = await TicketComment.create({
            ticket: ticket._id,
            user: req.user._id,
            comment
        });

        const populated = await TicketComment.findById(newComment._id).populate(populateUser);
        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.fetchReplies = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        const roleName = req.user.role.name;
        if (roleName === 'SUPPORT' && String(ticket.assigned_to) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Access denied' });
        }
        if (roleName === 'USER' && String(ticket.created_by) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const comments = await TicketComment.find({ ticket: ticket._id }).populate(populateUser);
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.modifyReply = async (req, res) => {
    try {
        const commentDoc = await TicketComment.findById(req.params.id);
        if (!commentDoc) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        const roleName = req.user.role.name;
        if (roleName !== 'MANAGER' && String(commentDoc.user) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const { comment } = req.body;
        if (!comment || comment.trim() === '') {
            return res.status(400).json({ message: 'Comment is required' });
        }

        commentDoc.comment = comment;
        await commentDoc.save();

        const populated = await TicketComment.findById(commentDoc._id).populate(populateUser);
        res.json(populated);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.removeReply = async (req, res) => {
    try {
        const commentDoc = await TicketComment.findById(req.params.id);
        if (!commentDoc) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        const roleName = req.user.role.name;
        if (roleName !== 'MANAGER' && String(commentDoc.user) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await TicketComment.findByIdAndDelete(commentDoc._id);
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};
