/**
 * Writes Arabic and Persian digits as 0-9, so text from any keyboard can be read as a number.
 * One character stays one character, so caret positions still match.
 */
export const normalizeDigits = (text: string): string =>
  text.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 0xf));
