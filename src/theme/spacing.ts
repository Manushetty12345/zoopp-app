// Spacing steps (padding, margins, gaps). Multiples of 4.
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

// Only three corner sizes, so cards and buttons look alike everywhere.
export const radius = {
  sm: 8, // chips, small buttons
  md: 12, // buttons
  lg: 16, // cards
  pill: 999, // round badges and pills
} as const;

// Soft card shadow used across the app.
export const shadow = {
  card: {
    elevation: 3,
    shadowColor: '#2A0245',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
} as const;

// Smallest comfortable tap target.
export const touchTarget = 48;
