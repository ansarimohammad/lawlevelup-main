# LawLevelUp - Legal Education Platform

This is a Next.js project for the LawLevelUp legal education platform.

## Getting Started

### Environment Setup

Before running the application, you need to set up your environment variables:

```bash
# Run the setup script to create a .env.local file template
npm run setup

# Then edit the .env.local file with your actual values
```

Alternatively, you can manually create a `.env.local` file following the instructions in `ENV_SETUP.md`.

### Database Configuration

The application is configured to use MongoDB. If you don't have a MongoDB connection set up:

1. The application will automatically fall back to using mock data for courses
2. You'll still be able to see and interact with the UI
3. When you're ready to use a real database, update the `MONGODB_URI` in your `.env.local` file

### Running the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features

- **Modern UI Design**: Professional and responsive interface
- **Course Management**: Browse, view, and enroll in legal courses
- **Authentication**: User authentication via Clerk
- **Responsive Layout**: Works on desktop, tablet, and mobile devices
- **Mock Data Support**: Application works even without a database connection

## Project Structure

- `/app`: Main application pages and routes
- `/components`: Reusable UI components
- `/lib`: Utility functions and database connections
- `/models`: MongoDB schema models
- `/public`: Static assets and images
- `/redux`: State management with Redux

## Learn More

To learn more about the technologies used in this project:

- [Next.js Documentation](https://nextjs.org/docs)
- [Clerk Authentication](https://clerk.dev/docs)
- [MongoDB with Mongoose](https://mongoosejs.com/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Redux Toolkit](https://redux-toolkit.js.org/introduction/getting-started)

## Deployment

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Contact Form Integration

The contact form in the main site is now integrated with the admin panel's CRM system. For this integration to work properly, you need to set the following environment variable in your `.env.local` file:

```
ADMIN_API_URL=http://localhost:3001
```

Replace `http://localhost:3001` with the actual URL of your admin panel API in production.

This allows the contact form submissions from the main site to be forwarded to the admin panel for management in the CRM system.
