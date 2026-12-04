import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Discipline } from '../data/onboarding';
import { Attr, Attributes, computeStart, weakestAttr } from '../engine/profile';
import { levelFromXp, rankForLevel, totalXpForLevel } from '../engine/levels';
import { generateQuests, Quest } from '../engine/quests';
import { msg } from '../engine/messages';
import { dateKey, yesterdayKey } from '../lib/date';

interface Streak {
  current: number;
  best: number;
  lastDay: string | null;
}

interface PlayerState {
  onboarded: boolean;
  age: number;
  disciplines: Discipline[];
  answers: Record<string, number>;
  levels: Partial<Record<Discipline, number>>;
  attributes: Attributes;
  xp: number;
  streak: Streak;
  quests: { date: string; items: Quest[] } | null;
  message: string | null;
  setAge: (n: number) => void;
  toggleDiscipline: (d: Discipline) => void;
  setAnswer: (id: string, score: number) => void;
  finishOnboarding: () => void;
  ensureQuests: () => void;
  completeQuest: (id: string) => void;
  clearMessage: () => void;
  reset: () => void;
}

const EMPTY_ATTRS: Attributes = { strength: 12, endurance: 12, discipline: 20, recovery: 20 };

const initial = {
  onboarded: false,
  age: 22,
  disciplines: [] as Discipline[],
  answers: {} as Record<string, number>,
  levels: {} as Partial<Record<Discipline, number>>,
  attributes: EMPTY_ATTRS,
  xp: 0,
  streak: { current: 0, best: 0, lastDay: null } as Streak,
  quests: null as PlayerState['quests'],
  message: null as string | null,
};

const clamp100 = (n: number) => Math.max(0, Math.min(100, n));

export const usePlayer = create<PlayerState>()(
  persist(
    (set, get) => ({
      ...initial,
      setAge: (age) => set({ age }),
      toggleDiscipline: (d) =>
        set((s) => ({
          disciplines: s.disciplines.includes(d) ? s.disciplines.filter((x) => x !== d) : [...s.disciplines, d],
        })),
      setAnswer: (id, score) => set((s) => ({ answers: { ...s.answers, [id]: score } })),

      finishOnboarding: () => {
        const s = get();
        const start = computeStart(s.disciplines, s.answers);
        const xp = totalXpForLevel(start.overall);
        const today = dateKey();
        set({
          onboarded: true,
          levels: start.levels,
          attributes: start.attributes,
          xp,
          quests: { date: today, items: generateQuests(today, s.disciplines, start.levels, start.attributes) },
          message: msg.awakening(start.overall, weakestAttr(start.attributes)),
        });
      },

      ensureQuests: () => {
        const s = get();
        const today = dateKey();
        if (!s.onboarded || s.quests?.date === today) return;
        set({
          quests: { date: today, items: generateQuests(today, s.disciplines, s.levels, s.attributes) },
          message: msg.today,
        });
      },

      completeQuest: (id) => {
        const s = get();
        if (!s.quests) return;
        const q = s.quests.items.find((x) => x.id === id);
        if (!q || q.done) return;

        const before = levelFromXp(s.xp).level;
        const xp = s.xp + q.xp;
        const after = levelFromXp(xp).level;

        const attributes = { ...s.attributes };
        const gain: [Attr, number][] = q.kind === 'main' ? [[q.attr, 2], ['discipline', 1]] : [[q.attr, 1]];
        for (const [a, n] of gain) attributes[a] = clamp100(attributes[a] + n);

        const today = dateKey();
        let streak = s.streak;
        let streakText = '';
        if (s.streak.lastDay !== today) {
          const current = s.streak.lastDay === yesterdayKey() ? s.streak.current + 1 : 1;
          streak = { current, best: Math.max(s.streak.best, current), lastDay: today };
          streakText = ' ' + msg.streak(current);
        }

        let text = msg.questDone(q.title, q.xp);
        if (rankForLevel(after) !== rankForLevel(before)) text = msg.rankUp(rankForLevel(after));
        else if (after > before) text = msg.levelUp(after);

        set({
          xp,
          attributes,
          streak,
          quests: { ...s.quests, items: s.quests.items.map((x) => (x.id === id ? { ...x, done: true } : x)) },
          message: text + streakText,
        });
      },

      clearMessage: () => set({ message: null }),
      reset: () => set({ ...initial }),
    }),
    { name: 'aftr-player', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** Streak that has already lapsed shows as 0. */
export function activeStreak(s: Streak) {
  return s.lastDay === dateKey() || s.lastDay === yesterdayKey() ? s.current : 0;
}
export const doneToday = (s: Streak) => s.lastDay === dateKey();
