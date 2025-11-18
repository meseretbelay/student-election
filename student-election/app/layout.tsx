import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Student Election',
  description: 'Student Election App with Next.js',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
