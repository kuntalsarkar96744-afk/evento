'use client';

import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingChatbotWidget from '@/components/BookingChatbotWidget';

export default function SiteShell({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
          <BookingChatbotWidget />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
