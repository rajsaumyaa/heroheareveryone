import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import issuesRouter from './routes/issues.js';
import statsRouter from './routes/stats.js';
import usersRouter from './routes/users.js';
import { seedDatabase } from './services/dbSeeder.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Community Hero API is healthy and operational.' });
});

// Routes
app.use('/api/issues', issuesRouter);
app.use('/api/stats', statsRouter);
app.use('/api/users', usersRouter);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error', details: err.message });
});

// Seed Database and Start Server
seedDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`========================================`);
      console.log(`🚀 Community Hero Backend running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`========================================`);
    });
  })
  .catch(err => {
    console.error('CRITICAL: Database seeding failed!', err);
    // Start server anyway
    app.listen(PORT, () => {
      console.log(`🚀 Backend running on port ${PORT} (without seeding)`);
    });
  });
