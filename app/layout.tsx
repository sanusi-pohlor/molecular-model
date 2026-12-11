import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Molecular Studio — Interactive 3D Molecular Model Builder',
  description:
    'Design, explore, and visualize 3D molecular structures with Ball-and-Stick, Space-Filling, and Stick views, complete periodic table, and real-time chemical properties.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-slate-950 text-white selection:bg-emerald-500/30">
        {children}
      </body>
    </html>
  );
}
