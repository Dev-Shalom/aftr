export const xpToNext = (level: number) => Math.round(100 * Math.pow(level, 1.4));

export function totalXpForLevel(level: number) {
  let t = 0;
  for (let n = 1; n < level; n++) t += xpToNext(n);
  return t;
}

export function levelFromXp(xp: number) {
  let level = 1;
  let rem = Math.max(0, xp);
  while (rem >= xpToNext(level)) {
    rem -= xpToNext(level);
    level++;
  }
  return { level, into: rem, need: xpToNext(level) };
}

const RANKS = [
  { letter: 'E', min: 1 },
  { letter: 'D', min: 10 },
  { letter: 'C', min: 20 },
  { letter: 'B', min: 35 },
  { letter: 'A', min: 50 },
  { letter: 'S', min: 75 },
];

export function rankForLevel(level: number) {
  let r = RANKS[0].letter;
  for (const x of RANKS) if (level >= x.min) r = x.letter;
  return r;
}
