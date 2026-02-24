const dotenv = require('dotenv');
dotenv.config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Role = require('./models/Role');
const User = require('./models/User');

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const roles = ['MANAGER', 'SUPPORT', 'USER'];
        for (const name of roles) {
            const exists = await Role.findOne({ name });
            if (!exists) {
                await Role.create({ name });
                console.log(`Created role: ${name}`);
            }
        }

        const managerRole = await Role.findOne({ name: 'MANAGER' });
        const adminExists = await User.findOne({ email: 'admin@example.com' });

        if (!adminExists) {
            const hashed = await bcrypt.hash('admin123', 10);
            await User.create({
                name: 'Admin',
                email: 'admin@example.com',
                password: hashed,
                role: managerRole._id
            });
            console.log('Created manager user: admin@example.com / admin123');
        }

        console.log('Seed done');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

seed();
