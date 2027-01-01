import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/layout/sidebar';
import { MobileNav } from '@/components/layout/mobile-nav';
import { CloudWiseProvider } from '@/lib/store';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CloudWise — AI Cloud Cost Advisor',
  description:
    'AI-powered cloud service model and cost advisor for startups. ABES Engineering College Cloud Hackathon 2026, Problem 2.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <CloudWiseProvider>
          <div className="flex min-h-screen">
            <Sidebar />
            <MobileNav />
            <main className="flex-1 lg:pl-64">
              <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">{children}</div>
            </main>
          </div>
        </CloudWiseProvider>
      </body>
    </html>
  );
}
