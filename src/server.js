const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const connectDB = require('./config/db');
const swaggerSpec = require('./swagger');
const Role = require('./models/Role');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/auth', require('./routes/authRoutes'));
app.use('/users', require('./routes/userRoutes'));
app.use('/tickets', require('./routes/ticketRoutes'));
app.use('/comments', require('./routes/commentRoutes'));

app.get('/', (req, res) => {
    res.json({ message: 'API is running' });
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    const roleCount = await Role.countDocuments();
    if (roleCount === 0) {
        await Role.insertMany([
            { name: 'MANAGER' },
            { name: 'SUPPORT' },
            { name: 'USER' }
        ]);
        console.log('Roles seeded');
    }

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Swagger docs at http://localhost:${PORT}/docs`);
    });
};

startServer();
