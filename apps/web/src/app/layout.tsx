import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gather - Community, in real time',
  description:
    'A place to share ideas, build community, and talk together in real time.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link className="brand" href="/">
            <span className="brand-mark">g</span>
            <span>gather</span>
          </Link>
          <nav aria-label="Main navigation">
            <Link href="/">Community</Link>
            <Link href="/chat">Live chat</Link>
            <Link href="/moderation">AI review</Link>
            <Link className="nav-cta" href="/login">Join / sign in</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="footer">
          Built for good conversations. <span>Share ideas, kindly.</span>
        </footer>
      </body>
    </html>
  );
}
