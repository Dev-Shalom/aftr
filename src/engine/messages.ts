import { ATTR_NAMES, Attr } from './profile';

export const msg = {
  intro: 'Welcome. Answer a few questions and AFTR will set your starting level.',
  awakening: (level: number, weak: Attr) =>
    `Your starting level is ${level}. Your weakest stat is ${ATTR_NAMES[weak]}, so your side quests will help you build it.`,
  today: 'Your quests for today are ready. Finish the main quest to keep your streak.',
  questDone: (title: string, xp: number) => `Quest complete: ${title}. You earned ${xp} XP.`,
  levelUp: (n: number) => `Level up. You are now level ${n}.`,
  rankUp: (letter: string) => `New rank: ${letter}. Great work.`,
  streak: (n: number) => (n <= 1 ? 'Day 1 of your streak. Come back tomorrow to keep it going.' : `Day ${n} in a row. Keep it going.`),
};
