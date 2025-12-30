import dotenv from 'dotenv';
import path from 'path';

// Load .env file explicitly from backend directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import { initializeSchema } from './db/schema';
import chatRoutes from './routes/chat';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
// CORS: Allow all origins in development, or specific origins in production
const corsOptions = {
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());

// Initialize database
initializeSchema();

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes
app.use('/chat', chatRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'An unexpected error occurred.',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Database initialized`);
  
  if (!process.env.GROQ_API_KEY) {
    console.warn('⚠️  WARNING: GROQ_API_KEY not set!');
    console.warn('   Get a free API key at: https://console.groq.com/');
  } else {
    console.log('✅ GROQ_API_KEY loaded successfully');
  }
});

