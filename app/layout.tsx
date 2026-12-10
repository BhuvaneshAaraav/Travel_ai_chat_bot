import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Roamly — Your AI travel companion',
  description: 'Plan better journeys with your personal AI travel companion.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
