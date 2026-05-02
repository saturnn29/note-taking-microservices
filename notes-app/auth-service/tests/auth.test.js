process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../src/index');

describe('Auth Service', () => {
    it('should register a user', async () => {
        const res = await request(app)
            .post('/register')
            .send({ username: 'testuser', password: 'password123' });
        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('message', 'User registered successfully');
    });

    it('should login a user', async () => {
        const res = await request(app)
            .post('/login')
            .send({ username: 'testuser', password: 'password123' });
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('token');
    });

    it('should fail login with wrong credentials', async () => {
        const res = await request(app)
            .post('/login')
            .send({ username: 'testuser', password: 'wrong' });
        expect(res.statusCode).toEqual(401);
    });
});
