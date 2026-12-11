export type SceneId =
  | 'entrance'
  | 'countdown'
  | 'reveal'
  | 'wishes'
  | 'cake'
  | 'gift'
  | 'letter'
  | 'lanterns';

export type MusicTheme = 'acoustic' | 'musicbox' | 'pad' | 'custom';

export interface PhotoMemory {
  id: string;
  dataUrl: string;
  caption: string;
}

export interface BirthdayConfig {
  recipientName: string;
  senderName: string;
  birthdayDate: string; // ISO date string YYYY-MM-DD (set a future date for countdown, or today/past for immediate reveal)
  passcode: string; // 4-digit numeric string
  passcodeEnabled: boolean;
  revealSubtitle: string;
  personalMessage: string;
  giftHeadline: string;
  giftNote: string;
  romanticLetter: string;
  finaleMessage: string;
  musicTheme: MusicTheme;
  customAudioDataUrl: string;
  photos: PhotoMemory[];
}

export function getDefaultFutureDateString(daysAhead = 5): string {
  const target = new Date();
  target.setDate(target.getDate() + daysAhead);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(target.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Edit the values below directly in code to personalize your birthday surprise.
 */
export const BIRTHDAY_CONFIG: BirthdayConfig = {
  recipientName: 'My Love',
  senderName: 'Yours Forever',
  birthdayDate: getDefaultFutureDateString(5),
  passcode: '1215',
  passcodeEnabled: true,
  revealSubtitle: 'Another trip around the sun',
  personalMessage:
    'May every candle you blow out today turn into a dream come true tomorrow. You light up my whole world.',
  giftHeadline: 'YOU ARE SO SPECIAL',
  giftNote:
    'Redeemable for one unforgettable candlelit dinner, stargazing drive, and endless warm hugs — anytime you wish.',
  romanticLetter: `To my favourite person,

Every moment with you is a beautiful memory.

I hope your birthday brings endless happiness, wonderful surprises, and everything your heart wishes for.

Thank you for making life more beautiful.

Happy Birthday, my love. ❤️`,
  finaleMessage:
    'No matter how many birthdays come and go, my favorite place in the universe will always be right beside you.',
  musicTheme: 'acoustic',
  customAudioDataUrl: '',
  photos: [],
};

export function isFutureBirthdayDate(dateStr: string): boolean {
  if (!dateStr) return false;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return false;
  const [y, m, d] = parts;
  const target = new Date(y, m - 1, d, 0, 0, 0, 0);
  const now = new Date();
  return target.getTime() > now.getTime();
}
