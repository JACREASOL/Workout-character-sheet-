import type { DayId, Equipment, Exercise, Muscle } from '../types';

const ex = (
  id: string,
  name: string,
  reps: [number, number],
  startWeight: number | null,
  equipment: Equipment[],
  muscles: Muscle[],
  extra: Partial<Exercise> = {},
): Exercise => ({ id, name, repMin: reps[0], repMax: reps[1], startWeight, equipment, muscles, ...extra });

/** Exercises that appear on the workout days. */
export const DAY_EXERCISES: Exercise[] = [
  // Arms
  ex('ez-curl', 'EZ-bar curl', [8, 10], 70, ['ez-bar'], ['biceps']),
  ex('hammer-curl', 'Hammer curl', [10, 12], 40, ['dumbbells'], ['biceps', 'forearms']),
  ex('cg-db-press', 'Close-grip DB press', [8, 12], 45, ['dumbbells'], ['triceps', 'chest'], { eachHand: true }),
  ex('oh-db-ext', 'Overhead DB extension', [10, 12], 50, ['dumbbells'], ['triceps']),
  ex('lying-db-ext', 'Lying DB extension', [10, 12], 10, ['dumbbells'], ['triceps'], { warnings: ['elbow'] }),
  // Chest + shoulders
  ex('push-up', 'Push-ups', [12, 20], null, ['bodyweight'], ['chest', 'triceps']),
  ex('db-press', 'Dumbbell press', [8, 10], 45, ['dumbbells'], ['chest', 'shoulders'], { warnings: ['shoulder'], hold: true }),
  ex('lateral-raise', 'Lateral raises', [12, 15], 15, ['dumbbells'], ['shoulders'], { warnings: ['shoulder'], hold: true }),
  ex('rear-delt-fly', 'Rear delt flyes', [12, 15], 15, ['dumbbells'], ['shoulders', 'back']),
  // Upper
  ex('one-arm-row', 'One-arm DB row', [8, 10], 50, ['dumbbells'], ['back', 'biceps']),
  // Lower
  ex('goblet-squat', 'Goblet squat', [10, 12], 30, ['dumbbells'], ['legs'], { warnings: ['knee'], hold: true }),
  ex('rdl', 'Romanian deadlift', [8, 10], 50, ['dumbbells'], ['legs', 'back'], { eachHand: true }),
  ex('calf-raise', 'Calf raises', [12, 15], 52, ['dumbbells'], ['calves'], { eachHand: true }),
];

/** Extra moves for the Library (about 55 total with the day moves). */
export const LIBRARY_EXTRAS: Exercise[] = [
  // Biceps / forearms
  ex('alt-db-curl', 'Alternating DB curl', [10, 12], 30, ['dumbbells'], ['biceps']),
  ex('concentration-curl', 'Concentration curl', [10, 12], 25, ['dumbbells'], ['biceps']),
  ex('ez-reverse-curl', 'EZ reverse curl', [10, 12], 40, ['ez-bar'], ['biceps', 'forearms']),
  ex('band-curl', 'Band curls', [12, 15], null, ['bands'], ['biceps']),
  ex('cable-curl', 'Cable curl', [10, 12], 40, ['pulley'], ['biceps']),
  ex('wrist-curl', 'Wrist curls', [15, 20], 20, ['dumbbells'], ['forearms']),
  ex('wrist-ext', 'Wrist extensions', [15, 20], 10, ['dumbbells'], ['forearms']),
  ex('farmer-carry', 'Farmer carry (steps)', [30, 40], 50, ['dumbbells'], ['forearms', 'core'], { eachHand: true }),
  // Triceps
  ex('ez-lying-ext', 'EZ lying extension', [10, 12], 30, ['ez-bar'], ['triceps'], { warnings: ['elbow'] }),
  ex('kickback', 'Kickbacks', [12, 15], 15, ['dumbbells'], ['triceps']),
  ex('band-pushdown', 'Band pushdowns', [15, 20], null, ['bands'], ['triceps']),
  ex('rope-pushdown', 'Rope pushdown', [12, 15], 40, ['pulley'], ['triceps']),
  // Chest
  ex('diamond-push-up', 'Diamond push-ups', [8, 15], null, ['bodyweight'], ['triceps', 'chest']),
  ex('wide-push-up', 'Wide push-ups', [12, 20], null, ['bodyweight'], ['chest'], { warnings: ['shoulder'] }),
  ex('floor-fly', 'Floor fly', [12, 15], 20, ['dumbbells'], ['chest']),
  // Back
  ex('bent-row', 'Bent-over DB row', [8, 10], 40, ['dumbbells'], ['back'], { eachHand: true }),
  ex('ez-row', 'EZ row', [8, 10], 60, ['ez-bar'], ['back']),
  ex('shrug', 'Shrugs', [12, 15], 50, ['dumbbells'], ['back', 'shoulders'], { eachHand: true }),
  ex('band-row', 'Band rows', [12, 15], null, ['bands'], ['back']),
  ex('seated-row', 'Seated cable row', [10, 12], 70, ['pulley'], ['back']),
  ex('pull-up', 'Pull-ups', [5, 10], null, ['pull-up bar'], ['back', 'biceps']),
  ex('chin-up', 'Chin-ups', [5, 10], null, ['pull-up bar'], ['biceps', 'back']),
  // Shoulders
  ex('front-raise', 'Front raise', [12, 15], 15, ['dumbbells'], ['shoulders'], { warnings: ['shoulder'], hold: true }),
  ex('ez-upright-row', 'EZ upright row', [10, 12], 40, ['ez-bar'], ['shoulders'], { warnings: ['shoulder'], hold: true }),
  ex('band-pull-apart', 'Band pull-aparts', [15, 20], null, ['bands'], ['shoulders', 'back']),
  ex('band-face-pull', 'Band face pulls', [15, 20], null, ['bands'], ['shoulders', 'back']),
  ex('pulley-face-pull', 'Pulley face pull', [12, 15], 30, ['pulley'], ['shoulders', 'back']),
  // Legs / calves
  ex('bw-squat', 'Bodyweight squat', [15, 25], null, ['bodyweight'], ['legs'], { warnings: ['knee'] }),
  ex('sumo-squat', 'Sumo squat', [10, 12], 30, ['dumbbells'], ['legs'], { warnings: ['knee'], hold: true }),
  ex('sl-rdl', 'Single-leg RDL', [8, 10], 25, ['dumbbells'], ['legs']),
  ex('bw-calf-raise', 'Bodyweight calf raise', [20, 30], null, ['bodyweight'], ['calves']),
  ex('jump-squat', 'Jump squats', [8, 12], null, ['bodyweight'], ['legs'], { warnings: ['knee'] }),
  ex('broad-jump', 'Broad jumps', [5, 8], null, ['bodyweight'], ['legs'], { warnings: ['knee'] }),
  ex('band-lateral-walk', 'Band lateral walks (steps)', [12, 20], null, ['bands'], ['legs']),
  ex('mb-squat', 'Med ball squats', [12, 15], 14, ['med ball'], ['legs'], { warnings: ['knee'] }),
  // Core / conditioning
  ex('plank', 'Plank (seconds)', [30, 60], null, ['bodyweight'], ['core']),
  ex('dead-bug', 'Dead bug', [10, 12], null, ['bodyweight'], ['core']),
  ex('russian-twist', 'Russian twist', [16, 24], null, ['bodyweight'], ['core']),
  ex('crunch', 'Crunch', [15, 25], null, ['bodyweight'], ['core']),
  ex('hanging-knee-raise', 'Hanging knee raises', [8, 15], null, ['pull-up bar'], ['core'], { warnings: ['shoulder'] }),
  ex('pallof-press', 'Pallof press', [10, 12], null, ['bands'], ['core']),
  ex('mb-slam', 'Med ball slams', [10, 15], 14, ['med ball'], ['core', 'shoulders']),
  ex('mb-wall-throw', 'Med ball wall throws', [10, 15], 10, ['med ball'], ['core', 'chest']),
  ex('mb-twist', 'Med ball twists', [16, 24], 10, ['med ball'], ['core']),
  ex('burpee', 'Burpees', [8, 15], null, ['bodyweight'], ['legs', 'chest', 'core'], { warnings: ['shoulder', 'knee'] }),
  ex('bear-crawl', 'Bear crawl (steps)', [20, 30], null, ['bodyweight'], ['core', 'shoulders'], { warnings: ['shoulder'] }),
];

export const ALL_EXERCISES: Exercise[] = [...DAY_EXERCISES, ...LIBRARY_EXTRAS];

const BY_ID: Record<string, Exercise> = Object.fromEntries(ALL_EXERCISES.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise | undefined {
  return BY_ID[id];
}

export const DAYS: { id: DayId; name: string; exercises: string[] }[] = [
  { id: 'arms', name: 'Arms', exercises: ['ez-curl', 'hammer-curl', 'cg-db-press', 'oh-db-ext', 'lying-db-ext'] },
  { id: 'chest', name: 'Chest + Shoulders', exercises: ['push-up', 'db-press', 'lateral-raise', 'rear-delt-fly'] },
  {
    id: 'upper',
    name: 'Upper',
    exercises: ['one-arm-row', 'push-up', 'db-press', 'lateral-raise', 'rear-delt-fly'],
  },
  { id: 'lower', name: 'Lower', exercises: ['goblet-squat', 'rdl', 'calf-raise'] },
];

export const EQUIPMENT: Equipment[] = ['dumbbells', 'ez-bar', 'bodyweight', 'bands', 'pulley', 'med ball', 'pull-up bar'];
export const MUSCLES: Muscle[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'legs', 'calves', 'forearms', 'core'];

export function videoUrl(name: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' proper form')}`;
}
