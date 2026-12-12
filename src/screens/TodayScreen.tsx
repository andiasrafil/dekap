import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, CloudRain, Heart, Moon, Pencil, Play, Plus, Radio, Shield, ShieldCheck, Sparkles, Sun, Volume2, Waves, Wind } from 'lucide-react-native';
import { useDekap } from '../store/DekapContext';
import { SOUNDSCAPE_META } from '../hooks/useDekapAudio';
import { FONTS } from '../theme/tokens';
import { getChildAgeInfo } from '../utils/age';
import { BEDTIME_STORIES, HOSPITAL_BAG_ITEMS } from '../data/catalog';
import { ChildProfile, RhythmMode, SoundscapeId } from '../types/dekap';
import { AnimatedHeroBackdrop } from '../components/AnimatedHeroBackdrop';
import { DataBackupModal } from '../components/DataBackupModal';
import { IDAI_VACCINES, formatShortIdDate, getDaysFromToday, getVaccineDueDate } from '../data/idaiVaccines';
import { getIdaiSleepGuideForAge } from '../data/idaiGuidance';

interface Props {
  onOpenAddChild: () => void;
  onEditChild: (child: ChildProfile) => void;
}

export function TodayScreen({ onOpenAddChild, onEditChild }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isTablet = width >= 768;
  const [backupOpen, setBackupOpen] = useState(false);

  const {
    children,
    activeChild,
    setActiveChildId,
    setActiveTab,
    openGrowSection,
    rhythm,
    setRhythm,
    isNight,
    theme,
    soundscape,
    setSoundscape,
    soundPlaying,
    toggleSoundPlaying,
    sleepTimerMin,
    setSleepTimerMin,
    incrementKick,
    toggleHospitalBagItem,
    foodStatus,
    vaccineRecords,
  } = useDekap();

  const age = getChildAgeInfo(activeChild);
  const isPregnancy = age.phase === 'pregnancy';

  const heroTitle = isNight
    ? 'Malam yang Tenang'
    : isPregnancy
    ? age.phaseLabel
    : rhythm === 'active'
    ? 'Pagi yang Cerah'
    : 'Sore yang Tenang';

  const heroSubtitle = isNight
    ? 'Layar redup · Tanpa animasi cepat'
    : isPregnancy
    ? 'Sudah bisa mendengar suara Ayah & Ibu'
    : rhythm === 'active'
    ? 'Bakar energi sehat · Susun pelangi kayu'
    : 'Main pelan Montessori · Sensory air';

  const titleAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    titleAnim.setValue(0);
    Animated.timing(titleAnim, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [heroTitle, heroSubtitle, titleAnim]);

  const titleTranslateY = titleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 0],
  });

  const triedCount = Object.keys(foodStatus[activeChild.id] ?? {}).length;

  const sleepGuide = useMemo(
    () => getIdaiSleepGuideForAge(Math.max(0, age.months)),
    [age.months]
  );

  const upcomingVaccine = useMemo(() => {
    if (isPregnancy) return null;
    const childVax = vaccineRecords[activeChild.id] ?? {};
    const candidates = IDAI_VACCINES.filter((v) => !childVax[v.id]?.done).map((v) => {
      const dueDate = getVaccineDueDate(activeChild.dateIso, v);
      const daysDiff = getDaysFromToday(dueDate);
      return { vaccine: v, dueDate, daysDiff };
    });
    const near = candidates
      .filter((c) => c.daysDiff <= 30)
      .sort((a, b) => a.daysDiff - b.daysDiff);
    if (near.length > 0) return near[0];
    return null;
  }, [isPregnancy, vaccineRecords, activeChild.id, activeChild.dateIso]);

  const renderChildBar = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.childBar}>
      {children.map((c) => {
        const info = getChildAgeInfo(c);
        const active = c.id === activeChild.id;
        return (
          <Pressable
            key={c.id}
            onPress={() => {
              if (active) onEditChild(c);
              else setActiveChildId(c.id);
            }}
            onLongPress={() => onEditChild(c)}
            style={[
              styles.childPill,
              {
                backgroundColor: active
                  ? isNight
                    ? theme.primary
                    : '#FFFDF8'
                  : isNight
                  ? 'rgba(27,33,56,0.82)'
                  : 'rgba(255,253,248,0.72)',
              },
            ]}
          >
            <View style={[styles.childDot, { backgroundColor: c.accentColor }]} />
            <Text
              style={[
                styles.childPillText,
                { color: active && isNight ? '#141826' : isNight ? '#EDE7DF' : '#2D231E' },
              ]}
            >
              {c.name} · {info.shortLabel}
            </Text>
            {active && (
              <Pencil
                size={11}
                color={isNight ? '#141826' : '#7A6E65'}
              />
            )}
          </Pressable>
        );
      })}
      <Pressable
        onPress={onOpenAddChild}
        style={[
          styles.addChildBtn,
          { backgroundColor: isNight ? 'rgba(27,33,56,0.82)' : 'rgba(255,253,248,0.82)' },
        ]}
      >
        <Plus size={15} color={isNight ? '#F5D69E' : '#2D231E'} />
      </Pressable>
      <Pressable
        onPress={() => setBackupOpen(true)}
        style={[
          styles.addChildBtn,
          { backgroundColor: isNight ? 'rgba(27,33,56,0.82)' : 'rgba(255,253,248,0.82)' },
        ]}
      >
        <Shield size={14} color={isNight ? '#F5D69E' : '#4E7861'} />
      </Pressable>
      {isNight && (
        <Pressable
          onPress={() => setRhythm('focus')}
          style={[styles.childPill, { backgroundColor: 'rgba(232,184,125,0.2)', borderWidth: 1, borderColor: 'rgba(232,184,125,0.45)' }]}
        >
          <Sun size={14} color="#F5D69E" />
          <Text style={[styles.childPillText, { color: '#F5D69E' }]}>Mode Siang</Text>
        </Pressable>
      )}
    </ScrollView>
  );

  const renderHeroStage = () => (
    <View style={[styles.heroStage, isTablet && styles.heroStageTablet]}>
      <AnimatedHeroBackdrop rhythm={rhythm} isPregnancy={isPregnancy} />
      {!isTablet && <View style={{ paddingTop: Math.max(insets.top + 8, 22) }}>{renderChildBar()}</View>}
      <View style={styles.heroBottomOverlay}>
        <View
          style={[
            styles.phaseChip,
            { backgroundColor: isNight ? 'rgba(34,41,69,0.85)' : 'rgba(255,248,236,0.88)' },
          ]}
        >
          <Text style={[styles.phaseChipText, { color: isNight ? '#F5D69E' : '#3A2618' }]}>
            {isNight ? `Mode Tidur · ${sleepTimerMin} mnt` : `${activeChild.name} · ${age.phaseLabel}`}
          </Text>
        </View>
        <Animated.View style={{ opacity: titleAnim, transform: [{ translateY: titleTranslateY }] }}>
          <Text style={styles.heroTitle}>{heroTitle}</Text>
          <Text style={styles.heroSub}>{heroSubtitle}</Text>
        </Animated.View>
      </View>
    </View>
  );

  const renderRhythmButtons = () => {
    const options: { id: RhythmMode; label: string; bg: string; icon: React.ReactNode }[] = [
      { id: 'active', label: 'Aktif', bg: isNight ? '#262E47' : '#FCE4B8', icon: <Sun size={20} color={isNight ? '#F5D69E' : '#A86214'} /> },
      { id: 'focus', label: 'Fokus', bg: isNight ? '#262E47' : '#DDECE3', icon: <Sparkles size={20} color={isNight ? '#88B39A' : '#355E4B'} /> },
      { id: 'sleep', label: 'Tidur', bg: isNight ? '#E8B87D' : '#23283A', icon: <Moon size={20} color={isNight ? '#141826' : '#F5D69E'} /> },
    ];
    return (
      <View style={styles.rhythmRow}>
        {options.map((opt) => {
          const on = rhythm === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => setRhythm(opt.id)}
              style={[
                styles.rhythmTile,
                {
                  backgroundColor: isTablet ? theme.card : 'transparent',
                  borderColor: on ? theme.primary : isTablet ? theme.border : 'transparent',
                  borderWidth: isTablet ? (on ? 2 : 1) : 0,
                },
              ]}
            >
              <View
                style={[
                  styles.rhythmCircle,
                  {
                    backgroundColor: opt.bg,
                    borderWidth: !isTablet && on ? 2.5 : 0,
                    borderColor: theme.primary,
                  },
                ]}
              >
                {opt.icon}
              </View>
              <Text style={[styles.rhythmLabel, { color: on ? theme.primary : theme.textMuted }]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  };

  const renderSoundscapeControls = () => {
    const sounds: { id: SoundscapeId; label: string; hint: string; icon: React.ReactNode }[] = [
      { id: 'rain', label: 'Hujan', hint: 'Rintik', icon: <CloudRain size={19} color={soundscape === 'rain' ? '#141826' : '#A9B3CE'} /> },
      { id: 'waves', label: 'Ombak', hint: 'Pantai', icon: <Waves size={19} color={soundscape === 'waves' ? '#141826' : '#A9B3CE'} /> },
      { id: 'lullaby', label: 'Lullaby', hint: 'Melodi', icon: <Volume2 size={19} color={soundscape === 'lullaby' ? '#141826' : '#A9B3CE'} /> },
      { id: 'womb', label: 'Rahim', hint: '0–4b', icon: <Heart size={19} color={soundscape === 'womb' ? '#141826' : '#A9B3CE'} /> },
      { id: 'brown', label: 'Dengung', hint: 'Brown', icon: <Radio size={19} color={soundscape === 'brown' ? '#141826' : '#A9B3CE'} /> },
      { id: 'night', label: 'Malam', hint: 'Angin', icon: <Wind size={19} color={soundscape === 'night' ? '#141826' : '#A9B3CE'} /> },
    ];
    return (
      <View style={styles.stack}>
        {renderRhythmButtons()}

        <View style={styles.soundGrid}>
          {sounds.map((s) => {
            const on = soundscape === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => setSoundscape(s.id)}
                style={[
                  styles.soundCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: on ? theme.primary : theme.border,
                    borderWidth: on ? 1.5 : 1,
                  },
                ]}
              >
                <View style={[styles.soundCircle, { backgroundColor: on ? theme.primary : '#262E47' }]}>
                  {s.icon}
                </View>
                <Text style={[styles.rhythmLabel, { color: on ? theme.primary : theme.text }]}>
                  {s.label}
                </Text>
                <Text style={[styles.soundHint, { color: theme.textMuted }]}>{s.hint}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.timerBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.timerLabel, { color: theme.textMuted }]}>Timer + Fade-out Pelan</Text>
          </View>
          <View style={styles.timerPills}>
            {[15, 30, 45].map((m) => (
              <Pressable
                key={m}
                onPress={() => setSleepTimerMin(m)}
                style={[
                  styles.timerPill,
                  { backgroundColor: sleepTimerMin === m ? theme.primary : theme.soft },
                ]}
              >
                <Text
                  style={[
                    styles.timerPillText,
                    { color: sleepTimerMin === m ? theme.onPrimary : theme.textMuted },
                  ]}
                >
                  {m}m
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Text style={[styles.aapAudioNote, { color: theme.textMuted }]}>
          Aman AAP: volume lembut (≤50 dB), letakkan HP ≥2 m dari bayi · tetap berputar saat layar mati.
        </Text>

        {!isPregnancy && (
          <View style={[styles.sleepGuideCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.sleepGuideHead}>
              <Text style={[styles.storyBadge, { color: theme.primary }]}>
                KEBUTUHAN TIDUR IDAI · {sleepGuide.ageLabel.toUpperCase()}
              </Text>
              <Text style={[styles.sleepHours, { color: theme.text }]}>{sleepGuide.totalHours}</Text>
            </View>
            <Text style={[styles.storyExcerpt, { color: theme.textMuted }]}>
              {sleepGuide.napHint}. {sleepGuide.tip}
            </Text>
          </View>
        )}

        <View style={[styles.storyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.storyBadge, { color: theme.primary }]}>Skrip Dongeng · Dibaca Ortu</Text>
          <Text style={[styles.storyTitle, { color: theme.text }]}>{BEDTIME_STORIES[0].title}</Text>
          <Text style={[styles.storyExcerpt, { color: theme.textMuted }]}>
            “{BEDTIME_STORIES[0].paragraphs[0]}”
          </Text>
        </View>

        <Pressable
          onPress={toggleSoundPlaying}
          style={[styles.ctaBtn, { backgroundColor: theme.primary }]}
        >
          <Play size={16} color={theme.onPrimary} />
          <Text style={[styles.ctaText, { color: theme.onPrimary }]}>
            {soundPlaying
              ? `Sedang Diputar · Mati dalam ${sleepTimerMin} mnt`
              : `Putar Suara ${SOUNDSCAPE_META[soundscape].label} · ${sleepTimerMin} mnt`}
          </Text>
        </Pressable>
      </View>
    );
  };

  const renderPregnancyControls = () => {
    const checked = new Set(activeChild.hospitalBagChecked ?? []);
    return (
      <View style={styles.stack}>
        <Pressable
          onPress={() => incrementKick(activeChild.id)}
          style={[styles.kickCard, { backgroundColor: theme.plumSoft, borderColor: theme.border }]}
        >
          <View style={[styles.iconBadge, { backgroundColor: theme.plum }]}>
            <Heart size={20} color="#FFFDF8" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              {activeChild.kickCountToday ?? 0} Tendangan Hari Ini
            </Text>
            <Text style={[styles.cardSub, { color: theme.textMuted }]}>
              Tap setiap kali si kecil bergerak
            </Text>
          </View>
          <View style={[styles.plusPill, { backgroundColor: theme.plum }]}>
            <Text style={{ color: '#FFFDF8', fontFamily: FONTS.heading, fontSize: 13 }}>+1</Text>
          </View>
        </Pressable>

        <Text style={[styles.secTitle, { color: theme.text }]}>Checklist Tas Lahiran</Text>
        {HOSPITAL_BAG_ITEMS.map((item) => {
          const isDone = checked.has(item.id);
          return (
            <Pressable
              key={item.id}
              onPress={() => toggleHospitalBagItem(activeChild.id, item.id)}
              style={[styles.bagItem, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <View
                style={[
                  styles.checkCircle,
                  {
                    backgroundColor: isDone ? theme.plum : 'transparent',
                    borderColor: isDone ? theme.plum : theme.border,
                  },
                ]}
              >
                {isDone && <Check size={14} color="#FFFDF8" />}
              </View>
              <Text
                style={[
                  styles.bagText,
                  { color: theme.text, opacity: isDone ? 0.55 : 1 },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  };

  const renderDayControls = () => (
    <View style={styles.stack}>
      {renderRhythmButtons()}

      <Pressable
        onPress={() => setActiveTab('play')}
        style={[styles.ctaBtn, { backgroundColor: theme.primary }]}
      >
        <Text style={[styles.ctaText, { color: theme.onPrimary }]}>
          {rhythm === 'active' ? 'Mulai Main Aktif · 15 mnt' : 'Mulai Main: Sensory Air'}
        </Text>
      </Pressable>

      {upcomingVaccine && (
        <Pressable
          onPress={() => openGrowSection('vaccines')}
          style={[
            styles.vaxBanner,
            {
              backgroundColor: upcomingVaccine.daysDiff < 0 ? theme.warmSoft : theme.primarySoft,
              borderColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.vaxIconBox,
              { backgroundColor: upcomingVaccine.daysDiff < 0 ? theme.warm : theme.primary },
            ]}
          >
            <ShieldCheck size={18} color="#FFFDF8" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.vaxBannerKicker,
                { color: upcomingVaccine.daysDiff < 0 ? theme.warm : theme.primaryText },
              ]}
            >
              {upcomingVaccine.daysDiff < 0
                ? `VAKSIN IDAI TERLEWAT (${Math.abs(upcomingVaccine.daysDiff)} HARI)`
                : upcomingVaccine.daysDiff === 0
                ? 'JADWAL VAKSIN HARI INI'
                : `VAKSIN IDAI · ${upcomingVaccine.daysDiff} HARI LAGI`}
            </Text>
            <Text style={[styles.vaxBannerTitle, { color: theme.text }]}>
              {upcomingVaccine.vaccine.name}
            </Text>
            <Text style={[styles.vaxBannerSub, { color: theme.textMuted }]}>
              Target {formatShortIdDate(upcomingVaccine.dueDate)} · Tap untuk atur pengingat
            </Text>
          </View>
        </Pressable>
      )}

      <View style={styles.quickRow}>
        <Pressable
          onPress={() => openGrowSection('foods')}
          style={[styles.quickCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Text style={[styles.quickVal, { color: theme.text }]}>{triedCount} / 100</Text>
          <Text style={[styles.quickLbl, { color: theme.textMuted }]}>Makanan MPASI</Text>
        </Pressable>
        <Pressable
          onPress={() => setRhythm('sleep')}
          style={[styles.quickCard, { backgroundColor: '#1B2340', borderColor: '#2A324D' }]}
        >
          <Text style={[styles.quickVal, { color: '#F5D69E' }]}>Mode Tidur</Text>
          <Text style={[styles.quickLbl, { color: '#A9B3CE' }]}>Suara & Dongeng</Text>
        </Pressable>
      </View>
    </View>
  );

  const controlsContent = isNight
    ? renderSoundscapeControls()
    : isPregnancy
    ? renderPregnancyControls()
    : renderDayControls();

  if (isTablet) {
    return (
      <>
        <View style={[styles.tabletSplit, { backgroundColor: theme.canvas }]}>
          <View style={styles.tabletLeft}>{renderHeroStage()}</View>
          <ScrollView style={styles.tabletRight} contentContainerStyle={styles.tabletRightInner} showsVerticalScrollIndicator={false}>
            <View style={styles.tabletHeadRow}>
              <Text style={[styles.secTitle, { color: theme.text, fontSize: 20 }]}>
                {isNight ? 'Suara & Ritual Tidur' : isPregnancy ? 'Pendamping Kehamilan' : `Ritme Energi ${activeChild.name}`}
              </Text>
              <Pressable onPress={() => setBackupOpen(true)} style={[styles.backupPill, { backgroundColor: theme.soft }]}>
                <Shield size={13} color={theme.primary} />
                <Text style={[styles.backupTxt, { color: theme.text }]}>Backup</Text>
              </Pressable>
            </View>
            {controlsContent}
          </ScrollView>
        </View>
        <DataBackupModal visible={backupOpen} onClose={() => setBackupOpen(false)} />
      </>
    );
  }

  return (
    <>
      <ScrollView style={[styles.container, { backgroundColor: theme.surface }]} showsVerticalScrollIndicator={false}>
        {renderHeroStage()}
        <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
          <View style={[styles.handle, { backgroundColor: theme.border }]} />
          {controlsContent}
        </View>
      </ScrollView>
      <DataBackupModal visible={backupOpen} onClose={() => setBackupOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabletSplit: { flex: 1, flexDirection: 'row', padding: 22, gap: 22 },
  tabletLeft: { flex: 1.05 },
  tabletRight: { flex: 0.95 },
  tabletRightInner: { gap: 16, paddingBottom: 32 },
  heroStage: {
    height: 410,
    width: '100%',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  heroStageTablet: {
    flex: 1,
    height: '100%',
    borderRadius: 28,
  },
  heroTopOverlay: { paddingTop: 14 },
  childBar: { paddingHorizontal: 18, gap: 8, alignItems: 'center' },
  childPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  childDot: { width: 9, height: 9, borderRadius: 5 },
  childPillText: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  addChildBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  heroBottomOverlay: { paddingHorizontal: 22, paddingBottom: 36, gap: 5 },
  phaseChip: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, marginBottom: 4 },
  phaseChipText: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  heroTitle: { fontFamily: FONTS.display, fontSize: 30, color: '#FFFDF8', lineHeight: 35 },
  heroSub: { fontFamily: FONTS.bodySemi, fontSize: 13.5, color: 'rgba(255,253,248,0.9)' },
  sheet: {
    marginTop: -24,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 16,
  },
  handle: { width: 42, height: 5, borderRadius: 99, alignSelf: 'center', marginBottom: 2 },
  stack: { gap: 14 },
  rhythmRow: { flexDirection: 'row', gap: 10 },
  rhythmTile: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 20, gap: 7 },
  soundGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  soundCard: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 20,
    gap: 4,
  },
  soundCircle: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  soundHint: { fontFamily: FONTS.body, fontSize: 10.5 },
  aapAudioNote: { fontFamily: FONTS.body, fontSize: 11.5, lineHeight: 16, textAlign: 'center', marginTop: -6 },
  rhythmCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  rhythmLabel: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 20,
  },
  ctaText: { fontFamily: FONTS.heading, fontSize: 14.5 },
  quickRow: { flexDirection: 'row', gap: 12 },
  quickCard: { flex: 1, borderWidth: 1, borderRadius: 20, padding: 16, gap: 4 },
  quickVal: { fontFamily: FONTS.heading, fontSize: 18 },
  quickLbl: { fontFamily: FONTS.bodySemi, fontSize: 12 },
  timerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  timerLabel: { fontFamily: FONTS.bodySemi, fontSize: 12.5 },
  timerPills: { flexDirection: 'row', gap: 6 },
  timerPill: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999 },
  timerPillText: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  storyBox: { borderWidth: 1, borderRadius: 20, padding: 16, gap: 6 },
  storyBadge: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  storyTitle: { fontFamily: FONTS.display, fontSize: 19 },
  storyExcerpt: { fontFamily: FONTS.body, fontSize: 13.5, lineHeight: 20 },
  kickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
  },
  iconBadge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  plusPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  cardTitle: { fontFamily: FONTS.heading, fontSize: 15 },
  cardSub: { fontFamily: FONTS.body, fontSize: 12.5 },
  secTitle: { fontFamily: FONTS.heading, fontSize: 16, marginTop: 2 },
  bagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
  },
  checkCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  bagText: { fontFamily: FONTS.bodySemi, fontSize: 13.5, flex: 1 },
  vaxBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
  },
  vaxIconBox: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  vaxBannerKicker: { fontFamily: FONTS.bodyBold, fontSize: 10, letterSpacing: 0.4 },
  vaxBannerTitle: { fontFamily: FONTS.headingSemi, fontSize: 14.5, marginTop: 1 },
  vaxBannerSub: { fontFamily: FONTS.body, fontSize: 11.5, marginTop: 1 },
  sleepGuideCard: { borderWidth: 1, borderRadius: 20, padding: 15, gap: 6 },
  sleepGuideHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sleepHours: { fontFamily: FONTS.heading, fontSize: 14 },
  tabletHeadRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  backupPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999 },
  backupTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
});
