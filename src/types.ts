// Core domain types for Lift Log. Everything the game layer shows is derived
// from these logs; nothing derived is stored.

export type Equipment =
  | 'dumbbells'
  | 'ez-bar'
  | 'bodyweight'
  | 'bands'
  | 'pulley'
  | 'med ball'
  | 'pull-up bar';

export type Muscle =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'calves'
  | 'forearms'
  | 'core';

export type BodyArea = 'shoulder' | 'knee' | 'elbow' | 'back' | 'hip' | 'neck' | 'wrist' | 'ankle';

export interface Exercise {
  id: string;
  name: string;
  repMin: number;
  repMax: number;
  /** Starting weight in lb; null = bodyweight movement. */
  startWeight: number | null;
  eachHand?: boolean;
  /** Never auto-increase the weight. */
  hold?: boolean;
  warnings?: BodyArea[];
  equipment: Equipment[];
  muscles: Muscle[];
}

export type DayId = 'arms' | 'chest' | 'upper' | 'lower';

export interface SetEntry {
  id: string;
  exerciseId: string;
  /** null = bodyweight */
  weight: number | null;
  reps: number;
  ts: number;
}

export interface WorkoutSession {
  id: string;
  /** YYYY-MM-DD local date */
  date: string;
  dayId: DayId;
  sets: SetEntry[];
  notes: string;
  /** Extra exercise ids added to this date + day from the Library / Sports. */
  extras: string[];
  finished: boolean;
}

export interface PTExercise {
  id: string;
  area: BodyArea;
  name: string;
  dose: string; // e.g. "3 x 10"
  notes?: string;
  starter?: boolean;
}

export interface PainEntry {
  id: string;
  date: string;
  area: BodyArea;
  level: number; // 0-10
}

export interface FoodEntry {
  id: string;
  date: string;
  name: string;
  protein: number;
  calories: number;
}

export interface BodyweightEntry {
  id: string;
  date: string;
  lb: number;
}

export interface ClassEntry {
  id: string;
  date: string;
  sport: string; // 'jiujitsu'
  minutes: number;
  rounds: number;
  notes: string;
}

export type MindCategory = 'learning' | 'reflection' | 'people';

export interface MindEntry {
  id: string;
  date: string;
  category: MindCategory;
  activity: string;
  minutes: number;
  note: string;
}

/** date -> list of item ids marked done that day */
export type DoneMap = Record<string, string[]>;

export interface Settings {
  restSeconds: number; // 60 | 120 | 180
  ptReminder: { enabled: boolean; hour: number; minute: number };
  askClaude: { enabled: boolean; mode: 'key' | 'backend'; apiKey: string; backendUrl: string };
}

export interface Character {
  name: string;
  limits: string;
}

export interface ProfileData {
  id: string;
  character: Character;
  sessions: WorkoutSession[];
  ptCustom: PTExercise[];
  ptRemoved: string[];
  ptDone: DoneMap;
  pain: PainEntry[];
  stretchDone: DoneMap;
  drillsDone: DoneMap;
  classes: ClassEntry[];
  food: FoodEntry[];
  foodGoals: { protein: number; calories: number };
  bodyweight: BodyweightEntry[];
  mind: MindEntry[];
  settings: Settings;
}
