import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import {
  BookHeart,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Heart,
  MessageCircleHeart,
  Moon,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { useDekap } from '../store/DekapContext';
import { ANIMAL_SOUNDS, BEDTIME_STORIES, CONTRAST_CARDS, PLAY_ACTIVITIES } from '../data/catalog';
import { getWhoPlayGuidelineForAge } from '../data/playGuidance';
import { getKpspBracketForAge } from '../data/idaiGuidance';
import { FONTS } from '../theme/tokens';
import { KpspDomain, PlayActivity, SoundscapeId } from '../types/dekap';
import { getChildAgeInfo } from '../utils/age';
import { BottomSheet } from '../components/BottomSheet';
import { AnimalSoundModal } from '../components/AnimalSoundModal';

type FilterId = 'all' | 'active' | 'focus' | 'sleep' | 'sibling';
type DomainFilter = 'all' | KpspDomain;

const DOMAIN_OPTIONS: { id: DomainFilter; label: string }[] = [
  { id: 'all', label: 'Semua Domain' },
  { id: 'Motorik Kasar', label: 'Motorik Kasar' },
  { id: 'Motorik Halus', label: 'Motorik Halus' },
  { id: 'Bahasa', label: 'Bahasa' },
  { id: 'Sosial-Mandiri', label: 'Sosial-Mandiri' },
];

const SOUNDSCAPE_LABELS: { id: SoundscapeId; label: string }[] = [
  { id: 'rain', label: 'Hujan' },
  { id: 'waves', label: 'Ombak' },
  { id: 'lullaby', label: 'Lullaby' },
  { id: 'womb', label: 'Rahim' },
  { id: 'brown', label: 'Dengung' },
  { id: 'night', label: 'Malam' },
];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatAgeRange(act: PlayActivity): string {
  if (act.isPregnancy) return 'Kehamilan';
  const fmt = (m: number) => (m >= 24 && m % 12 === 0 ? `${m / 12}t` : `${m}b`);
  return `${fmt(act.minMonths)}–${fmt(act.maxMonths)}`;
}

function ContrastCardSvg({ index }: { index: number }) {
  switch (index) {
    case 0: // Lingkaran Konsentris (0-3b B&W)
      return (
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Circle cx="120" cy="120" r="108" fill="#FFFDF8" />
          <Circle cx="120" cy="120" r="76" fill="#111111" />
          <Circle cx="120" cy="120" r="46" fill="#FFFDF8" />
          <Circle cx="120" cy="120" r="18" fill="#111111" />
        </Svg>
      );
    case 1: // Papan Catur Lembut (0-3b B&W)
      return (
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Rect x="18" y="18" width="96" height="96" rx="14" fill="#FFFDF8" />
          <Rect x="126" y="126" width="96" height="96" rx="14" fill="#FFFDF8" />
          <Rect x="126" y="18" width="96" height="96" rx="14" fill="#111111" stroke="#FFFDF8" strokeWidth="4" />
          <Rect x="18" y="126" width="96" height="96" rx="14" fill="#111111" stroke="#FFFDF8" strokeWidth="4" />
        </Svg>
      );
    case 2: // Garis Gelombang (0-3b B&W)
      return (
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Path d="M16 60 Q68 20 120 60 T224 60" stroke="#FFFDF8" strokeWidth="18" fill="none" strokeLinecap="round" />
          <Path d="M16 120 Q68 80 120 120 T224 120" stroke="#FFFDF8" strokeWidth="18" fill="none" strokeLinecap="round" />
          <Path d="M16 180 Q68 140 120 180 T224 180" stroke="#FFFDF8" strokeWidth="18" fill="none" strokeLinecap="round" />
        </Svg>
      );
    case 3: // Wajah Tersenyum (0-3b B&W)
      return (
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Circle cx="120" cy="120" r="102" fill="#FFFDF8" />
          <Circle cx="84" cy="96" r="15" fill="#111111" />
          <Circle cx="156" cy="96" r="15" fill="#111111" />
          <Path d="M74 146 Q120 188 166 146" stroke="#111111" strokeWidth="14" fill="none" strokeLinecap="round" />
        </Svg>
      );
    case 4: // Bulan & Bintang Emas (3-6b)
      return (
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Path d="M155 42 A78 78 0 1 0 198 166 A62 62 0 1 1 155 42 Z" fill="#FFFDF8" />
          <Circle cx="182" cy="74" r="16" fill="#E8B87D" />
          <Circle cx="156" cy="112" r="8" fill="#D97757" />
        </Svg>
      );
    case 5: // Matahari Pelan (3-6b)
      return (
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Circle cx="120" cy="120" r="54" fill="#E8B87D" />
          <Circle cx="120" cy="120" r="24" fill="#111111" />
          <Line x1="120" y1="20" x2="120" y2="50" stroke="#FFFDF8" strokeWidth="12" strokeLinecap="round" />
          <Line x1="120" y1="190" x2="120" y2="220" stroke="#FFFDF8" strokeWidth="12" strokeLinecap="round" />
          <Line x1="20" y1="120" x2="50" y2="120" stroke="#FFFDF8" strokeWidth="12" strokeLinecap="round" />
          <Line x1="190" y1="120" x2="220" y2="120" stroke="#FFFDF8" strokeWidth="12" strokeLinecap="round" />
          <Line x1="48" y1="48" x2="70" y2="70" stroke="#D97757" strokeWidth="12" strokeLinecap="round" />
          <Line x1="170" y1="170" x2="192" y2="192" stroke="#D97757" strokeWidth="12" strokeLinecap="round" />
          <Line x1="192" y1="48" x2="170" y2="70" stroke="#D97757" strokeWidth="12" strokeLinecap="round" />
          <Line x1="70" y1="170" x2="48" y2="192" stroke="#D97757" strokeWidth="12" strokeLinecap="round" />
        </Svg>
      );
    case 6: // Kupu-Kupu Geometris (3-6b)
      return (
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Circle cx="76" cy="88" r="46" fill="#FFFDF8" />
          <Circle cx="164" cy="88" r="46" fill="#FFFDF8" />
          <Circle cx="82" cy="156" r="34" fill="#E8B87D" />
          <Circle cx="158" cy="156" r="34" fill="#E8B87D" />
          <Rect x="110" y="54" width="20" height="132" rx="10" fill="#D97757" />
        </Svg>
      );
    default: // Lingkaran & Kotak Kontras (3-6b)
      return (
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Rect x="20" y="20" width="90" height="90" rx="18" fill="#FFFDF8" />
          <Rect x="130" y="130" width="90" height="90" rx="18" fill="#FFFDF8" />
          <Circle cx="175" cy="65" r="45" fill="#D97757" />
          <Circle cx="65" cy="175" r="45" fill="#E8B87D" />
        </Svg>
      );
  }
}

export function PlayScreen() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const {
    activeChild,
    theme,
    setRhythm,
    isNight,
    soundscape,
    soundPlaying,
    setSoundscape,
    toggleSoundPlaying,
    completedMilestones,
    playLogs,
    logPlaySession,
    addJournalEntry,
    playPop,
    playChime,
    playTap,
  } = useDekap();

  const age = getChildAgeInfo(activeChild);
  const isPregnant = activeChild.status === 'pregnant';
  const todayIso = getTodayIso();
  const guideline = useMemo(
    () => getWhoPlayGuidelineForAge(age.months, isPregnant),
    [age.months, isPregnant]
  );

  const [ageMatchedOnly, setAgeMatchedOnly] = useState(true);
  const [filter, setFilter] = useState<FilterId>('all');
  const [domainFilter, setDomainFilter] = useState<DomainFilter>('all');
  const [guideExpanded, setGuideExpanded] = useState(false);

  const [selected, setSelected] = useState<PlayActivity | null>(null);
  const [modalActivity, setModalActivity] = useState<PlayActivity | null>(null);
  const [contrastOpen, setContrastOpen] = useState(false);
  const [contrastIdx, setContrastIdx] = useState(0);
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyIdx, setStoryIdx] = useState(0);
  const [animalOpen, setAnimalOpen] = useState(false);
  const [savedJournalId, setSavedJournalId] = useState<string | null>(null);

  // Gentle Timer state
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerActivity, setTimerActivity] = useState<PlayActivity | null>(null);
  const timerActRef = useRef<PlayActivity | null>(null);
  timerActRef.current = timerActivity;

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSec((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          const finished = timerActRef.current;
          if (finished) {
            logPlaySession({
              childId: activeChild.id,
              activityId: finished.id,
              activityTitle: finished.title,
              dateIso: getTodayIso(),
              durationMin: finished.durationMin,
              isTummyTime: finished.isTummyTime,
              domains: finished.domains,
            });
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, activeChild.id, logPlaySession]);

  // Reset filters gracefully when switching child
  useEffect(() => {
    setFilter('all');
    setDomainFilter('all');
    setAgeMatchedOnly(true);
    setStoryIdx(isPregnant ? BEDTIME_STORIES.length - 1 : 0);
  }, [activeChild.id, isPregnant]);

  // Today's play & tummy time totals for active child
  const todayLogs = useMemo(
    () => playLogs.filter((l) => l.childId === activeChild.id && l.dateIso === todayIso),
    [playLogs, activeChild.id, todayIso]
  );

  const todayTummyMin = useMemo(
    () => todayLogs.filter((l) => l.isTummyTime).reduce((sum, l) => sum + l.durationMin, 0),
    [todayLogs]
  );

  const todayTotalPlayMin = useMemo(
    () => todayLogs.reduce((sum, l) => sum + l.durationMin, 0),
    [todayLogs]
  );

  const triedTodayIds = useMemo(() => new Set(todayLogs.map((l) => l.activityId)), [todayLogs]);

  // KPSP unchecked milestone nudge (for born children)
  const kpspNudge = useMemo(() => {
    if (isPregnant) return null;
    const bracket = getKpspBracketForAge(age.months);
    const doneSet = new Set(completedMilestones[activeChild.id] ?? []);
    const nextUnchecked = bracket.milestones.find((m) => !doneSet.has(m.id));
    if (!nextUnchecked) return null;
    return { bracketLabel: bracket.label, milestone: nextUnchecked };
  }, [isPregnant, age.months, completedMilestones, activeChild.id]);

  // Filtered activity list
  const filtered = useMemo(() => {
    return PLAY_ACTIVITIES.filter((a) => {
      if (isPregnant) {
        if (ageMatchedOnly && !a.isPregnancy) return false;
      } else {
        if (a.isPregnancy) return false;
        if (ageMatchedOnly && (age.months < a.minMonths || age.months > a.maxMonths)) {
          return false;
        }
      }
      if (filter === 'sibling' && !a.siblingFriendly) return false;
      if (filter !== 'all' && filter !== 'sibling' && a.rhythm !== filter) return false;
      if (domainFilter !== 'all' && !a.domains.includes(domainFilter)) return false;
      return true;
    });
  }, [isPregnant, ageMatchedOnly, age.months, filter, domainFilter]);

  // Keep tablet selected item in sync with filtered list
  useEffect(() => {
    if (filtered.length === 0) {
      setSelected(null);
    } else if (!selected || !filtered.some((a) => a.id === selected.id)) {
      setSelected(filtered[0]);
    }
  }, [filtered, selected]);

  const startGentleTimer = (act: PlayActivity) => {
    playChime();
    setTimerActivity(act);
    setTimerSec(act.durationMin * 60);
    setTimerRunning(true);
  };

  const handleMarkTried = (act: PlayActivity) => {
    logPlaySession({
      childId: activeChild.id,
      activityId: act.id,
      activityTitle: act.title,
      dateIso: todayIso,
      durationMin: act.durationMin,
      isTummyTime: act.isTummyTime,
      domains: act.domains,
    });
  };

  const handleSaveToJournal = (act: PlayActivity) => {
    addJournalEntry({
      childId: activeChild.id,
      title: `Main: ${act.title}`,
      note: `${act.subtitle} (${act.durationMin} menit · ${act.domains.join(', ')}).`,
      dateIso: todayIso,
      tint: act.tint,
      tag: act.category,
    });
    if (!triedTodayIds.has(act.id)) {
      handleMarkTried(act);
    }
    setSavedJournalId(act.id);
    setTimeout(() => setSavedJournalId((cur) => (cur === act.id ? null : cur)), 2500);
  };

  const handleQuickLog = (minutes: number, isTummy: boolean, title: string) => {
    logPlaySession({
      childId: activeChild.id,
      activityId: isTummy ? 'quick-tummy' : 'quick-play',
      activityTitle: title,
      dateIso: todayIso,
      durationMin: minutes,
      isTummyTime: isTummy,
      domains: isTummy ? ['Motorik Kasar'] : undefined,
    });
  };

  const formatSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressCurrent = guideline.isTummyTimeTarget ? todayTummyMin : todayTotalPlayMin;
  const progressPct = Math.min(100, Math.round((progressCurrent / guideline.activeTargetMin) * 100));

  const renderDetail = (act: PlayActivity, isModal = false) => {
    const isThisTimerRunning = timerRunning && timerActivity?.id === act.id;
    const isTried = triedTodayIds.has(act.id);
    const isJustSaved = savedJournalId === act.id;

    return (
      <View style={[styles.detailCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.detailTop}>
          <View style={styles.detailBadges}>
            <View style={[styles.badgePill, { backgroundColor: theme.primarySoft }]}>
              <Text style={[styles.badgeText, { color: theme.primaryText }]}>
                {act.category} · {formatAgeRange(act)}
              </Text>
            </View>
            <View style={[styles.badgePill, { backgroundColor: theme.soft }]}>
              <Text style={[styles.badgeText, { color: theme.textMuted }]}>
                Stimulasi {act.stimLevel}
              </Text>
            </View>
          </View>
          {isModal && (
            <Pressable
              onPress={() => setModalActivity(null)}
              style={[styles.closeBtn, { backgroundColor: theme.soft }]}
            >
              <X size={18} color={theme.text} />
            </Pressable>
          )}
        </View>

        <Text style={[styles.detailTitle, { color: theme.text }]}>{act.title}</Text>
        <Text style={[styles.detailSub, { color: theme.textMuted }]}>{act.subtitle}</Text>

        {/* SDIDTK Domains */}
        <View style={styles.chipWrap}>
          {act.domains.map((dom) => (
            <View key={dom} style={[styles.domainChip, { backgroundColor: theme.plumSoft }]}>
              <Text style={[styles.domainChipTxt, { color: theme.plum }]}>{dom}</Text>
            </View>
          ))}
        </View>

        {/* Household Materials */}
        <Text style={[styles.secHead, { color: theme.text }]}>Alat di Rumah</Text>
        <View style={styles.chipWrap}>
          {act.householdItems.map((item) => (
            <View key={item} style={[styles.matChip, { backgroundColor: theme.soft }]}>
              <Text style={[styles.matText, { color: theme.text }]}>{item}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.secHead, { color: theme.text }]}>Cara Main Pelan</Text>
        {act.steps.map((st, idx) => (
          <View key={idx} style={styles.stepRow}>
            <View style={[styles.stepNum, { backgroundColor: theme.primarySoft }]}>
              <Text style={[styles.stepNumTxt, { color: theme.primaryText }]}>{idx + 1}</Text>
            </View>
            <Text style={[styles.stepTxt, { color: theme.text }]}>{st}</Text>
          </View>
        ))}

        {/* AAP Serve & Return Cue */}
        <View style={[styles.guardBox, { backgroundColor: theme.primarySoft }]}>
          <View style={styles.guardHeadRow}>
            <MessageCircleHeart size={15} color={theme.primaryText} />
            <Text style={[styles.guardTitle, { color: theme.primaryText }]}>
              Interaksi 2 Arah (Serve & Return · AAP)
            </Text>
          </View>
          <Text style={[styles.guardBody, { color: theme.text }]}>{act.serveReturnTip}</Text>
        </View>

        {/* AAP Safety / Choking Warning */}
        {act.safetyNote && (
          <View
            style={[
              styles.guardBox,
              {
                backgroundColor: isNight ? '#332324' : '#FDECE8',
                borderWidth: 1,
                borderColor: isNight ? '#5C3437' : '#F2C6BC',
              },
            ]}
          >
            <View style={styles.guardHeadRow}>
              <ShieldAlert size={15} color={isNight ? '#F29F8F' : '#B8442C'} />
              <Text style={[styles.guardTitle, { color: isNight ? '#F29F8F' : '#B8442C' }]}>
                {act.chokingRisk ? 'Keamanan & Risiko Tersedak (AAP)' : 'Catatan Keamanan (AAP)'}
              </Text>
            </View>
            <Text style={[styles.guardBody, { color: theme.text }]}>{act.safetyNote}</Text>
          </View>
        )}

        {/* Anti-Overstimulation Sign */}
        <View style={[styles.guardBox, { backgroundColor: theme.warmSoft }]}>
          <Text style={[styles.guardTitle, { color: theme.text }]}>Tanda Mulai Overstimulasi</Text>
          <Text style={[styles.guardBody, { color: theme.textMuted }]}>{act.overstimSign}</Text>
        </View>

        {/* Primary CTA: Gentle Timer */}
        <Pressable
          onPress={() => {
            if (isThisTimerRunning) setTimerRunning(false);
            else startGentleTimer(act);
          }}
          style={[styles.ctaBtn, { backgroundColor: theme.primary }]}
        >
          {isThisTimerRunning ? (
            <Pause size={16} color={theme.onPrimary} />
          ) : (
            <Play size={16} color={theme.onPrimary} />
          )}
          <Text style={[styles.ctaTxt, { color: theme.onPrimary }]}>
            {isThisTimerRunning
              ? `Jeda Gentle Timer · ${formatSec(timerSec)}`
              : `Mulai Gentle Timer (${act.durationMin} mnt)`}
          </Text>
        </Pressable>

        {/* Secondary Actions: Mark Tried + Save to Journal */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => handleMarkTried(act)}
            style={[
              styles.secBtn,
              {
                backgroundColor: isTried ? theme.primarySoft : theme.soft,
                borderColor: isTried ? theme.primary : theme.border,
              },
            ]}
          >
            <Check size={15} color={isTried ? theme.primaryText : theme.text} />
            <Text style={[styles.secBtnTxt, { color: isTried ? theme.primaryText : theme.text }]}>
              {isTried ? 'Sudah Dicoba ✓' : 'Tandai Dicoba'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handleSaveToJournal(act)}
            style={[
              styles.secBtn,
              {
                backgroundColor: isJustSaved ? theme.sunSoft : theme.soft,
                borderColor: theme.border,
              },
            ]}
          >
            <BookHeart size={15} color={theme.text} />
            <Text style={[styles.secBtnTxt, { color: theme.text }]}>
              {isJustSaved ? 'Tersimpan ✓' : 'Simpan ke Jurnal'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const renderCatalog = () => (
    <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
      <View style={styles.pageHead}>
        <Text style={[styles.pageTitle, { color: theme.text }]}>
          {isPregnant ? 'Stimulasi Janin' : 'Main Bareng'}
        </Text>
        <View style={[styles.agePill, { backgroundColor: theme.soft }]}>
          <Text style={[styles.ageText, { color: theme.text }]}>
            {activeChild.name} · {age.shortLabel}
          </Text>
        </View>
      </View>

      {/* WHO & IDAI Daily Rhythm Card + Tummy Time / Active Play Tracker */}
      <View style={[styles.whoCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Pressable
          onPress={() => {
            playTap();
            setGuideExpanded((e) => !e);
          }}
          style={styles.whoHead}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.whoEyebrow, { color: theme.primaryText }]}>
              PANDUAN HARIAN · {guideline.sourceLabel}
            </Text>
            <Text style={[styles.whoTitle, { color: theme.text }]}>
              {guideline.activeTargetLabel}
            </Text>
          </View>
          <View style={[styles.expandBtn, { backgroundColor: theme.soft }]}>
            {guideExpanded ? (
              <ChevronUp size={16} color={theme.textMuted} />
            ) : (
              <ChevronDown size={16} color={theme.textMuted} />
            )}
          </View>
        </Pressable>

        {/* Progress Bar */}
        <View style={styles.progressWrap}>
          <View style={styles.progressLabelRow}>
            <Text style={[styles.progressLabel, { color: theme.textMuted }]}>
              {guideline.isTummyTimeTarget
                ? `Tummy Time hari ini: ${todayTummyMin} / ${guideline.activeTargetMin} mnt`
                : isPregnant
                  ? `Sapa janin hari ini: ${todayTotalPlayMin} / ${guideline.activeTargetMin} mnt`
                  : `Tercatat hari ini: ${todayTotalPlayMin} mnt (target ≥${guideline.activeTargetMin} mnt)`}
            </Text>
            <Text style={[styles.progressPct, { color: theme.primaryText }]}>{progressPct}%</Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: theme.soft }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: theme.primary, width: `${progressPct}%` },
              ]}
            />
          </View>
        </View>

        {/* Quick 1-Tap Logger */}
        <View style={styles.quickLogRow}>
          {guideline.isTummyTimeTarget ? (
            <>
              <Pressable
                onPress={() => handleQuickLog(3, true, 'Tummy Time Singkat')}
                style={[styles.quickBtn, { backgroundColor: theme.primarySoft }]}
              >
                <Text style={[styles.quickBtnTxt, { color: theme.primaryText }]}>+3 mnt Tummy Time</Text>
              </Pressable>
              <Pressable
                onPress={() => handleQuickLog(5, true, 'Tummy Time')}
                style={[styles.quickBtn, { backgroundColor: theme.primarySoft }]}
              >
                <Text style={[styles.quickBtnTxt, { color: theme.primaryText }]}>+5 mnt Tummy Time</Text>
              </Pressable>
            </>
          ) : isPregnant ? (
            <Pressable
              onPress={() => handleQuickLog(5, false, 'Sapa & Usap Janin')}
              style={[styles.quickBtn, { backgroundColor: theme.plumSoft }]}
            >
              <Text style={[styles.quickBtnTxt, { color: theme.plum }]}>+5 mnt Sapa Janin</Text>
            </Pressable>
          ) : (
            <>
              <Pressable
                onPress={() => handleQuickLog(15, false, 'Main Aktif Bebas')}
                style={[styles.quickBtn, { backgroundColor: theme.primarySoft }]}
              >
                <Text style={[styles.quickBtnTxt, { color: theme.primaryText }]}>+15 mnt Main Bebas</Text>
              </Pressable>
              <Pressable
                onPress={() => handleQuickLog(30, false, 'Main Aktif Luar/Dalam')}
                style={[styles.quickBtn, { backgroundColor: theme.primarySoft }]}
              >
                <Text style={[styles.quickBtnTxt, { color: theme.primaryText }]}>+30 mnt Main Aktif</Text>
              </Pressable>
            </>
          )}
        </View>

        {/* Expandable WHO/IDAI Guardrails */}
        {guideExpanded && (
          <View style={[styles.whoDetails, { borderTopColor: theme.border }]}>
            <View style={styles.whoRuleRow}>
              <Text style={[styles.whoRuleKey, { color: theme.textMuted }]}>Screen Time</Text>
              <Text style={[styles.whoRuleVal, { color: theme.text }]}>{guideline.screenTimeRule}</Text>
            </View>
            <View style={styles.whoRuleRow}>
              <Text style={[styles.whoRuleKey, { color: theme.textMuted }]}>Posisi Statis</Text>
              <Text style={[styles.whoRuleVal, { color: theme.text }]}>{guideline.restraintRule}</Text>
            </View>
            <View style={styles.whoRuleRow}>
              <Text style={[styles.whoRuleKey, { color: theme.textMuted }]}>Kebutuhan Tidur</Text>
              <Text style={[styles.whoRuleVal, { color: theme.text }]}>{guideline.sleepRule}</Text>
            </View>
            <Text style={[styles.whoTip, { color: theme.textMuted }]}>{guideline.keyTip}</Text>
          </View>
        )}
      </View>

      {/* Smart KPSP Stimulation Nudge */}
      {kpspNudge && (
        <Pressable
          onPress={() => {
            playTap();
            setDomainFilter((cur) =>
              cur === kpspNudge.milestone.domain ? 'all' : kpspNudge.milestone.domain
            );
          }}
          style={[
            styles.nudgeCard,
            {
              backgroundColor: domainFilter === kpspNudge.milestone.domain ? theme.plumSoft : theme.card,
              borderColor: domainFilter === kpspNudge.milestone.domain ? theme.plum : theme.border,
            },
          ]}
        >
          <Heart size={16} color={theme.plum} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.nudgeEyebrow, { color: theme.plum }]}>
              FOKUS STIMULASI KPSP ({kpspNudge.bracketLabel}) · {kpspNudge.milestone.domain}
            </Text>
            <Text style={[styles.nudgeBody, { color: theme.text }]} numberOfLines={2}>
              {kpspNudge.milestone.title}
            </Text>
          </View>
        </Pressable>
      )}

      {/* Rhythm + Age Filter Row */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        <Pressable
          onPress={() => {
            playTap();
            setAgeMatchedOnly((v) => !v);
          }}
          style={[
            styles.filterPill,
            {
              backgroundColor: ageMatchedOnly ? theme.primarySoft : theme.card,
              borderColor: ageMatchedOnly ? theme.primary : theme.border,
            },
          ]}
        >
          <Text
            style={[
              styles.filterTxt,
              { color: ageMatchedOnly ? theme.primaryText : theme.textMuted },
            ]}
          >
            {ageMatchedOnly ? `Sesuai Usia (${age.shortLabel})` : 'Semua Usia'}
          </Text>
        </Pressable>

        {(
          [
            ['all', 'Semua'],
            ['focus', 'Fokus Tenang'],
            ['active', 'Aktif'],
            ['sleep', 'Mau Tidur'],
            ['sibling', 'Kakak-Adik'],
          ] as [FilterId, string][]
        ).map(([id, label]) => {
          const on = filter === id;
          return (
            <Pressable
              key={id}
              onPress={() => {
                playTap();
                setFilter(id);
              }}
              style={[
                styles.filterPill,
                { backgroundColor: on ? theme.primary : theme.card, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.filterTxt, { color: on ? theme.onPrimary : theme.textMuted }]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* SDIDTK Domain Filter Row (born children) */}
      {!isPregnant && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {DOMAIN_OPTIONS.map((d) => {
            const on = domainFilter === d.id;
            return (
              <Pressable
                key={d.id}
                onPress={() => {
                  playTap();
                  setDomainFilter(d.id);
                }}
                style={[
                  styles.domainPill,
                  {
                    backgroundColor: on ? theme.plumSoft : 'transparent',
                    borderColor: on ? theme.plum : theme.border,
                  },
                ]}
              >
                <Text style={[styles.domainPillTxt, { color: on ? theme.plum : theme.textMuted }]}>
                  {d.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Special Screen-Safe Companion Shortcuts */}
      <View style={styles.companionRow}>
        <Pressable
          onPress={() => {
            playTap();
            setContrastOpen(true);
          }}
          style={[styles.companionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Eye size={19} color={theme.primary} />
          <Text style={[styles.compTitle, { color: theme.text }]} numberOfLines={1}>
            Kartu Kontras
          </Text>
          <Text style={[styles.compSub, { color: theme.textMuted }]} numberOfLines={1}>
            {CONTRAST_CARDS.length} pola · 0–6b
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            playTap();
            setAnimalOpen(true);
          }}
          style={[styles.companionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Volume2 size={19} color={theme.warm} />
          <Text style={[styles.compTitle, { color: theme.text }]} numberOfLines={1}>
            Suara Hewan
          </Text>
          <Text style={[styles.compSub, { color: theme.textMuted }]} numberOfLines={1}>
            {ANIMAL_SOUNDS.length} suara · 6b+
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            playTap();
            setStoryOpen(true);
          }}
          style={[
            styles.companionCard,
            { backgroundColor: isNight ? theme.card : '#1B2340', borderColor: '#2A324D' },
          ]}
        >
          <BookOpen size={19} color="#E8B87D" />
          <Text style={[styles.compTitle, { color: '#F7F1E5' }]} numberOfLines={1}>
            Read Aloud
          </Text>
          <Text style={[styles.compSub, { color: '#A9B3CE' }]} numberOfLines={1}>
            {BEDTIME_STORIES.length} dongeng
          </Text>
        </Pressable>
      </View>

      {/* Activity List */}
      {filtered.length === 0 ? (
        <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            Belum ada aktivitas di filter ini
          </Text>
          <Text style={[styles.emptySub, { color: theme.textMuted }]}>
            Coba tampilkan semua usia atau pilih domain stimulasi lainnya.
          </Text>
          <Pressable
            onPress={() => {
              setFilter('all');
              setDomainFilter('all');
              setAgeMatchedOnly(false);
            }}
            style={[styles.quickBtn, { backgroundColor: theme.primarySoft, alignSelf: 'center' }]}
          >
            <Text style={[styles.quickBtnTxt, { color: theme.primaryText }]}>Reset Filter</Text>
          </Pressable>
        </View>
      ) : (
        filtered.map((act) => {
          const isSel = isTablet && selected?.id === act.id;
          const isTried = triedTodayIds.has(act.id);
          return (
            <Pressable
              key={act.id}
              onPress={() => {
                playTap();
                if (isTablet) setSelected(act);
                else setModalActivity(act);
              }}
              style={[
                styles.actCard,
                {
                  backgroundColor: theme.card,
                  borderColor: isSel ? theme.primary : theme.border,
                  borderWidth: isSel ? 2 : 1,
                },
              ]}
            >
              <View style={[styles.actThumb, { backgroundColor: isNight ? theme.soft : act.tint }]}>
                {act.rhythm === 'sleep' ? (
                  <Moon size={22} color={isNight ? '#E8B87D' : '#4E4380'} />
                ) : (
                  <Sparkles size={22} color={isNight ? '#E8B87D' : '#355E4B'} />
                )}
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.actTitleRow}>
                  <Text style={[styles.actTitle, { color: theme.text, flex: 1 }]} numberOfLines={1}>
                    {act.title}
                  </Text>
                  {isTried && (
                    <View style={[styles.triedBadge, { backgroundColor: theme.primarySoft }]}>
                      <Check size={11} color={theme.primaryText} />
                    </View>
                  )}
                </View>
                <Text style={[styles.actSub, { color: theme.textMuted }]} numberOfLines={2}>
                  {act.subtitle}
                </Text>
                <View style={styles.metaRow}>
                  <View style={[styles.metaPill, { backgroundColor: theme.primarySoft }]}>
                    <Clock size={11} color={theme.primaryText} />
                    <Text style={[styles.metaTxt, { color: theme.primaryText }]}>
                      {act.durationMin} mnt
                    </Text>
                  </View>
                  <View style={[styles.metaPill, { backgroundColor: theme.soft }]}>
                    <Text style={[styles.metaTxt, { color: theme.textMuted }]}>
                      {formatAgeRange(act)}
                    </Text>
                  </View>
                  {act.domains[0] && (
                    <View style={[styles.metaPill, { backgroundColor: theme.plumSoft }]}>
                      <Text style={[styles.metaTxt, { color: theme.plum }]}>{act.domains[0]}</Text>
                    </View>
                  )}
                  {act.siblingFriendly && (
                    <View style={[styles.metaPill, { backgroundColor: theme.sunSoft }]}>
                      <Users size={11} color={isNight ? '#E8B87D' : '#8A5D14'} />
                      <Text style={[styles.metaTxt, { color: isNight ? '#E8B87D' : '#8A5D14' }]}>
                        Kakak-Adik
                      </Text>
                    </View>
                  )}
                  {act.chokingRisk && (
                    <View
                      style={[
                        styles.metaPill,
                        { backgroundColor: isNight ? '#332324' : '#FDECE8' },
                      ]}
                    >
                      <ShieldAlert size={11} color={isNight ? '#F29F8F' : '#B8442C'} />
                      <Text style={[styles.metaTxt, { color: isNight ? '#F29F8F' : '#B8442C' }]}>
                        Awasi
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          );
        })
      )}

      {/* Wind-Down Mode + Direct Soundscape Controls */}
      <View style={[styles.nightBanner, { backgroundColor: isNight ? theme.card : '#1B2340', borderColor: '#2A324D' }]}>
        <Pressable
          onPress={() => setRhythm(isNight ? 'focus' : 'sleep')}
          style={styles.nightTopRow}
        >
          <Moon size={22} color="#E8B87D" />
          <View style={{ flex: 1 }}>
            <Text style={[styles.compTitle, { color: '#F7F1E5' }]}>
              {isNight ? 'Kembali ke Mode Siang' : 'Masuk Mode Tidur (Wind-Down)'}
            </Text>
            <Text style={[styles.compSub, { color: '#A9B3CE' }]}>
              Redupkan layar & siapkan suasana tenang pra-tidur
            </Text>
          </View>
        </Pressable>

        <View style={styles.soundRow}>
          {SOUNDSCAPE_LABELS.map((s) => {
            const on = soundscape === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => setSoundscape(s.id)}
                style={[
                  styles.soundChip,
                  {
                    backgroundColor: on ? '#2C3658' : 'rgba(255,255,255,0.06)',
                    borderColor: on ? '#E8B87D' : 'rgba(255,255,255,0.12)',
                  },
                ]}
              >
                <Text style={[styles.soundChipTxt, { color: on ? '#F5D69E' : '#A9B3CE' }]}>
                  {s.label}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={toggleSoundPlaying}
            style={[
              styles.soundPlayBtn,
              { backgroundColor: soundPlaying ? '#E8B87D' : '#2C3658' },
            ]}
          >
            {soundPlaying ? (
              <Volume2 size={15} color="#141826" />
            ) : (
              <VolumeX size={15} color="#F7F1E5" />
            )}
            <Text
              style={[
                styles.soundPlayTxt,
                { color: soundPlaying ? '#141826' : '#F7F1E5' },
              ]}
            >
              {soundPlaying ? 'Jeda' : 'Putar'}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.soundSafetyHint}>
          Tetap berputar di latar belakang · Fade-out pelan · Volume lembut ≤50 dB, jarak ≥2 m (AAP)
        </Text>
      </View>
    </ScrollView>
  );

  const currentContrast = CONTRAST_CARDS[contrastIdx] ?? CONTRAST_CARDS[0];
  const currentStory = BEDTIME_STORIES[storyIdx] ?? BEDTIME_STORIES[0];

  return (
    <View style={[styles.root, { backgroundColor: theme.canvas }]}>
      {isTablet ? (
        <View style={styles.tabletSplit}>
          <View style={{ flex: 1 }}>{renderCatalog()}</View>
          <ScrollView
            style={{ flex: 0.95 }}
            contentContainerStyle={{ padding: 20 }}
            showsVerticalScrollIndicator={false}
          >
            {selected && renderDetail(selected, false)}
          </ScrollView>
        </View>
      ) : (
        renderCatalog()
      )}

      {/* Activity Detail Modal (Phone) */}
      <BottomSheet
        visible={!!modalActivity}
        onClose={() => setModalActivity(null)}
        contentStyle={{ paddingHorizontal: 16 }}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
          {modalActivity && renderDetail(modalActivity, true)}
        </ScrollView>
      </BottomSheet>

      {/* High-Contrast Baby Cards (8 Cards · 0–3b & 3–6b · Anti-Overstimulation) */}
      <Modal visible={contrastOpen} animationType="fade" onRequestClose={() => setContrastOpen(false)}>
        <Pressable
          onPress={() => {
            playPop();
            setContrastIdx((i) => (i + 1) % CONTRAST_CARDS.length);
          }}
          style={styles.contrastScreen}
        >
          <View style={styles.contrastHeader}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.contrastStageTag}>
                {currentContrast.stage} · {currentContrast.title}
              </Text>
              <Text style={styles.contrastHint}>Tap pelan untuk ganti kartu · Tanpa animasi cepat</Text>
            </View>
            <Pressable onPress={() => setContrastOpen(false)} style={styles.contrastClose}>
              <X size={20} color="#FFFDF8" />
            </Pressable>
          </View>

          <View style={styles.contrastStage}>
            <ContrastCardSvg index={contrastIdx} />
          </View>

          <View style={styles.contrastFooter}>
            <Text style={styles.contrastTip}>{currentContrast.tip}</Text>
            <View style={styles.contrastStageRow}>
              <Pressable
                onPress={() => {
                  playTap();
                  setContrastIdx(0);
                }}
                style={[
                  styles.contrastStageBtn,
                  currentContrast.stage === '0–3b' && styles.contrastStageBtnActive,
                ]}
              >
                <Text style={styles.contrastStageBtnTxt}>0–3b (Hitam-Putih)</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  playTap();
                  setContrastIdx(4);
                }}
                style={[
                  styles.contrastStageBtn,
                  currentContrast.stage === '3–6b' && styles.contrastStageBtnActive,
                ]}
              >
                <Text style={styles.contrastStageBtnTxt}>3–6b (Aksen Warna)</Text>
              </Pressable>
            </View>
            <Text style={styles.contrastCount}>
              Kartu {contrastIdx + 1} / {CONTRAST_CARDS.length}
            </Text>
          </View>
        </Pressable>
      </Modal>

      {/* Bedtime Read Aloud Story Reader Modal */}
      <Modal visible={storyOpen} animationType="slide" onRequestClose={() => setStoryOpen(false)}>
        <View style={styles.storyScreen}>
          <View style={styles.storyTop}>
            <View>
              <Text style={styles.storyTag}>Read Aloud · IDAI & AAP</Text>
              <Text style={styles.storySubTag}>Dibaca pelan oleh orang tua tanpa layar menghadap anak</Text>
            </View>
            <Pressable onPress={() => setStoryOpen(false)} style={styles.contrastClose}>
              <X size={20} color="#F7F1E5" />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.storyTabsScroll}
            contentContainerStyle={styles.storyTabs}
          >
            {BEDTIME_STORIES.map((st, idx) => {
              const on = idx === storyIdx;
              return (
                <Pressable
                  key={st.id}
                  onPress={() => {
                    playTap();
                    setStoryIdx(idx);
                  }}
                  style={[
                    styles.storyTabPill,
                    {
                      backgroundColor: on ? '#E8B87D' : '#1D243B',
                      borderColor: on ? '#E8B87D' : '#2C3554',
                    },
                  ]}
                >
                  <Text style={[styles.storyTabTxt, { color: on ? '#141826' : '#D4DCEF' }]}>
                    {st.title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <ScrollView contentContainerStyle={styles.storyBody} showsVerticalScrollIndicator={false}>
            <View style={styles.storyBlock}>
              <View style={styles.storyMetaRow}>
                {currentStory.ageHint && (
                  <Text style={styles.storyMetaPill}>{currentStory.ageHint}</Text>
                )}
                <Text style={styles.storyMetaPill}>~{currentStory.durationMin} menit</Text>
              </View>
              <Text style={styles.storyModalTitle}>{currentStory.title}</Text>
              {currentStory.paragraphs.map((p, i) => (
                <Text key={i} style={styles.storyPara}>
                  {p}
                </Text>
              ))}
            </View>

            {currentStory.serveReturnPrompts && currentStory.serveReturnPrompts.length > 0 && (
              <View style={styles.storyPromptBox}>
                <View style={styles.guardHeadRow}>
                  <MessageCircleHeart size={15} color="#E8B87D" />
                  <Text style={styles.storyPromptTitle}>Ide Interaksi 2 Arah (Serve & Return)</Text>
                </View>
                {currentStory.serveReturnPrompts.map((prompt, idx) => (
                  <Text key={idx} style={styles.storyPromptTxt}>
                    • {prompt}
                  </Text>
                ))}
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Animal Sounds Modal (Audio-First · Parent-Led Language Stimulation) */}
      <AnimalSoundModal
        visible={animalOpen}
        onClose={() => setAnimalOpen(false)}
        onLogSession={() =>
          logPlaySession({
            childId: activeChild.id,
            activityId: 'animal-sounds',
            activityTitle: 'Main Suara Hewan',
            dateIso: todayIso,
            durationMin: 5,
            domains: ['Bahasa'],
          })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  tabletSplit: { flex: 1, flexDirection: 'row' },
  scrollBody: { padding: 20, gap: 12, paddingBottom: 36 },
  pageHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { fontFamily: FONTS.display, fontSize: 28 },
  agePill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  ageText: { fontFamily: FONTS.bodyBold, fontSize: 12 },

  whoCard: { borderRadius: 22, borderWidth: 1, padding: 14, gap: 10 },
  whoHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  whoEyebrow: { fontFamily: FONTS.bodyBold, fontSize: 10.5, letterSpacing: 0.6 },
  whoTitle: { fontFamily: FONTS.heading, fontSize: 15 },
  expandBtn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  progressWrap: { gap: 6 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontFamily: FONTS.bodySemi, fontSize: 12 },
  progressPct: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  progressTrack: { height: 7, borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  quickLogRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  quickBtnTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  whoDetails: { borderTopWidth: 1, paddingTop: 10, gap: 6 },
  whoRuleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  whoRuleKey: { fontFamily: FONTS.bodyBold, fontSize: 11.5, width: 100 },
  whoRuleVal: { fontFamily: FONTS.bodySemi, fontSize: 11.5, flex: 1, textAlign: 'right' },
  whoTip: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 17, marginTop: 4 },

  nudgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  nudgeEyebrow: { fontFamily: FONTS.bodyBold, fontSize: 10, letterSpacing: 0.4 },
  nudgeBody: { fontFamily: FONTS.bodySemi, fontSize: 12.5, lineHeight: 17 },

  filterRow: { gap: 8, paddingVertical: 2 },
  filterPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  filterTxt: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  domainPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  domainPillTxt: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },

  companionRow: { flexDirection: 'row', gap: 8 },
  companionCard: { flex: 1, borderWidth: 1, borderRadius: 18, padding: 12, gap: 4 },
  compTitle: { fontFamily: FONTS.heading, fontSize: 13 },
  compSub: { fontFamily: FONTS.body, fontSize: 11 },

  emptyBox: { borderRadius: 22, borderWidth: 1, padding: 20, gap: 8, alignItems: 'center' },
  emptyTitle: { fontFamily: FONTS.heading, fontSize: 15 },
  emptySub: { fontFamily: FONTS.body, fontSize: 12.5, textAlign: 'center' },

  actCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 22,
  },
  actThumb: { width: 54, height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actTitle: { fontFamily: FONTS.heading, fontSize: 15 },
  triedBadge: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  actSub: { fontFamily: FONTS.body, fontSize: 12.5 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  metaTxt: { fontFamily: FONTS.bodyBold, fontSize: 10.5 },

  nightBanner: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 12, marginTop: 4 },
  nightTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  soundRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  soundChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  soundChipTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  soundPlayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginLeft: 'auto',
  },
  soundPlayTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  soundSafetyHint: { fontFamily: FONTS.body, fontSize: 11, color: '#8F9BB8', lineHeight: 16 },

  detailCard: { borderRadius: 26, borderWidth: 1, padding: 20, gap: 12 },
  detailTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  detailBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 },
  badgePill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  badgeText: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  detailTitle: { fontFamily: FONTS.display, fontSize: 24 },
  detailSub: { fontFamily: FONTS.body, fontSize: 13.5 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  domainChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  domainChipTxt: { fontFamily: FONTS.bodyBold, fontSize: 11 },
  matChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  matText: { fontFamily: FONTS.bodySemi, fontSize: 12 },
  secHead: { fontFamily: FONTS.heading, fontSize: 15, marginTop: 4 },
  stepRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  stepTxt: { fontFamily: FONTS.body, fontSize: 13.5, flex: 1, lineHeight: 20 },
  guardBox: { borderRadius: 16, padding: 14, gap: 5, marginTop: 2 },
  guardHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  guardTitle: { fontFamily: FONTS.headingSemi, fontSize: 13 },
  guardBody: { fontFamily: FONTS.body, fontSize: 12.5, lineHeight: 18 },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 18,
    marginTop: 4,
  },
  ctaTxt: { fontFamily: FONTS.heading, fontSize: 14 },
  actionRow: { flexDirection: 'row', gap: 10 },
  secBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  secBtnTxt: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  modalScroll: { paddingBottom: 12 },

  contrastScreen: {
    flex: 1,
    backgroundColor: '#111111',
    justifyContent: 'space-between',
    padding: 24,
    paddingTop: 56,
  },
  contrastHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  contrastStageTag: { color: '#E8B87D', fontFamily: FONTS.headingSemi, fontSize: 15 },
  contrastHint: { color: '#A3A3A3', fontFamily: FONTS.bodySemi, fontSize: 12 },
  contrastClose: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#242B42',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contrastStage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  contrastFooter: { gap: 12, marginBottom: 12 },
  contrastTip: {
    color: '#D4D4D4',
    fontFamily: FONTS.body,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  contrastStageRow: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  contrastStageBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#1F1F1F',
    borderWidth: 1,
    borderColor: '#333333',
  },
  contrastStageBtnActive: { borderColor: '#E8B87D', backgroundColor: '#292218' },
  contrastStageBtnTxt: { color: '#FFFDF8', fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  contrastCount: { color: '#737373', fontFamily: FONTS.bodyBold, fontSize: 13, textAlign: 'center' },

  storyScreen: { flex: 1, backgroundColor: '#121626', paddingTop: 56 },
  storyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 12,
  },
  storyTag: { color: '#E8B87D', fontFamily: FONTS.bodyBold, fontSize: 13 },
  storySubTag: { color: '#8F9BB8', fontFamily: FONTS.body, fontSize: 11.5, marginTop: 2 },
  storyTabsScroll: { flexGrow: 0, marginBottom: 10 },
  storyTabs: { paddingHorizontal: 22, gap: 8, alignItems: 'center' },
  storyTabPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  storyTabTxt: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  storyBody: { paddingHorizontal: 22, paddingTop: 4, gap: 16, paddingBottom: 48 },
  storyBlock: { gap: 12, backgroundColor: '#1B2136', padding: 20, borderRadius: 22 },
  storyMetaRow: { flexDirection: 'row', gap: 8 },
  storyMetaPill: {
    color: '#E8B87D',
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    backgroundColor: '#252D47',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  storyModalTitle: { fontFamily: FONTS.display, fontSize: 24, color: '#F7F1E5' },
  storyPara: { fontFamily: FONTS.body, fontSize: 15.5, color: '#D4DCEF', lineHeight: 25 },
  storyPromptBox: {
    gap: 8,
    backgroundColor: '#1D253D',
    borderColor: '#2E3959',
    borderWidth: 1,
    padding: 16,
    borderRadius: 18,
  },
  storyPromptTitle: { color: '#E8B87D', fontFamily: FONTS.headingSemi, fontSize: 13 },
  storyPromptTxt: { color: '#D4DCEF', fontFamily: FONTS.body, fontSize: 13, lineHeight: 19 },
});
