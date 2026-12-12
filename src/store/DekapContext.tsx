import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useDekapAudio } from '../hooks/useDekapAudio';
import {
  ChildProfile,
  FoodJournalEntry,
  FoodReaction,
  GrowthEntry,
  JournalEntry,
  ParentHeights,
  PlaySessionLog,
  RhythmMode,
  SoundscapeId,
  TabId,
  VaccineRecord,
} from '../types/dekap';
import {
  INITIAL_CHILDREN,
  INITIAL_FOOD_JOURNAL,
  INITIAL_FOOD_STATUS,
  INITIAL_GROWTH,
  INITIAL_JOURNAL,
} from '../data/catalog';
import { AppTheme, DAY_THEME, NIGHT_THEME } from '../theme/tokens';

const STORAGE_KEY = 'dekap_offline_v1';

function getDefaultRhythmByHour(date = new Date()): RhythmMode {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'active';
  if (hour >= 12 && hour < 18) return 'focus';
  return 'sleep';
}

interface PersistedState {
  onboardingCompleted: boolean;
  bedtimeHint?: string;
  children: ChildProfile[];
  activeChildId: string;
  foodStatus: Record<string, Record<string, FoodReaction>>;
  growthLogs: GrowthEntry[];
  completedMilestones: Record<string, string[]>;
  journal: JournalEntry[];
  foodJournal: FoodJournalEntry[];
  vaccineRecords: Record<string, Record<string, VaccineRecord>>;
  playLogs: PlaySessionLog[];
  parentHeights?: ParentHeights;
}

export interface CompleteOnboardingOptions {
  children?: Omit<ChildProfile, 'id'>[];
  useSampleData?: boolean;
  initialTab?: TabId;
  startInNightMode?: boolean;
  bedtimeHint?: string;
}

interface DekapContextValue {
  loaded: boolean;
  onboardingCompleted: boolean;
  bedtimeHint?: string;
  children: ChildProfile[];
  activeChild: ChildProfile;
  activeTab: TabId;
  growSubTab: 'growth' | 'vaccines' | 'foods' | 'journal';
  rhythm: RhythmMode;
  isNight: boolean;
  theme: AppTheme;
  soundscape: SoundscapeId;
  soundPlaying: boolean;
  sleepTimerMin: number;
  foodStatus: Record<string, Record<string, FoodReaction>>;
  growthLogs: GrowthEntry[];
  completedMilestones: Record<string, string[]>;
  journal: JournalEntry[];
  foodJournal: FoodJournalEntry[];
  vaccineRecords: Record<string, Record<string, VaccineRecord>>;
  playLogs: PlaySessionLog[];
  parentHeights: ParentHeights;
  setActiveChildId: (id: string) => void;
  setActiveTab: (tab: TabId) => void;
  setGrowSubTab: (sub: 'growth' | 'vaccines' | 'foods' | 'journal') => void;
  openGrowSection: (sub: 'growth' | 'vaccines' | 'foods' | 'journal') => void;
  setRhythm: (mode: RhythmMode) => void;
  setSoundscape: (id: SoundscapeId) => void;
  toggleSoundPlaying: () => void;
  setSleepTimerMin: (min: number) => void;
  addChild: (child: Omit<ChildProfile, 'id'>) => void;
  updateChild: (childId: string, patch: Partial<Omit<ChildProfile, 'id'>>) => void;
  deleteChild: (childId: string) => void;
  incrementKick: (childId: string) => void;
  toggleHospitalBagItem: (childId: string, itemId: string) => void;
  cycleFoodReaction: (childId: string, foodId: string) => void;
  setFoodReaction: (childId: string, foodId: string, reaction: FoodReaction) => void;
  addGrowthLog: (entry: Omit<GrowthEntry, 'id'>) => void;
  deleteGrowthLog: (id: string) => void;
  toggleMilestone: (childId: string, milestoneId: string) => void;
  addJournalEntry: (entry: Omit<JournalEntry, 'id'>) => void;
  deleteJournalEntry: (id: string) => void;
  addFoodJournalEntry: (entry: Omit<FoodJournalEntry, 'id'>) => void;
  deleteFoodJournalEntry: (id: string) => void;
  updateVaccineRecord: (childId: string, vaccineId: string, patch: Partial<VaccineRecord>) => void;
  logPlaySession: (entry: Omit<PlaySessionLog, 'id'>) => void;
  setParentHeights: (heights: ParentHeights) => void;
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => { ok: boolean; error?: string };
  completeOnboarding: (options: CompleteOnboardingOptions) => void;
  resetOnboarding: () => void;
  playTap: () => void;
  playChime: () => void;
  playPop: () => void;
}

const DekapContext = createContext<DekapContextValue | null>(null);

const INITIAL_VACCINE_RECORDS: Record<string, Record<string, VaccineRecord>> = {
  'child-nara': {
    'v-hb0': { done: true, doneDateIso: '2026-04-06' },
    'v-polio0': { done: true, doneDateIso: '2026-04-06' },
    'v-bcg': { done: true, doneDateIso: '2026-04-20' },
    'v-dtp1': { done: true, doneDateIso: '2026-06-08' },
    'v-pcv1': { done: true, doneDateIso: '2026-06-08' },
    'v-rota1': { done: true, doneDateIso: '2026-06-08' },
    'v-dtp2': { done: true, doneDateIso: '2026-07-08' },
    'v-dtp3': { done: true, doneDateIso: '2026-08-08' },
    'v-pcv2': { done: true, doneDateIso: '2026-08-08' },
    'v-rota2': { done: true, doneDateIso: '2026-08-08' },
    'v-pcv3': { done: true, doneDateIso: '2026-10-08' },
    'v-flu1': { done: true, doneDateIso: '2026-10-15' },
  },
  'child-kala': {
    'v-hb0': { done: true, doneDateIso: '2024-08-06' },
    'v-polio0': { done: true, doneDateIso: '2024-08-06' },
    'v-bcg': { done: true, doneDateIso: '2024-08-22' },
    'v-dtp1': { done: true, doneDateIso: '2024-10-06' },
    'v-pcv1': { done: true, doneDateIso: '2024-10-06' },
    'v-rota1': { done: true, doneDateIso: '2024-10-06' },
    'v-dtp2': { done: true, doneDateIso: '2024-11-06' },
    'v-dtp3': { done: true, doneDateIso: '2024-12-06' },
    'v-pcv2': { done: true, doneDateIso: '2024-12-06' },
    'v-rota2': { done: true, doneDateIso: '2024-12-06' },
    'v-pcv3': { done: true, doneDateIso: '2025-02-06' },
    'v-mr1': { done: true, doneDateIso: '2025-05-08' },
    'v-pcv4': { done: true, doneDateIso: '2025-08-10' },
    'v-var1': { done: true, doneDateIso: '2025-08-10' },
    'v-hepa1': { done: true, doneDateIso: '2025-08-10' },
    'v-dtp4': { done: true, doneDateIso: '2026-02-10' },
    'v-mmr1': { done: true, doneDateIso: '2026-02-10' },
  },
};

const DEFAULT_STATE: PersistedState = {
  onboardingCompleted: false,
  bedtimeHint: '19:30',
  children: INITIAL_CHILDREN,
  activeChildId: INITIAL_CHILDREN[0].id,
  foodStatus: INITIAL_FOOD_STATUS,
  growthLogs: INITIAL_GROWTH,
  completedMilestones: {
    'child-nara': ['m-m1'],
    'child-kala': ['m-t1', 'm-t2'],
    'child-adik': ['m-p1'],
  },
  journal: INITIAL_JOURNAL,
  foodJournal: INITIAL_FOOD_JOURNAL,
  vaccineRecords: INITIAL_VACCINE_RECORDS,
  playLogs: [],
};

export function DekapProvider({ children: reactChildren }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<PersistedState>(DEFAULT_STATE);
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [growSubTab, setGrowSubTab] = useState<'growth' | 'vaccines' | 'foods' | 'journal'>('growth');
  const [rhythm, setRhythmState] = useState<RhythmMode>(() => getDefaultRhythmByHour());
  const [soundscape, setSoundscapeState] = useState<SoundscapeId>('rain');
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [sleepTimerMin, setSleepTimerMin] = useState(20);

  const handleTimerDone = useCallback(() => setSoundPlaying(false), []);
  const { playTap, playChime, playPop } = useDekapAudio(
    soundscape,
    soundPlaying,
    sleepTimerMin,
    handleTimerDone
  );

  const setSoundscape = (id: SoundscapeId) => {
    playTap();
    setSoundscapeState(id);
  };

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setData((prev) => ({ ...prev, ...parsed }));
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const persist = (updater: (prev: PersistedState) => PersistedState) => {
    setData((prev) => {
      const next = updater(prev);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const activeChild = useMemo(
    () => data.children.find((c) => c.id === data.activeChildId) ?? data.children[0],
    [data.children, data.activeChildId]
  );

  const isNight = rhythm === 'sleep';
  const theme: AppTheme = isNight ? NIGHT_THEME : DAY_THEME;

  const setRhythm = (mode: RhythmMode) => {
    Haptics.selectionAsync().catch(() => {});
    if (mode === 'sleep') playPop();
    else playTap();
    setRhythmState(mode);
  };

  const setActiveChildId = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    playTap();
    persist((prev) => ({ ...prev, activeChildId: id }));
  };

  const handleSetActiveTab = (tab: TabId) => {
    playTap();
    setActiveTab(tab);
  };

  const openGrowSection = (sub: 'growth' | 'vaccines' | 'foods' | 'journal') => {
    playTap();
    setGrowSubTab(sub);
    setActiveTab('grow');
  };

  const addChild = (child: Omit<ChildProfile, 'id'>) => {
    const id = `child-${Date.now()}`;
    const created: ChildProfile = { ...child, id };
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playChime();
    persist((prev) => ({
      ...prev,
      children: [...prev.children, created],
      activeChildId: id,
    }));
  };

  const updateChild = (childId: string, patch: Partial<Omit<ChildProfile, 'id'>>) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playChime();
    persist((prev) => ({
      ...prev,
      children: prev.children.map((c) => (c.id === childId ? { ...c, ...patch } : c)),
    }));
  };

  const deleteChild = (childId: string) => {
    Haptics.selectionAsync().catch(() => {});
    playTap();
    persist((prev) => {
      if (prev.children.length <= 1) return prev;
      const remaining = prev.children.filter((c) => c.id !== childId);
      const nextActive =
        prev.activeChildId === childId ? remaining[0].id : prev.activeChildId;
      return {
        ...prev,
        children: remaining,
        activeChildId: nextActive,
      };
    });
  };

  const incrementKick = (childId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    playChime();
    persist((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === childId ? { ...c, kickCountToday: (c.kickCountToday ?? 0) + 1 } : c
      ),
    }));
  };

  const toggleHospitalBagItem = (childId: string, itemId: string) => {
    Haptics.selectionAsync().catch(() => {});
    playTap();
    persist((prev) => ({
      ...prev,
      children: prev.children.map((c) => {
        if (c.id !== childId) return c;
        const set = new Set(c.hospitalBagChecked ?? []);
        if (set.has(itemId)) set.delete(itemId);
        else set.add(itemId);
        return { ...c, hospitalBagChecked: Array.from(set) };
      }),
    }));
  };

  const cycleFoodReaction = (childId: string, foodId: string) => {
    Haptics.selectionAsync().catch(() => {});
    playTap();
    const order: FoodReaction[] = ['untried', 'liked', 'neutral', 'allergy'];
    persist((prev) => {
      const childMap = { ...(prev.foodStatus[childId] ?? {}) };
      const cur = childMap[foodId] ?? 'untried';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      if (next === 'untried') delete childMap[foodId];
      else childMap[foodId] = next;
      return { ...prev, foodStatus: { ...prev.foodStatus, [childId]: childMap } };
    });
  };

  const setFoodReaction = (childId: string, foodId: string, reaction: FoodReaction) => {
    Haptics.selectionAsync().catch(() => {});
    playTap();
    persist((prev) => {
      const childMap = { ...(prev.foodStatus[childId] ?? {}) };
      if (reaction === 'untried') delete childMap[foodId];
      else childMap[foodId] = reaction;
      return { ...prev, foodStatus: { ...prev.foodStatus, [childId]: childMap } };
    });
  };

  const addGrowthLog = (entry: Omit<GrowthEntry, 'id'>) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playChime();
    persist((prev) => ({
      ...prev,
      growthLogs: [{ ...entry, id: `g-${Date.now()}` }, ...prev.growthLogs].sort((a, b) =>
        b.dateIso.localeCompare(a.dateIso)
      ),
    }));
  };

  const deleteGrowthLog = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    playTap();
    persist((prev) => ({
      ...prev,
      growthLogs: prev.growthLogs.filter((g) => g.id !== id),
    }));
  };

  const toggleMilestone = (childId: string, milestoneId: string) => {
    Haptics.selectionAsync().catch(() => {});
    playChime();
    persist((prev) => {
      const current = new Set(prev.completedMilestones[childId] ?? []);
      if (current.has(milestoneId)) current.delete(milestoneId);
      else current.add(milestoneId);
      return {
        ...prev,
        completedMilestones: { ...prev.completedMilestones, [childId]: Array.from(current) },
      };
    });
  };

  const addJournalEntry = (entry: Omit<JournalEntry, 'id'>) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playChime();
    persist((prev) => ({
      ...prev,
      journal: [{ ...entry, id: `j-${Date.now()}` }, ...prev.journal],
    }));
  };

  const deleteJournalEntry = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    playTap();
    persist((prev) => ({
      ...prev,
      journal: prev.journal.filter((j) => j.id !== id),
    }));
  };

  const addFoodJournalEntry = (entry: Omit<FoodJournalEntry, 'id'>) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playChime();
    persist((prev) => ({
      ...prev,
      foodJournal: [{ ...entry, id: `fj-${Date.now()}` }, ...(prev.foodJournal ?? [])].sort((a, b) =>
        b.dateIso.localeCompare(a.dateIso)
      ),
    }));
  };

  const deleteFoodJournalEntry = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    playTap();
    persist((prev) => ({
      ...prev,
      foodJournal: (prev.foodJournal ?? []).filter((f) => f.id !== id),
    }));
  };

  const updateVaccineRecord = (
    childId: string,
    vaccineId: string,
    patch: Partial<VaccineRecord>
  ) => {
    Haptics.selectionAsync().catch(() => {});
    if (patch.done) playChime();
    else playTap();
    persist((prev) => {
      const childMap = { ...(prev.vaccineRecords?.[childId] ?? {}) };
      const cur: VaccineRecord = childMap[vaccineId] ?? { done: false };
      childMap[vaccineId] = { ...cur, ...patch };
      return {
        ...prev,
        vaccineRecords: {
          ...(prev.vaccineRecords ?? INITIAL_VACCINE_RECORDS),
          [childId]: childMap,
        },
      };
    });
  };

  const logPlaySession = (entry: Omit<PlaySessionLog, 'id'>) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playChime();
    persist((prev) => ({
      ...prev,
      playLogs: [{ ...entry, id: `pl-${Date.now()}` }, ...(prev.playLogs ?? [])].slice(0, 300),
    }));
  };

  const completeOnboarding = (options: CompleteOnboardingOptions) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playChime();

    persist((prev) => {
      const hasCustomChildren = !options.useSampleData && options.children && options.children.length > 0;
      if (hasCustomChildren && options.children) {
        const now = Date.now();
        const created: ChildProfile[] = options.children.map((c, idx) => ({
          ...c,
          id: `child-${now}-${idx}`,
        }));
        return {
          onboardingCompleted: true,
          bedtimeHint: options.bedtimeHint,
          children: created,
          activeChildId: created[0].id,
          foodStatus: {},
          growthLogs: [],
          completedMilestones: {},
          journal: [],
          foodJournal: [],
          vaccineRecords: {},
          playLogs: [],
        };
      }

      return {
        ...prev,
        onboardingCompleted: true,
        bedtimeHint: options.bedtimeHint ?? prev.bedtimeHint,
      };
    });

    if (options.initialTab) {
      setActiveTab(options.initialTab);
    }
    if (options.startInNightMode) {
      setRhythmState('sleep');
    }
  };

  const resetOnboarding = () => {
    persist((prev) => ({ ...prev, onboardingCompleted: false }));
  };

  const setParentHeights = (heights: ParentHeights) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playChime();
    persist((prev) => ({
      ...prev,
      parentHeights: heights,
    }));
  };

  const exportBackupJson = () => {
    return JSON.stringify(
      {
        app: 'Dekap',
        version: 1,
        exportedAt: new Date().toISOString(),
        data,
      },
      null,
      2
    );
  };

  const importBackupJson = (raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw.trim());
      const payload = (parsed?.data ?? parsed) as Partial<PersistedState>;
      if (!payload || !Array.isArray(payload.children) || payload.children.length === 0) {
        return { ok: false, error: 'Format backup tidak valid (data profil anak tidak ditemukan).' };
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      playChime();
      persist((prev) => ({
        ...prev,
        ...payload,
        onboardingCompleted: true,
        activeChildId: payload.activeChildId ?? payload.children![0].id,
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Teks JSON tidak valid. Pastikan seluruh teks backup tersalin utuh.' };
    }
  };

  return (
    <DekapContext.Provider
      value={{
        loaded,
        onboardingCompleted: data.onboardingCompleted,
        bedtimeHint: data.bedtimeHint,
        children: data.children,
        activeChild,
        activeTab,
        growSubTab,
        rhythm,
        isNight,
        theme,
        soundscape,
        soundPlaying,
        sleepTimerMin,
        foodStatus: data.foodStatus,
        growthLogs: data.growthLogs,
        completedMilestones: data.completedMilestones,
        journal: data.journal,
        foodJournal: data.foodJournal ?? INITIAL_FOOD_JOURNAL,
        vaccineRecords: data.vaccineRecords ?? INITIAL_VACCINE_RECORDS,
        playLogs: data.playLogs ?? [],
        parentHeights: data.parentHeights ?? {},
        setActiveChildId,
        setActiveTab: handleSetActiveTab,
        setGrowSubTab,
        openGrowSection,
        setRhythm,
        setSoundscape,
        toggleSoundPlaying: () => {
          Haptics.selectionAsync().catch(() => {});
          playPop();
          setSoundPlaying((p) => !p);
        },
        setSleepTimerMin,
        addChild,
        updateChild,
        deleteChild,
        incrementKick,
        toggleHospitalBagItem,
        cycleFoodReaction,
        setFoodReaction,
        addGrowthLog,
        deleteGrowthLog,
        toggleMilestone,
        addJournalEntry,
        deleteJournalEntry,
        addFoodJournalEntry,
        deleteFoodJournalEntry,
        updateVaccineRecord,
        logPlaySession,
        setParentHeights,
        exportBackupJson,
        importBackupJson,
        completeOnboarding,
        resetOnboarding,
        playTap,
        playChime,
        playPop,
      }}
    >
      {reactChildren}
    </DekapContext.Provider>
  );
}

export function useDekap() {
  const ctx = useContext(DekapContext);
  if (!ctx) throw new Error('useDekap must be used within DekapProvider');
  return ctx;
}
