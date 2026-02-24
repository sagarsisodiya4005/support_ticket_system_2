const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Role = require('../models/Role');

exports.registerMember = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const validRoles = ['MANAGER', 'SUPPORT', 'USER'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        const roleDoc = await Role.findOne({ name: role });
        if (!roleDoc) {
            return res.status(400).json({ message: 'Role not found' });
        }

        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashed,
            role: roleDoc._id
        });

        const populated = await User.findById(user._id).populate('role');
        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.fetchAllMembers = async (req, res) => {
    try {
        const users = await User.find().populate('role');
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};
