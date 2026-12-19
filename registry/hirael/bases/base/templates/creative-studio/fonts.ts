import { Almarai, Instrument_Serif } from 'next/font/google';

export const almarai = Almarai({
  variable: '--font-almarai',
  subsets: ['latin'],
  preload: false,
  weight: ['300', '400', '700', '800'],
  display: 'swap',
});

export const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin', 'latin-ext'],
  preload: false,
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
});
