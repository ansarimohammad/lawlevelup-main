import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs';
import { ReduxProvider } from '@/redux/provider';
import ReduxInitializer from '@/components/ReduxInitializer';
import ToastProvider from '@/components/ToastProvider';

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
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          <ReduxProvider>
            <ReduxInitializer />
            <ToastProvider />
            {children}
          </ReduxProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
