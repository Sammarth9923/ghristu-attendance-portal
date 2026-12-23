import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
});

export const metadata = {
  title: 'GHRISTU | G H Raisoni International Skill Tech University — Attendance Portal',
  description: 'Official attendance management portal for G H Raisoni International Skill Tech University, Pune (Batches FA1–FA7).',
  icons: {
    icon: '/ghristu-favicon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-dark-950 text-slate-100 antialiased selection:bg-purple-500/30 selection:text-amber-200 min-h-screen">
        {children}
      </body>
    </html>
  );
}
