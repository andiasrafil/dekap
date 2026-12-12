export type ChildStatus = 'pregnant' | 'born';

export type ChildGender = 'boy' | 'girl';

export type ChildPhase = 'pregnancy' | 'baby' | 'mpasi' | 'toddler';

export type RhythmMode = 'active' | 'focus' | 'sleep';

export type FoodReaction = 'untried' | 'liked' | 'neutral' | 'allergy';

export type FoodCategory =
  | 'Buah'
  | 'Sayur'
  | 'Protein'
  | 'Karbo'
  | 'Dairy & Lemak'
  | 'Bumbu & Lainnya';

export type FoodJournalSubject = 'child' | 'mother';

export type MealTime = 'Pagi' | 'Siang' | 'Sore' | 'Malam' | 'Camilan';

export type AllergySeverity = 'none' | 'mild' | 'moderate' | 'severe';

export type SoundscapeId = 'rain' | 'waves' | 'lullaby' | 'womb' | 'brown' | 'night';

export type AnimalSoundId = 'cat' | 'dog' | 'cow' | 'duck' | 'chicken' | 'goat' | 'bird' | 'frog';

export interface AnimalSoundItem {
  id: AnimalSoundId;
  name: string;
  onomatopoeia: string;
  emoji: string;
  ageHint: string;
  serveReturnPrompt: string;
  movementIdea: string;
  tint: string;
}

export type TabId = 'today' | 'play' | 'grow' | 'journal';

export interface ChildProfile {
  id: string;
  name: string;
  status: ChildStatus;
  gender?: ChildGender;
  /** ISO date YYYY-MM-DD: due date if pregnant, birth date if born */
  dateIso: string;
  accentColor: string;
  kickCountToday?: number;
  hospitalBagChecked?: string[];
}

export interface GrowthEntry {
  id: string;
  childId: string;
  dateIso: string;
  weightKg: number;
  heightCm: number;
  headCm?: number;
}

export interface FoodJournalEntry {
  id: string;
  childId: string;
  subject: FoodJournalSubject;
  dateIso: string;
  mealTime: MealTime;
  foods: string[];
  symptoms: string[];
  severity: AllergySeverity;
  onsetHint?: string;
  note?: string;
}

export interface VaccineRecord {
  done: boolean;
  doneDateIso?: string;
  clinic?: string;
  note?: string;
  reminderDaysBefore?: number;
  notificationId?: string;
}

export interface ParentHeights {
  fatherCm?: number;
  motherCm?: number;
}

export interface JournalEntry {
  id: string;
  childId: string;
  title: string;
  note: string;
  dateIso: string;
  photoUri?: string;
  tint: string;
  tag: string;
}

export type KpspDomain = 'Motorik Kasar' | 'Motorik Halus' | 'Bahasa' | 'Sosial-Mandiri';

export interface PlayActivity {
  id: string;
  title: string;
  subtitle: string;
  rhythm: RhythmMode;
  category: 'Montessori' | 'Sensory' | 'Motorik' | 'Bahasa' | 'Wind-Down' | 'Kehamilan';
  domains: KpspDomain[];
  minMonths: number;
  maxMonths: number;
  isPregnancy?: boolean;
  isTummyTime?: boolean;
  durationMin: number;
  prepMin: number;
  stimLevel: 'Rendah' | 'Sedang';
  siblingFriendly: boolean;
  householdItems: string[];
  steps: string[];
  serveReturnTip: string;
  safetyNote?: string;
  chokingRisk?: boolean;
  overstimSign: string;
  tint: string;
}

export interface PlaySessionLog {
  id: string;
  childId: string;
  activityId: string;
  activityTitle: string;
  dateIso: string;
  durationMin: number;
  isTummyTime?: boolean;
  domains?: KpspDomain[];
}

export interface ContrastCardItem {
  id: string;
  title: string;
  stage: '0–3b' | '3–6b';
  tip: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  color: string;
  emoji: string;
  allergen?: boolean;
}

export interface MilestoneItem {
  id: string;
  phase: ChildPhase;
  title: string;
  ageHint: string;
}

export interface BedtimeStory {
  id: string;
  title: string;
  ageHint?: string;
  durationMin: number;
  paragraphs: string[];
  serveReturnPrompts?: string[];
}
