// Indian business ID validators used by KYC screens.

const GSTIN_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_REGEX = /^[A-Z]{5}\d{4}[A-Z]$/;
const CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** GSTIN check character (15th char), computed from the first 14. */
export const gstinChecksum = (first14: string): string => {
  let factor = 2;
  let sum = 0;
  const mod = 36;
  for (let i = first14.length - 1; i >= 0; i--) {
    let digit = factor * CHARS.indexOf(first14[i]);
    factor = factor === 2 ? 1 : 2;
    digit = Math.floor(digit / mod) + (digit % mod);
    sum += digit;
  }
  return CHARS[(mod - (sum % mod)) % mod];
};

/** Right shape (15 chars). Does not check the check character. */
export const hasGstinFormat = (v: string) => GSTIN_REGEX.test(v);

/** Right shape and correct check character, so typos are caught. */
export const isValidGstin = (v: string) =>
  GSTIN_REGEX.test(v) && gstinChecksum(v.slice(0, 14)) === v[14];

export const isValidPan = (v: string) => PAN_REGEX.test(v);

export const isValidFssai = (v: string) => /^\d{14}$/.test(v);

export const isValidEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Characters 3 to 12 of a GSTIN are the holder's PAN. */
export const panFromGstin = (gstin: string) => gstin.slice(2, 12);

const GST_STATES: Record<string, string> = {
  '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
  '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi',
  '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim',
  '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur',
  '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam',
  '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha',
  '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '26': 'Dadra & Nagar Haveli and Daman & Diu', '27': 'Maharashtra',
  '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala',
  '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman & Nicobar Islands',
  '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh',
};

export const gstinState = (gstin: string): string | undefined =>
  GST_STATES[gstin.slice(0, 2)];