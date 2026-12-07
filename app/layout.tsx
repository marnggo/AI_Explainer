import type { Metadata } from 'next';
import { Geist, Geist_Mono, Newsreader } from 'next/font/google';
import './globals.css';

const sans = Geist({ variable: '--font-geist', subsets: ['latin'] });
const mono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const display = Newsreader({ variable: '--font-newsreader', subsets: ['latin'], axes: ['opsz'] });

export const metadata: Metadata = {
  title: 'How AI Search Finds Your Answer',
  description: 'An interactive explainer of how AI search finds answers: chunking, embedding, clustering and retrieval. Designed and built by Marn.',
  authors: [{ name: 'Marn', url: 'https://github.com/marnggo' }],
};

// Runs before first paint: saved choice wins, otherwise follow the OS. Prevents a light flash in dark mode.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${display.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preload" href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/corpus.json`} as="fetch" crossOrigin="anonymous" />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
