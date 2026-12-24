import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../src/index.css';
import '../src/app-icon-registry';
import { THEME_INIT_SCRIPT } from '../src/tokens/theme';

export const metadata: Metadata = {
  title: 'Filament Demo',
  description: 'Filament UI system and official Demo recreated in React + TypeScript',
  icons: { icon: '/logo.svg', apple: '/logo.svg' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} /></head>
      <body>{children}</body>
    </html>
  );
}
