import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs';
import { ReduxProvider } from '@/redux/provider';
import ReduxInitializer from '@/components/ReduxInitializer';

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "LawLevelUp - Legal Education Platform",
  description: "Learn law courses and advance your legal career",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <head>
          <link rel="icon" href="/favicon.ico" />
        </head>
        <body className={inter.className}>
          <ReduxProvider>
            <ReduxInitializer />
            {children}
          </ReduxProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
