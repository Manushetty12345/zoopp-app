// Fixed text sizes. Use these instead of typing font sizes in screens,
// so every screen reads the same and nothing is too small on a phone.
export const fontSize = {
  caption: 12, // small labels, badges
  body: 14, // normal text
  bodyLarge: 16, // important text, inputs, buttons
  title: 20, // section titles
  heading: 26, // page titles
} as const;

export const fontWeight = {
  regular: '400',
  medium: '600',
  bold: '800',
} as const;
