import { Discipline, QUESTIONS } from '../data/onboarding';

export type Attr = 'strength' | 'endurance' | 'discipline' | 'recovery';
export type Attributes = Record<Attr, number>;
export const ATTRS: Attr[] = ['strength', 'endurance', 'discipline', 'recovery'];
export const ATTR_NAMES: Record<Attr, string> = {
  strength: 'Strength',
  endurance: 'Endurance',
  discipline: 'Discipline',
  recovery: 'Recovery',
};

const WEIGHTS: Record<Discipline, Partial<Record<Attr, number>>> = {
  calisthenics: { strength: 0.7, endurance: 0.3 },
  bodyweight: { strength: 0.5, endurance: 0.5 },
  powerlifting: { strength: 1, endurance: 0.1 },
  cardio: { strength: 0.1, endurance: 1 },
  general: { strength: 0.3, endurance: 0.4, discipline: 0.3 },
};

export function disciplineScore(d: Discipline, answers: Record<string, number>) {
  const qs = QUESTIONS[d];
  const sum = qs.reduce((a, x) => a + (answers[x.id] ?? 1), 0);
  return sum / qs.length; // 0 to 4
}

export function computeStart(disciplines: Discipline[], answers: Record<string, number>) {
  const levels: Partial<Record<Discipline, number>> = {};
  for (const d of disciplines) {
    levels[d] = 1 + Math.round((disciplineScore(d, answers) / 4) * 11);
  }
  const lv = Object.values(levels) as number[];
  const overall = lv.length ? Math.round(lv.reduce((a, b) => a + b, 0) / lv.length) : 1;

  const attributes: Attributes = { strength: 12, endurance: 12, discipline: 20, recovery: 20 };
  for (const a of ['strength', 'endurance', 'discipline'] as Attr[]) {
    let wsum = 0;
    let acc = 0;
    for (const d of disciplines) {
      const w = WEIGHTS[d][a] ?? 0;
      wsum += w;
      acc += w * (disciplineScore(d, answers) / 4);
    }
    if (wsum > 0) attributes[a] = Math.round(12 + 56 * (acc / wsum));
  }
  return { levels, overall, attributes };
}

export function weakestAttr(a: Attributes): Attr {
  return ATTRS.reduce((w, k) => (a[k] < a[w] ? k : w), 'strength' as Attr);
}
