const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3002;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// In-memory db
const notes = [];

const authenticate = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ error: 'No token provided' });
    
    const token = authHeader.split(' ')[1];
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ error: 'Failed to authenticate token' });
        req.user = decoded;
        next();
    });
};

app.post('/notes', authenticate, (req, res) => {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'Content is required' });

    const note = { id: Date.now(), username: req.user.username, content };
    notes.push(note);
    res.status(201).json(note);
});

app.get('/notes', authenticate, (req, res) => {
    const userNotes = notes.filter(n => n.username === req.user.username);
    res.json(userNotes);
});

if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => console.log(`Note service running on port ${PORT}`));
}

module.exports = app;
