import type { BodyArea, MindCategory, PTExercise } from '../types';

export const BODY_AREAS: BodyArea[] = ['shoulder', 'knee', 'elbow', 'back', 'hip', 'neck', 'wrist', 'ankle'];

const pt = (area: BodyArea, n: number, name: string, dose: string, notes?: string): PTExercise => ({
  id: `starter-${area}-${n}`,
  area,
  name,
  dose,
  notes,
  starter: true,
});

/** General starter moves. Labeled in the UI as "Starter (general, not from my therapist)". */
export const PT_STARTERS: PTExercise[] = [
  pt('shoulder', 1, 'Pendulum swings', '2 x 30 sec', 'Let the arm hang and swing gently.'),
  pt('shoulder', 2, 'Band external rotation', '3 x 12', 'Elbow at side, towel under arm.'),
  pt('shoulder', 3, 'Scapular wall slides', '2 x 10', 'Stay pain free; stop below overhead if needed.'),
  pt('shoulder', 4, 'Sleeper stretch', '3 x 30 sec'),
  pt('knee', 1, 'Quad sets', '3 x 10', 'Tighten thigh, hold 5 sec.'),
  pt('knee', 2, 'Straight leg raise', '3 x 10'),
  pt('knee', 3, 'Terminal knee extension (band)', '3 x 15'),
  pt('knee', 4, 'Wall sit (shallow)', '3 x 20 sec', 'Only to a pain-free depth.'),
  pt('elbow', 1, 'Eccentric wrist extension', '3 x 15', 'Light dumbbell, lower slowly.'),
  pt('elbow', 2, 'Forearm pronation / supination', '2 x 15'),
  pt('elbow', 3, 'Triceps stretch', '3 x 30 sec'),
  pt('back', 1, 'Cat-cow', '2 x 10'),
  pt('back', 2, 'Bird dog', '3 x 8 each side'),
  pt('back', 3, 'McGill curl-up', '3 x 5 (10 sec hold)'),
  pt('back', 4, 'Glute bridge (bodyweight)', '3 x 12', 'Bodyweight only.'),
  pt('hip', 1, 'Clamshells', '3 x 15'),
  pt('hip', 2, 'Side-lying leg raise', '3 x 12'),
  pt('hip', 3, '90/90 hip switches', '2 x 8'),
  pt('hip', 4, 'Hip flexor stretch', '2 x 30 sec each'),
  pt('neck', 1, 'Chin tucks', '3 x 10'),
  pt('neck', 2, 'Upper trap stretch', '2 x 30 sec each'),
  pt('neck', 3, 'Neck isometrics', '4 directions x 5 sec'),
  pt('wrist', 1, 'Wrist circles', '2 x 10 each way'),
  pt('wrist', 2, 'Prayer stretch', '3 x 20 sec'),
  pt('wrist', 3, 'Rice bucket / grip squeezes', '2 x 30 sec'),
  pt('ankle', 1, 'Ankle alphabet', '1 x each foot'),
  pt('ankle', 2, 'Single-leg balance', '3 x 30 sec'),
  pt('ankle', 3, 'Band ankle eversion', '3 x 15'),
];

export const STRETCHES: { id: string; name: string; dose: string }[] = [
  { id: 'hip-flexor', name: 'Hip flexor stretch', dose: '30 sec each side' },
  { id: 'figure-4', name: 'Figure-4 stretch', dose: '30 sec each side' },
  { id: 'hamstring', name: 'Hamstring stretch', dose: '30 sec each side' },
  { id: 'childs-pose', name: "Child's pose", dose: '45 sec' },
  { id: 'open-book', name: 'Open book', dose: '8 each side' },
  { id: 'cross-body', name: 'Cross-body shoulder', dose: '30 sec each side' },
  { id: 'doorway-chest', name: 'Doorway chest stretch', dose: '30 sec' },
  { id: 'quad', name: 'Quad stretch', dose: '30 sec each side' },
  { id: 'calf', name: 'Calf stretch', dose: '30 sec each side' },
  { id: 'neck', name: 'Neck stretch', dose: '20 sec each side' },
];

export interface Drill {
  id: string;
  name: string;
  warnings?: BodyArea[];
}

export interface Sport {
  id: string;
  name: string;
  exercises: string[]; // library exercise ids
  drills: Drill[];
  hasClassLog?: boolean;
}

export const SPORTS: Sport[] = [
  {
    id: 'jiujitsu',
    name: 'Jiu-jitsu',
    hasClassLog: true,
    exercises: ['dead-bug', 'pallof-press', 'one-arm-row', 'farmer-carry', 'band-face-pull', 'bear-crawl'],
    drills: [
      { id: 'bjj-shrimp', name: 'Shrimping (hip escapes) x 10 lengths' },
      { id: 'bjj-bridge', name: 'Bridge and roll x 20', warnings: ['neck'] },
      { id: 'bjj-sprawl', name: 'Sprawls x 15', warnings: ['knee'] },
      { id: 'bjj-technical-standup', name: 'Technical stand-ups x 10' },
      { id: 'bjj-granby', name: 'Granby rolls x 10', warnings: ['shoulder', 'neck'] },
      { id: 'bjj-guard-pass', name: 'Guard pass footwork x 3 min' },
    ],
  },
  {
    id: 'football',
    name: 'Football',
    exercises: ['broad-jump', 'jump-squat', 'farmer-carry', 'sl-rdl', 'mb-slam'],
    drills: [
      { id: 'fb-ladder', name: 'Agility ladder x 6 runs' },
      { id: 'fb-cone', name: '5-10-5 shuttle x 5', warnings: ['knee'] },
      { id: 'fb-catch', name: 'Catching reps x 30' },
      { id: 'fb-sprint', name: '40-yard sprints x 6', warnings: ['knee'] },
      { id: 'fb-backpedal', name: 'Backpedal + break x 8', warnings: ['knee'] },
    ],
  },
  {
    id: 'basketball',
    name: 'Basketball',
    exercises: ['jump-squat', 'band-lateral-walk', 'calf-raise', 'plank', 'bw-calf-raise'],
    drills: [
      { id: 'bb-form', name: 'Form shooting x 50' },
      { id: 'bb-handles', name: 'Two-ball dribbling x 3 min' },
      { id: 'bb-layup', name: 'Mikan drill x 2 min' },
      { id: 'bb-defense', name: 'Defensive slides x 6', warnings: ['knee'] },
      { id: 'bb-free', name: 'Free throws x 25' },
    ],
  },
  {
    id: 'larp',
    name: 'LARP / sword fighting',
    exercises: ['wrist-curl', 'wrist-ext', 'russian-twist', 'band-pull-apart', 'rear-delt-fly'],
    drills: [
      { id: 'larp-footwork', name: 'Footwork: advance / retreat x 3 min' },
      { id: 'larp-cuts', name: 'Cutting drill (8 angles) x 5', warnings: ['shoulder'] },
      { id: 'larp-shield', name: 'Shield block reps x 30', warnings: ['shoulder'] },
      { id: 'larp-lunge', name: 'Thrust drill x 20 (no deep lunge)', warnings: ['knee'] },
      { id: 'larp-sparring', name: 'Light sparring x 3 rounds' },
    ],
  },
];

export const MIND_CATEGORIES: { id: MindCategory; name: string; ability: 'INT' | 'WIS' | 'CHA'; activities: string[] }[] = [
  { id: 'learning', name: 'Learning', ability: 'INT', activities: ['study', 'reading', 'courses'] },
  { id: 'reflection', name: 'Reflection', ability: 'WIS', activities: ['prayer', 'meditation', 'journaling'] },
  { id: 'people', name: 'People', ability: 'CHA', activities: ['leading', 'speaking', 'family and friends', 'helping others'] },
];
