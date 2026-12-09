import express from 'express';
import refundRoutes from './routes/refund.routes.js';
import cors from 'cors';

const app = express();
app.use(express.json());
app.use(cors());
app.use('/api', refundRoutes);
app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
});

export default app;
