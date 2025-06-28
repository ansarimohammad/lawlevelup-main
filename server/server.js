import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB from './configs/mongodb.js';
import connectCloudinary from './configs/cloudinary.js';
import userRouter from './routes/userRoutes.js';
import { clerkMiddleware } from '@clerk/express';
import { clerkWebhooks, stripeWebhooks } from './controllers/webhooks.js';
import educatorRouter from './routes/educatorRoutes.js';
import courseRouter from './routes/courseRoute.js';
import adminRouter from './routes/adminRoutes.js';
import checkRouter from './routes/checkRoutes.js';

const app = express();

await connectDB();
await connectCloudinary();

// ✅ Correct CORS setup
app.use(cors({
  origin: ['https://lawlevelup4447.vercel.app'], // or replace with your frontend like 'https://lawlevelup.vercel.app' or 'http://localhost:5173'
  credentials: true,
}));

// Clerk Auth Middleware
app.use(clerkMiddleware());

// Routes
app.get('/', (req, res) => res.send("API Working"));
app.post('/clerk', express.json(), clerkWebhooks);
app.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhooks);
app.use('/api/check', express.json(), checkRouter);
app.use('/api/admin', express.json(), adminRouter);
app.use('/api/educator', express.json(), educatorRouter);
app.use('/api/course', express.json(), courseRouter);
app.use('/api/user', express.json(), userRouter);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
