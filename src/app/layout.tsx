import type { Metadata } from 'next';
import './globals.css';

const TITLE = 'Gesture Tune (Chordture) — Play Music with Your Hands';
const DESCRIPTION =
  'Real-time, browser-based musical instrument and chord recognizer powered by MediaPipe hand tracking, Web Audio API synthesis, and Three.js.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'Gesture Tune',
    'Chordture',
    'hand tracking',
    'MediaPipe',
    'Web Audio API',
    'chord recognition',
    'computer vision',
    'Next.js',
  ],
  authors: [{ name: 'Aniket Atole', url: 'https://github.com/Aniket-git10' }],
  icons: {
    icon: '/favicon.ico',
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    siteName: 'Gesture Tune (Chordture)',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* SF Pro is available via system fonts on Apple devices.
            Inter is the closest match for non-Apple browsers. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,300;0,14..32,400;0,14..32,500;0,14..32,600;0,14..32,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
