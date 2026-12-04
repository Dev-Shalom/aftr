export type Discipline = 'calisthenics' | 'bodyweight' | 'powerlifting' | 'cardio' | 'general';

export const DISCIPLINES: { id: Discipline; name: string; blurb: string }[] = [
  { id: 'calisthenics', name: 'Calisthenics', blurb: 'Pull-ups, dips and skills' },
  { id: 'bodyweight', name: 'Bodyweight', blurb: 'Push-ups and squats, no equipment' },
  { id: 'powerlifting', name: 'Powerlifting', blurb: 'Squat, bench press and deadlift' },
  { id: 'cardio', name: 'Cardio', blurb: 'Running, cycling and stamina' },
  { id: 'general', name: 'General fitness', blurb: 'Stay active and healthy' },
];

export interface Option { label: string; score: number }
export interface Question { id: string; text: string; options: Option[] }

// Slightly above the lowest answer so unsure players start low but not at the very bottom.
const NOT_SURE: Option = { label: "I'm not sure", score: 0.75 };
const q = (id: string, text: string, opts: [string, number][]): Question => ({
  id,
  text,
  options: [...opts.map(([label, score]) => ({ label, score })), NOT_SURE],
});

export const QUESTIONS: Record<Discipline, Question[]> = {
  calisthenics: [
    q('cal-pullups', 'How many pull-ups can you do in one go?', [['None yet', 0], ['1 to 4', 1], ['5 to 9', 2], ['10 to 14', 3], ['15 or more', 4]]),
    q('cal-skill', 'Which sounds most like you?', [['I am new to calisthenics', 0], ['I can do dips and rows', 1], ['I can do pistol squats or an L-sit', 2], ['I can do a muscle-up', 3], ['I can do handstand push-ups or a front lever', 4]]),
  ],
  bodyweight: [
    q('bw-pushups', 'How many push-ups can you do in one go?', [['None yet', 0], ['1 to 9', 1], ['10 to 19', 2], ['20 to 34', 3], ['35 or more', 4]]),
    q('bw-squats', 'How many bodyweight squats can you do in one minute?', [['Fewer than 20', 0], ['20 to 34', 1], ['35 to 49', 2], ['50 to 64', 3], ['65 or more', 4]]),
  ],
  powerlifting: [
    q('pl-exp', 'How long have you been lifting weights?', [['I have not started', 0], ['Under 6 months', 1], ['6 to 18 months', 2], ['1.5 to 4 years', 3], ['More than 4 years', 4]]),
    q('pl-squat', 'How much can you squat for 5 reps?', [['I have never squatted with weight', 0], ['Less than my bodyweight', 1], ['About my bodyweight', 2], ['1.5 times my bodyweight', 3], ['2 times my bodyweight or more', 4]]),
  ],
  cardio: [
    q('ca-dist', 'How far can you run or jog without stopping?', [['Less than 1 km', 0], ['About 1 km', 1], ['About 3 km', 2], ['About 5 km', 3], ['10 km or more', 4]]),
    q('ca-freq', 'How often do you do cardio?', [['Never', 0], ['Once a week', 1], ['2 to 3 times a week', 2], ['4 to 5 times a week', 3], ['Almost every day', 4]]),
  ],
  general: [
    q('ge-active', 'How active are you in a normal week?', [['Mostly sitting', 0], ['A little walking', 1], ['Some exercise', 2], ['Exercise most days', 3], ['Very active', 4]]),
    q('ge-stage', 'Where are you on your fitness journey?', [['Just starting', 0], ['Starting again after a break', 1], ['Training on and off', 2], ['Training regularly', 3], ['Experienced', 4]]),
  ],
};
