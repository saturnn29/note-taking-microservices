process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../src/index');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

describe('Note Service', () => {
    let token;

    beforeAll(() => {
        token = jwt.sign({ username: 'testuser' }, JWT_SECRET, { expiresIn: '1h' });
    });

    it('should return 401 if no token provided', async () => {
        const res = await request(app).get('/notes');
        expect(res.statusCode).toEqual(401);
    });

    it('should create a note', async () => {
        const res = await request(app)
            .post('/notes')
            .set('Authorization', `Bearer ${token}`)
            .send({ content: 'Test note' });
        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('content', 'Test note');
    });

    it('should get notes', async () => {
        const res = await request(app)
            .get('/notes')
            .set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body[0].content).toEqual('Test note');
    });
});
