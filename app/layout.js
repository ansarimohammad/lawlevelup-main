import { Inter } from "next/font/google";
import "./globals.css";
import "./mobileApp.css"; // Import mobile app styles
import { ClerkProvider } from '@clerk/nextjs';
import { ReduxProvider } from '@/redux/provider';
import ReduxInitializer from '@/components/ReduxInitializer';
import ToastProvider from '@/components/ToastProvider';
import AppModeWrapper from '@/components/AppModeWrapper';
import AppDebugControl from '@/components/AppDebugControl';
import Script from 'next/script';

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "LawLevelUp - Legal Education Platform",
  description: "Learn law courses and advance your legal career",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
  },
  // Add viewport settings for better mobile experience
  viewport: {
    width: 'device-width',
    initialScale: 1,
    minimumScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
};

export default function RootLayout({ children }) {
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  return (
    <ClerkProvider>
      <html lang="en">
        <head>
          {/* Add the Android icon scaling fix script */}
          <Script src="/android-scale-fix.js" strategy="beforeInteractive" />
        </head>
        <body className={inter.className}>
          <ReduxProvider>
            <ReduxInitializer />
            <ToastProvider />
            <AppModeWrapper>
              {children}
            </AppModeWrapper>
            {isDevelopment && <AppDebugControl />}
          </ReduxProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
