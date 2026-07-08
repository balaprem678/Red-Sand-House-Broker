import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { errorHandler } from './middlewares/error.middleware';
import { setupSwagger } from './utils/swagger';
import authRoutes from './routes/auth.routes';
import adminRoutes from './routes/admin.routes';
import propertiesRoutes from './routes/properties.routes';
import inquiriesRoutes from './routes/inquiries.routes';

dotenv.config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger
setupSwagger(app);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/properties', propertiesRoutes);
app.use('/api/inquiries', inquiriesRoutes);

// Error Handling
app.use(errorHandler);

export default app;
