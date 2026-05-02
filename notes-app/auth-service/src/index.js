const express = require('express');
const jwt = require('jsonwebtoken');
const amqp = require('amqplib');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';

// In-memory db
const users = [];

let channel;
async function connectQueue() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        channel = await connection.createChannel();
        await channel.assertQueue('user_registered');
        console.log("Connected to RabbitMQ");
    } catch (error) {
        console.error("Failed to connect to RabbitMQ", error);
    }
}

// Don't connect if we are testing
if (process.env.NODE_ENV !== 'test') {
    connectQueue();
}

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });

    users.push({ username, password });

    if (channel) {
        channel.sendToQueue('user_registered', Buffer.from(JSON.stringify({ username })));
    }

    res.status(201).json({ message: 'User registered successfully' });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
});

if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => console.log(`Auth service running on port ${PORT}`));
}

module.exports = app;
