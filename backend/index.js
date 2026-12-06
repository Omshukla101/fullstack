const express = require('express');
const cors = require('cors');

const sequelize = require('./utils/connectDB');
require('./models/userModel');
const userRoutes = require('./routers/userRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({ message: 'Booking Appointment API is running' });
});

app.use('/users', userRoutes);

const startServer = async () => {
    try {
        await sequelize.ensureDatabase();
        await sequelize.authenticate();
        console.log('Database connected successfully');

        await sequelize.sync();
        console.log('All tables synced successfully');

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (err) {
        console.error('Server error:', err.message);
        process.exit(1);
    }
};

startServer();
