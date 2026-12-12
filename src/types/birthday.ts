export type SceneId =
  | 'entrance'
  | 'countdown'
  | 'reveal'
  | 'greetingCard'
  | 'balloons'
  | 'wishes'
  | 'cake'
  | 'gift'
  | 'letter'
  | 'lanterns'
  | 'oneLastThing'
  | 'finalBirthday';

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
  greetingSubtitle: string;
  greetingQuestion: string;
  greetingYesMessage: string;
  balloonMiniMessages: [string, string, string, string];
  balloonFinalMessage: string;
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
  recipientName: 'Madhu',
  senderName: 'Your Special Someone',
  birthdayDate: getDefaultFutureDateString(5),
  passcode: '1215',
  passcodeEnabled: true,
  revealSubtitle: 'Another trip around the sun',
  greetingSubtitle: 'Wishing the sweetest soul a day wrapped in warmth, laughter, and love.',
  greetingQuestion: "Are you excited for what's next?",
  greetingYesMessage:
    'Yay! Keep smiling just like that — your next little surprise is waiting right ahead.',
  balloonMiniMessages: [
    'You bring sunshine into every ordinary day.',
    'are the reason my heart feels so at home.',
    'so deeply loved, today and always.',
    'special in every little way you do not even notice.',
  ],
  balloonFinalMessage:
    'Every single moment with you feels like magic. Ready for your next birthday surprise?',
  personalMessage:
    'May every candle you blow out today turn into a dream come true tomorrow. You light up my whole world.',
  giftHeadline: 'YOU ARE SO SPECIAL',
  giftNote:
    'Redeemable for one unforgettable candlelit dinner, stargazing drive, and endless warm hugs — anytime you wish.',
  romanticLetter: `Dear {{NAME}},

Happy Birthday to someone truly special! 🥰

You are Always There, Kind Heart, Super Loyal, and I'm so grateful to have you in my life.

You bring so much warmth and sweetness into my life. Every moment with you is precious.

On your special day, I wish you all the happiness, love, and joy that you deserve. May this year bring you even more beautiful moments and wonderful memories.

Here's to celebrating you today and always! 🎉

With love and best wishes,

Your Special Someone 💝`,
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
