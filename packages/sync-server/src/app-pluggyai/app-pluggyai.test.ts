import express from 'express';
import request from 'supertest';

import { handlers as pluggyApp } from './app-pluggyai';

describe('app-pluggyai', () => {
  it('does not disclose the framework in response headers', async () => {
    const app = express();
    app.disable('x-powered-by');
    app.use('/pluggyai', pluggyApp);

    const res = await request(app).post('/pluggyai/status');

    expect(res.headers).not.toHaveProperty('x-powered-by');
  });
});
