const Ticket = require('../models/Ticket');
const User = require('../models/User');
const TicketStatusLog = require('../models/TicketStatusLog');

const populateFields = [
    { path: 'created_by', populate: { path: 'role' } },
    { path: 'assigned_to', populate: { path: 'role' } }
];

exports.openNewRequest = async (req, res) => {
    try {
        const { title, description, priority } = req.body;

        if (!title || title.length < 5) {
            return res.status(400).json({ message: 'Title must be at least 5 characters' });
        }
        if (!description || description.length < 10) {
            return res.status(400).json({ message: 'Description must be at least 10 characters' });
        }
        if (!priority || !['LOW', 'MEDIUM', 'HIGH'].includes(priority)) {
            return res.status(400).json({ message: 'Priority must be LOW, MEDIUM or HIGH' });
        }

        const ticket = await Ticket.create({
            title,
            description,
            priority,
            created_by: req.user._id
        });

        const populated = await Ticket.findById(ticket._id).populate(populateFields);
        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.fetchRequests = async (req, res) => {
    try {
        let filter = {};
        const roleName = req.user.role.name;

        if (roleName === 'USER') {
            filter.created_by = req.user._id;
        } else if (roleName === 'SUPPORT') {
            filter.assigned_to = req.user._id;
        }

        const tickets = await Ticket.find(filter).populate(populateFields);
        res.json(tickets);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.delegateRequest = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        const { userId } = req.body;
        if (!userId) {
            return res.status(400).json({ message: 'userId is required' });
        }

        const assignee = await User.findById(userId).populate('role');
        if (!assignee) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (assignee.role.name === 'USER') {
            return res.status(400).json({ message: 'Cannot assign ticket to a USER role' });
        }

        ticket.assigned_to = userId;
        await ticket.save();

        const updated = await Ticket.findById(ticket._id).populate(populateFields);
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.changeRequestState = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        const { status } = req.body;
        if (!status || !['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }

        const allowed = {
            'OPEN': 'IN_PROGRESS',
            'IN_PROGRESS': 'RESOLVED',
            'RESOLVED': 'CLOSED'
        };

        if (allowed[ticket.status] !== status) {
            return res.status(400).json({
                message: `Cannot transition from ${ticket.status} to ${status}`
            });
        }

        const oldStatus = ticket.status;
        ticket.status = status;
        await ticket.save();

        await TicketStatusLog.create({
            ticket: ticket._id,
            old_status: oldStatus,
            new_status: status,
            changed_by: req.user._id
        });

        const updated = await Ticket.findById(ticket._id).populate(populateFields);
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.removeRequest = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        await Ticket.findByIdAndDelete(ticket._id);
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};
