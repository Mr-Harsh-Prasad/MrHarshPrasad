import type { Metadata } from 'next';
import { Inter, Space_Mono } from 'next/font/google';
import './globals.css';
import CustomCursor from '@/components/ui/CustomCursor';
import SmoothScroll from '@/components/ui/SmoothScroll';
import EditorialNavbar from '@/components/ui/EditorialNavbar';
import SakuraPetals from '@/components/ui/SakuraPetals';
import { ThemeProvider } from '@/components/ThemeProvider';

// Body font
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

// Monospace font
const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-space-mono',
});

export const metadata: Metadata = {
  title: {
    default: 'Portfolio',
    template: '%s | Portfolio',
  },
  description: 'Personal portfolio',
  keywords: [
    'portfolio',
    'developer',
    'software engineer',
    'web development',
    'frontend',
    'backend',
    'full stack',
  ],
  authors: [{ name: 'Portfolio Owner' }],
  creator: 'Portfolio Owner',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    title: 'Portfolio',
    description: 'Personal portfolio',
    siteName: 'Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Portfolio',
    description: 'Personal portfolio',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceMono.variable}`}>
      <body className="antialiased">
        {/* Custom cursor (hidden on touch devices) */}
        <CustomCursor />

        {/* Smooth scroll wrapper with ThemeProvider */}
        <SmoothScroll>
          <ThemeProvider>
            {/* Navigation */}
            <EditorialNavbar />

            {/* Noise texture overlay for premium feel */}
            <div className="noise-overlay" />

            {/* Subtle full-page cherry blossom petals */}
            <SakuraPetals />

            {/* Main content */}
            {children}
          </ThemeProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
