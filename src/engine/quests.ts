import { Discipline } from '../data/onboarding';
import { Attr, Attributes, weakestAttr } from './profile';

export interface Quest {
  id: string;
  kind: 'main' | 'side';
  title: string;
  detail: string;
  xp: number;
  attr: Attr;
  done: boolean;
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

function mainFor(d: Discipline, level: number): { title: string; detail: string; attr: Attr } {
  switch (d) {
    case 'calisthenics': {
      const reps = clamp(2 + Math.round(level * 0.8), 3, 15);
      return { title: `Pull-ups: 4 sets of ${reps}`, detail: 'Rest 90 seconds between sets. If you cannot do pull-ups yet, do assisted or negative pull-ups.', attr: 'strength' };
    }
    case 'bodyweight': {
      const reps = clamp(6 + level * 2, 8, 40);
      return { title: `Push-ups: 3 sets of ${reps}`, detail: 'Rest 60 seconds between sets. Drop to your knees if your form breaks.', attr: 'strength' };
    }
    case 'powerlifting':
      return { title: 'Barbell squat: 5 sets of 5', detail: 'Pick a weight you could lift about 8 times. Rest 2 minutes between sets.', attr: 'strength' };
    case 'cardio': {
      const min = clamp(12 + level * 3, 15, 60);
      return { title: `Run or brisk walk: ${min} minutes`, detail: 'Keep an easy pace where you can still talk.', attr: 'endurance' };
    }
    default:
      return { title: 'Full-body circuit: 3 rounds', detail: 'Each round: 10 squats, 10 push-ups, 20 second plank. Rest 1 minute between rounds.', attr: 'discipline' };
  }
}

function sideFor(a: Attr): { title: string; detail: string } {
  switch (a) {
    case 'strength': return { title: 'Slow squats: 2 sets of 12', detail: 'Take 3 seconds going down.' };
    case 'endurance': return { title: 'Walk or jog for 10 minutes', detail: 'Any easy pace works.' };
    case 'discipline': return { title: 'Set out your training clothes', detail: 'Do it tonight so tomorrow is easier.' };
    default: return { title: 'Sleep at least 7 hours tonight', detail: 'Rest is when your body gets stronger.' };
  }
}

export function generateQuests(
  date: string,
  disciplines: Discipline[],
  levels: Partial<Record<Discipline, number>>,
  attrs: Attributes,
): Quest[] {
  const list = disciplines.length ? disciplines : (['general'] as Discipline[]);
  const dayIndex = Math.floor(new Date(date + 'T12:00:00').getTime() / 86400000);
  const d = list[dayIndex % list.length];
  const m = mainFor(d, levels[d] ?? 1);
  const weak = weakestAttr(attrs);
  const s1 = sideFor(weak);
  const s2 = weak === 'recovery'
    ? { title: 'Walk for 10 minutes', detail: 'Any easy pace works.' }
    : { title: 'Stretch for 5 minutes', detail: 'Focus on the muscles you trained.' };

  return [
    { id: `${date}-main`, kind: 'main', xp: 100, done: false, ...m },
    { id: `${date}-side1`, kind: 'side', xp: 30, done: false, attr: weak, ...s1 },
    { id: `${date}-side2`, kind: 'side', xp: 30, done: false, attr: 'recovery', ...s2 },
  ];
}
