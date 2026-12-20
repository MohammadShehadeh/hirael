import { Sora } from 'next/font/google';

export const sora = Sora({
  variable: '--font-akor-sans',
  subsets: ['latin'],
  preload: false,
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});
