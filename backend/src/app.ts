import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import { AppDataSource } from './data-source';

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Routes will be mounted here as they are built (Phase 2+)
// app.use('/api/auth', authRoutes);
// app.use('/api/venues', venueRoutes);
// app.use('/api/bookings', bookingRoutes);
// app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 4000;

AppDataSource.initialize()
  .then(() => {
    console.log('Database connected successfully');
    app.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`);
    });
  })
  .catch((err: Error) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });

export default app;
