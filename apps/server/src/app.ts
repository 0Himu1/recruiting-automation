import express from 'express';
import cors from 'cors';
import routes from './api/routes';
import { errorHandler } from './api/middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api', routes);

// Health Check
app.get('/health', (req, res) => {
	res.status(200).json({ status: 'ok' });
});

// Global Error Handler
app.use(errorHandler);

export default app;
