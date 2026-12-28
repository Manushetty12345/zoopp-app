// // Zoopp brand colors, sampled from the logo. Solid colors only.
// export const colors = {
//   // Brand
//   primary: '#6F03A6', // exact logo background
//   primaryDark: '#4A0272', // pressed states, dark surfaces
//   primaryDeep: '#2A0245', // text on yellow/orange buttons
//   primaryLight: '#F4E8FB', // soft backgrounds, selected cards
//   lavender: '#E3C6F5', // secondary text on purple
//   accent: '#FF7A00', // logo orange
//   accentYellow: '#FFD400', // logo yellow: primary buttons on purple
//   cold: '#2F6BFF', // temperature / cold-chain indicators

//   // Neutrals
//   white: '#FFFFFF',
//   background: '#F7F3FA',
//   text: '#1F0A2E',
//   textMuted: '#7A6A88',
//   border: '#E8DDF0',

//   // Status (kept standard so users read them instantly)
//   success: '#12B76A',
//   warning: '#F79009',
//   danger: '#F04438',
// } as const;

// export type ColorName = keyof typeof colors;
// Zoopp brand colors, sampled from the logo. Solid colors only.
export const colors = {
  // Brand
  primary: '#6F03A6', // exact logo background
  primaryDark: '#4A0272', // pressed states, dark surfaces
  primaryDeep: '#2A0245', // text on yellow/orange buttons
  primaryLight: '#F4E8FB', // soft backgrounds, selected cards
  lavender: '#E3C6F5', // secondary text on purple
  accent: '#FF7A00', // logo orange
  accentYellow: '#FFD400', // logo yellow: primary buttons on purple
  cold: '#2F6BFF', // temperature / cold-chain indicators
  coldSoft: '#E6EEFF', // soft background behind cold indicators

  // Neutrals
  white: '#FFFFFF',
  background: '#F7F3FA',
  text: '#1F0A2E',
  textMuted: '#7A6A88',
  border: '#E8DDF0',

  // Surfaces on purple
  surfaceOnPrimary: 'rgba(255,255,255,0.12)', // cards and tiles on purple
  surfaceOnPrimaryStrong: 'rgba(255,255,255,0.16)', // icon buttons, disabled buttons, pills
  divider: '#D7CEE3', // thin dividers inside white inputs and cards
  errorSoft: '#FFB3AD', // error text on purple

  // Status (kept standard so users read them instantly)
  success: '#12B76A',
  warning: '#F79009',
  danger: '#F04438',
} as const;

export type ColorName = keyof typeof colors;