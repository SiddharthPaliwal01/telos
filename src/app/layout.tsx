import type { Metadata, Viewport } from 'next';
import { DM_Sans, Fraunces, Space_Mono } from 'next/font/google';
import { Backdrop } from '@/components/layout/Backdrop';
import { themeScript } from '@/components/layout/theme-script';
import '@/styles/tokens.css';
import '@/styles/base.css';
import '@/styles/layout.css';
import '@/styles/components.css';
import '@/styles/features.css';
import '@/styles/motion.css';

// Fonts are downloaded at build time and served from this site (no Google request at runtime).
const bodyFont = DM_Sans({
  subsets: ['latin'],
  variable: '--nf-body',
  axes: ['opsz'],
  display: 'swap',
});
const displayFont = Fraunces({
  subsets: ['latin'],
  variable: '--nf-display',
  axes: ['SOFT', 'opsz'],
  display: 'swap',
});
const monoFont = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--nf-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Career Hub', template: '%s · Career Hub' },
  description: 'Find government exams and private-sector jobs that fit you, and prepare for them.',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5ede1' },
    { media: '(prefers-color-scheme: dark)', color: '#1b1928' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${displayFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning // the theme script sets data-theme before React loads
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Backdrop />
        {children}
      </body>
    </html>
  );
}
