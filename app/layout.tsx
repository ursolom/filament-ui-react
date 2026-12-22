import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../src/index.css';
import '../src/app-icon-registry';

export const metadata: Metadata = {
  title: 'Filament Demo',
  description: 'Filament UI system and official Demo recreated in React + TypeScript',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
