import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  BookImage,
  Check,
  Lock,
  Moon,
  Plus,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react-native';
import { useDekap } from '../store/DekapContext';
import { DAY_THEME, FONTS, NIGHT_THEME, STORYBOOK_ART } from '../theme/tokens';
import { ChildGender, ChildProfile, ChildStatus, TabId } from '../types/dekap';
import { getChildAgeInfo } from '../utils/age';

const EMBLEM_ANIM = require('../../assets/animations/dekap-emblem-breathe.webp');

const ACCENTS = ['#4E7861', '#D97757', '#7A6694', '#D49B35'];

type FocusId = 'mpasi' | 'play' | 'sleep' | 'journal';

interface FocusOption {
  id: FocusId;
  title: string;
  subtitle: string;
  tab: TabId;
  night?: boolean;
  iconBg: string;
  iconColor: string;
}

const FOCUS_OPTIONS: FocusOption[] = [
  {
    id: 'mpasi',
    title: 'Tumbuh & MPASI',
    subtitle: 'Kurva WHO, 100 makanan pertama, catatan makan',
    tab: 'grow',
    iconBg: DAY_THEME.primarySoft,
    iconColor: DAY_THEME.primaryText,
  },
  {
    id: 'play',
    title: 'Ide Main Tenang',
    subtitle: 'Aktivitas Montessori & sensori sesuai usia',
    tab: 'play',
    iconBg: DAY_THEME.warmSoft,
    iconColor: DAY_THEME.warm,
  },
  {
    id: 'sleep',
    title: 'Pengantar Tidur',
    subtitle: 'Suara hujan, ombak, & Mode Tidur redup',
    tab: 'play',
    night: true,
    iconBg: DAY_THEME.plumSoft,
    iconColor: DAY_THEME.plum,
  },
  {
    id: 'journal',
    title: 'Buku Kenangan',
    subtitle: 'Simpan foto & momen kecil setiap hari',
    tab: 'journal',
    iconBg: DAY_THEME.sunSoft,
    iconColor: '#A5781A',
  },
];

const BEDTIME_OPTIONS = ['19.00', '19.30', '20.30', 'Nanti'] as const;

type DraftChild = Omit<ChildProfile, 'id'>;

function FocusIcon({ id, color }: { id: FocusId; color: string }) {
  if (id === 'mpasi') return <Sprout size={20} color={color} />;
  if (id === 'play') return <Sparkles size={20} color={color} />;
  if (id === 'sleep') return <Moon size={20} color={color} />;
  return <BookImage size={20} color={color} />;
}

export function OnboardingScreen() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const { completeOnboarding, playTap, playChime, playPop } = useDekap();

  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);

  // Step 2: multi-child draft state
  const [draftChildren, setDraftChildren] = useState<DraftChild[]>([]);
  const [status, setStatus] = useState<ChildStatus>('born');
  const [gender, setGender] = useState<ChildGender>('girl');
  const [name, setName] = useState('');
  const [dateIso, setDateIso] = useState('2025-06-15');
  const [accentColor, setAccentColor] = useState(ACCENTS[0]);

  // Step 3: focus
  const [focusId, setFocusId] = useState<FocusId>('mpasi');

  // Step 4: wind-down bedtime
  const [bedtime, setBedtime] = useState<(typeof BEDTIME_OPTIONS)[number]>('19.30');

  // === Smooth Native-Driver & Color Animations ===
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const contentTranslateX = useRef(new Animated.Value(0)).current;

  // Crossfade hero scenes (morning / sunset / night)
  const morningOp = useRef(new Animated.Value(1)).current;
  const sunsetOp = useRef(new Animated.Value(0)).current;
  const nightOp = useRef(new Animated.Value(0)).current;
  const heroScale = useRef(new Animated.Value(1)).current;

  // Daylight -> Twilight smooth color transition (non-native for backgroundColor)
  const nightProgress = useRef(new Animated.Value(0)).current;

  // Morphing progress dot widths
  const dotWidths = useRef([
    new Animated.Value(24),
    new Animated.Value(8),
    new Animated.Value(8),
    new Animated.Value(8),
  ]).current;

  const isNightStep = step === 3;

  useEffect(() => {
    // 1. Crossfade gouache hero artwork + subtle breathing scale
    heroScale.setValue(1.045);
    Animated.parallel([
      Animated.timing(morningOp, {
        toValue: step === 0 || step === 1 ? 1 : 0,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(sunsetOp, {
        toValue: step === 2 ? 1 : 0,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(nightOp, {
        toValue: step === 3 ? 1 : 0,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroScale, {
        toValue: 1,
        duration: 620,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Smooth Daylight -> Night color transition
    Animated.timing(nightProgress, {
      toValue: step === 3 ? 1 : 0,
      duration: 500,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start();

    // 3. Morphing progress dots
    Animated.parallel(
      dotWidths.map((dv, idx) =>
        Animated.timing(dv, {
          toValue: idx === step ? 24 : 8,
          duration: 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        })
      )
    ).start();
  }, [step, morningOp, sunsetOp, nightOp, heroScale, nightProgress, dotWidths]);

  const animateStepChange = (nextStep: 0 | 1 | 2 | 3) => {
    const dir = nextStep > step ? 1 : -1;
    Haptics.selectionAsync().catch(() => {});
    if (nextStep === 3) playPop();
    else playTap();

    // Gentle fade-out + drift out, swap step, then glide in smoothly
    Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 0,
        duration: 150,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(contentTranslateX, {
        toValue: -16 * dir,
        duration: 150,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep(nextStep);
      contentTranslateX.setValue(24 * dir);
      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(contentTranslateX, {
          toValue: 0,
          duration: 340,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const buildCurrentDraft = (): DraftChild | null => {
    const cleanName = name.trim();
    if (!cleanName) return null;
    const fallbackDate = status === 'pregnant' ? '2027-04-01' : '2025-06-15';
    return {
      name: cleanName,
      status,
      gender: status === 'born' ? gender : undefined,
      dateIso: /^\d{4}-\d{2}-\d{2}$/.test(dateIso.trim()) ? dateIso.trim() : fallbackDate,
      accentColor,
      kickCountToday: status === 'pregnant' ? 0 : undefined,
      hospitalBagChecked: status === 'pregnant' ? [] : undefined,
    };
  };

  const handleAddAnotherChild = () => {
    const draft = buildCurrentDraft();
    if (!draft) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playChime();
    setDraftChildren((prev) => [...prev, draft]);
    setName('');
    setAccentColor(ACCENTS[(draftChildren.length + 1) % ACCENTS.length]);
  };

  const handleRemoveDraftChild = (index: number) => {
    playTap();
    setDraftChildren((prev) => prev.filter((_, i) => i !== index));
  };

  const allChildrenPreview = useMemo(() => {
    const current = buildCurrentDraft();
    return current ? [...draftChildren, current] : draftChildren;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftChildren, name, status, gender, dateIso, accentColor]);

  const handleStep2Continue = () => {
    const current = buildCurrentDraft();
    if (current) {
      setDraftChildren((prev) => [...prev, current]);
      setName('');
    }
    if (!current && draftChildren.length === 0) return;
    animateStepChange(2);
  };

  const handleUseSampleData = () => {
    completeOnboarding({
      useSampleData: true,
      initialTab: 'today',
    });
  };

  const handleFinish = () => {
    const chosenFocus = FOCUS_OPTIONS.find((f) => f.id === focusId) ?? FOCUS_OPTIONS[0];
    completeOnboarding({
      children: draftChildren.length > 0 ? draftChildren : undefined,
      useSampleData: draftChildren.length === 0,
      initialTab: chosenFocus.tab,
      startInNightMode: Boolean(chosenFocus.night),
      bedtimeHint: bedtime === 'Nanti' ? undefined : bedtime.replace('.', ':'),
    });
  };

  const familyReadyTitle = useMemo(() => {
    if (draftChildren.length === 0) return 'Ruang keluarga sudah siap';
    if (draftChildren.length === 1) return `Ruang ${draftChildren[0].name} sudah siap`;
    if (draftChildren.length === 2) {
      return `Ruang ${draftChildren[0].name} & ${draftChildren[1].name} sudah siap`;
    }
    return `Ruang ${draftChildren[0].name} & ${draftChildren.length - 1} lainnya siap`;
  }, [draftChildren]);

  // Interpolated Daylight -> Twilight colors
  const rootBg = nightProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [DAY_THEME.canvas, NIGHT_THEME.canvas],
  });
  const sheetBg = nightProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [DAY_THEME.surface, NIGHT_THEME.canvas],
  });

  const phoneHeroHeight = useMemo(() => {
    if (step === 0) return Math.min(340, Math.max(240, height * 0.39));
    if (step === 1) return 0;
    if (step === 2) return Math.min(200, Math.max(145, height * 0.22));
    return Math.min(285, Math.max(210, height * 0.32));
  }, [step, height]);

  const renderHeroLayers = (showEmblem: boolean) => (
    <View style={styles.heroInner}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: morningOp, transform: [{ scale: heroScale }] }]}>
        <Image source={STORYBOOK_ART.morning} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: sunsetOp, transform: [{ scale: heroScale }] }]}>
        <Image source={STORYBOOK_ART.sunset} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: nightOp, transform: [{ scale: heroScale }] }]}>
        <Image source={STORYBOOK_ART.night} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Animated.View>

      {showEmblem && (
        <View style={styles.emblemFloat} pointerEvents="none">
          <View style={styles.emblemMedallion}>
            <Image
              source={EMBLEM_ANIM}
              style={styles.emblemGif}
              contentFit="cover"
              autoplay
            />
          </View>
        </View>
      )}
    </View>
  );

  const renderProgressDots = () => (
    <View style={styles.dotsRow}>
      {dotWidths.map((dw, idx) => {
        const active = idx === step;
        const bg = isNightStep
          ? active
            ? NIGHT_THEME.primary
            : '#2A3558'
          : active
            ? DAY_THEME.primary
            : '#E2D9CC';
        return (
          <Animated.View
            key={idx}
            style={[styles.dot, { width: dw, backgroundColor: bg }]}
          />
        );
      })}
    </View>
  );

  const renderStepContent = () => {
    if (step === 0) {
      return (
        <View style={styles.stepBody}>
          <Text style={[styles.displayTitle, styles.centerText, { color: DAY_THEME.text }]}>
            Selamat datang di Dekap
          </Text>
          <Text style={[styles.subtitle, styles.centerText, { color: DAY_THEME.textMuted }]}>
            Tumbuh pelan, hangat, dan tenang—mengikuti ritme tiap anak.
          </Text>

          <View style={styles.pillarsList}>
            <View style={styles.pillarRow}>
              <View style={[styles.pillarIcon, { backgroundColor: DAY_THEME.primarySoft }]}>
                <Sprout size={17} color={DAY_THEME.primaryText} />
              </View>
              <Text style={styles.pillarText}>Adaptif dari hamil hingga balita</Text>
            </View>
            <View style={styles.pillarRow}>
              <View style={[styles.pillarIcon, { backgroundColor: DAY_THEME.warmSoft }]}>
                <Moon size={17} color={DAY_THEME.warm} />
              </View>
              <Text style={styles.pillarText}>Ide main tenang &amp; pengantar tidur</Text>
            </View>
            <View style={styles.pillarRow}>
              <View style={[styles.pillarIcon, { backgroundColor: DAY_THEME.sunSoft }]}>
                <Lock size={17} color="#A5781A" />
              </View>
              <Text style={styles.pillarText}>100% offline &amp; privat di perangkat ini</Text>
            </View>
          </View>

          <View style={styles.ctaGroup}>
            <Pressable
              onPress={() => animateStepChange(1)}
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: DAY_THEME.primary, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <Text style={[styles.primaryBtnTxt, { color: DAY_THEME.onPrimary }]}>
                Mulai Pelan-Pelan
              </Text>
            </Pressable>
            <Pressable onPress={handleUseSampleData} style={styles.ghostBtn}>
              <Text style={[styles.ghostBtnTxt, { color: DAY_THEME.textMuted }]}>
                Lihat dengan data contoh dulu
              </Text>
            </Pressable>
          </View>
        </View>
      );
    }

    if (step === 1) {
      const canContinue = allChildrenPreview.length > 0;
      const countLabel =
        allChildrenPreview.length > 1 ? `Lanjut (${allChildrenPreview.length} profil)` : 'Lanjut';

      return (
        <View style={styles.stepBody}>
          <Text style={[styles.displayTitle, { color: DAY_THEME.text }]}>
            Siapa yang bertumbuh?
          </Text>
          <Text style={[styles.subtitle, { color: DAY_THEME.textMuted }]}>
            Isi satu anak, atau tambahkan kakak/adik sekaligus di sini.
          </Text>

          {draftChildren.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.draftChipsRow}
            >
              {draftChildren.map((c, idx) => {
                const age = getChildAgeInfo({ ...c, id: `draft-${idx}` });
                return (
                  <View key={`${c.name}-${idx}`} style={styles.draftChip}>
                    <View style={[styles.draftAvatar, { backgroundColor: c.accentColor }]}>
                      <Text style={styles.draftAvatarTxt}>{c.name.slice(0, 1).toUpperCase()}</Text>
                    </View>
                    <Text style={styles.draftChipTxt}>
                      {c.name} · {age.shortLabel}
                    </Text>
                    <Pressable onPress={() => handleRemoveDraftChild(idx)} hitSlop={8}>
                      <X size={14} color={DAY_THEME.primaryText} />
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>
          )}

          <View style={styles.formCard}>
            <View style={styles.segmentRow}>
              {(['born', 'pregnant'] as ChildStatus[]).map((st) => {
                const active = status === st;
                return (
                  <Pressable
                    key={st}
                    onPress={() => {
                      playTap();
                      setStatus(st);
                      setDateIso(st === 'pregnant' ? '2027-04-01' : '2025-06-15');
                    }}
                    style={[
                      styles.segBtn,
                      { backgroundColor: active ? DAY_THEME.primary : DAY_THEME.soft },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segTxt,
                        { color: active ? DAY_THEME.onPrimary : DAY_THEME.textMuted },
                      ]}
                    >
                      {st === 'born' ? 'Sudah Lahir' : 'Sedang Hamil'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nama panggilan</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder={status === 'pregnant' ? 'Misal: Calon Adik' : 'Misal: Nara atau Kala'}
                placeholderTextColor={DAY_THEME.tabInactive}
                style={styles.input}
                returnKeyType="done"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                {status === 'pregnant'
                  ? 'Hari Perkiraan Lahir (YYYY-MM-DD)'
                  : 'Tanggal lahir (YYYY-MM-DD)'}
              </Text>
              <TextInput
                value={dateIso}
                onChangeText={setDateIso}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={DAY_THEME.tabInactive}
                style={styles.input}
                autoCapitalize="none"
              />
            </View>

            {status === 'born' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Jenis kelamin (kurva WHO)</Text>
                <View style={styles.segmentRow}>
                  {(['girl', 'boy'] as ChildGender[]).map((g) => {
                    const active = gender === g;
                    return (
                      <Pressable
                        key={g}
                        onPress={() => {
                          playTap();
                          setGender(g);
                        }}
                        style={[
                          styles.segBtn,
                          {
                            backgroundColor: active ? DAY_THEME.primarySoft : DAY_THEME.soft,
                            borderWidth: 1,
                            borderColor: active ? DAY_THEME.primary : 'transparent',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.segTxt,
                            { color: active ? DAY_THEME.primaryText : DAY_THEME.textMuted },
                          ]}
                        >
                          {g === 'girl' ? 'Perempuan' : 'Laki-laki'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Warna profil</Text>
              <View style={styles.colorRow}>
                {ACCENTS.map((c) => {
                  const active = accentColor === c;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => {
                        playTap();
                        setAccentColor(c);
                      }}
                      style={[
                        styles.colorDot,
                        {
                          backgroundColor: c,
                          borderColor: active ? DAY_THEME.text : 'transparent',
                        },
                      ]}
                    />
                  );
                })}
              </View>
            </View>

            <Pressable
              onPress={handleAddAnotherChild}
              disabled={!name.trim()}
              style={[styles.addAnotherBtn, { opacity: name.trim() ? 1 : 0.45 }]}
            >
              <Plus size={15} color={DAY_THEME.primary} />
              <Text style={styles.addAnotherTxt}>Simpan &amp; tambah anak lain</Text>
            </Pressable>
          </View>

          <View style={styles.ctaGroup}>
            <Pressable
              onPress={handleStep2Continue}
              disabled={!canContinue}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: DAY_THEME.primary,
                  opacity: !canContinue ? 0.45 : pressed ? 0.9 : 1,
                },
              ]}
            >
              <Text style={[styles.primaryBtnTxt, { color: DAY_THEME.onPrimary }]}>
                {countLabel}
              </Text>
            </Pressable>
            <Pressable onPress={handleUseSampleData} style={styles.ghostBtn}>
              <Text style={[styles.ghostBtnTxt, { color: DAY_THEME.textMuted }]}>
                Pakai data contoh saja
              </Text>
            </Pressable>
          </View>
        </View>
      );
    }

    if (step === 2) {
      return (
        <View style={styles.stepBody}>
          <Text style={[styles.displayTitle, { color: DAY_THEME.text }]}>
            Apa fokus utamamu hari ini?
          </Text>
          <Text style={[styles.subtitle, { color: DAY_THEME.textMuted }]}>
            Semua fitur tetap terbuka—kami bantu mulai dari yang paling dibutuhkan.
          </Text>

          <View style={styles.focusList}>
            {FOCUS_OPTIONS.map((opt) => {
              const active = focusId === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    playTap();
                    setFocusId(opt.id);
                  }}
                  style={[
                    styles.focusCard,
                    {
                      backgroundColor: active ? DAY_THEME.primarySoft : DAY_THEME.card,
                      borderColor: active ? DAY_THEME.primary : DAY_THEME.border,
                      borderWidth: active ? 1.6 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.focusIconBox,
                      { backgroundColor: active ? DAY_THEME.surface : opt.iconBg },
                    ]}
                  >
                    <FocusIcon id={opt.id} color={opt.iconColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.focusTitle}>{opt.title}</Text>
                    <Text style={styles.focusSub}>{opt.subtitle}</Text>
                  </View>
                  {active && (
                    <View style={styles.checkBadge}>
                      <Check size={14} color={DAY_THEME.onPrimary} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.ctaGroup}>
            <Pressable
              onPress={() => animateStepChange(3)}
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: DAY_THEME.primary, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <Text style={[styles.primaryBtnTxt, { color: DAY_THEME.onPrimary }]}>
                Lanjut ke Ritme Malam
              </Text>
            </Pressable>
          </View>
        </View>
      );
    }

    // Step 3 (4/4): Ritme Malam & Ruang Siap Dibuka
    return (
      <View style={styles.stepBody}>
        <View style={styles.nightReadyBadge}>
          <Text style={styles.nightReadyTxt}>{familyReadyTitle}</Text>
        </View>

        <Text style={[styles.displayTitle, { color: NIGHT_THEME.text }]}>
          Tenang di malam hari
        </Text>
        <Text style={[styles.subtitle, { color: NIGHT_THEME.textMuted }]}>
          Dekap otomatis menawarkan Mode Tidur redup tanpa silau biru. Kapan jam tenang di rumah
          dimulai?
        </Text>

        <View style={styles.nightCard}>
          <Text style={styles.nightCardLabel}>Saran otomatis Mode Tidur</Text>
          <View style={styles.bedtimeRow}>
            {BEDTIME_OPTIONS.map((t) => {
              const active = bedtime === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    playTap();
                    setBedtime(t);
                  }}
                  style={[
                    styles.bedtimeChip,
                    {
                      backgroundColor: active ? NIGHT_THEME.primary : NIGHT_THEME.soft,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.bedtimeChipTxt,
                      { color: active ? NIGHT_THEME.onPrimary : NIGHT_THEME.textMuted },
                    ]}
                  >
                    {t}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.nightCard, styles.nightPrivacyRow]}>
          <View style={styles.nightLockIcon}>
            <Lock size={17} color={NIGHT_THEME.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.nightPrivacyTitle}>Privat &amp; 100% Offline</Text>
            <Text style={styles.nightPrivacySub}>
              Profil, catatan MPASI, dan foto kenangan hanya tersimpan di perangkat ini.
            </Text>
          </View>
        </View>

        <View style={styles.ctaGroup}>
          <Pressable
            onPress={handleFinish}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: NIGHT_THEME.primary, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <Text style={[styles.primaryBtnTxt, { color: NIGHT_THEME.onPrimary }]}>
              Masuk ke Dekap
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <Animated.View style={[styles.root, { backgroundColor: rootBg }]}>
      <StatusBar style={isNightStep ? 'light' : 'dark'} />
      <SafeAreaView
        edges={isTablet ? ['top', 'bottom'] : step === 1 ? ['top', 'bottom'] : ['bottom']}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          {isTablet ? (
            <View style={styles.tabletSplit}>
              <View style={styles.tabletHeroCol}>{renderHeroLayers(step === 0 || step === 1)}</View>
              <View style={styles.tabletContentCol}>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.tabletScroll}
                >
                  <View style={styles.topActionRow}>
                    {step > 0 ? (
                      <Pressable
                        onPress={() => animateStepChange((step - 1) as 0 | 1 | 2)}
                        style={[
                          styles.backBtn,
                          { backgroundColor: isNightStep ? NIGHT_THEME.soft : DAY_THEME.soft },
                        ]}
                      >
                        <ArrowLeft
                          size={18}
                          color={isNightStep ? NIGHT_THEME.text : DAY_THEME.text}
                        />
                      </Pressable>
                    ) : (
                      <View style={{ width: 38 }} />
                    )}
                    {renderProgressDots()}
                    <View style={{ width: 38 }} />
                  </View>

                  <Animated.View
                    style={{
                      opacity: contentOpacity,
                      transform: [{ translateX: contentTranslateX }],
                    }}
                  >
                    {renderStepContent()}
                  </Animated.View>
                </ScrollView>
              </View>
            </View>
          ) : (
            <View style={styles.phoneWrap}>
              {phoneHeroHeight > 0 && (
                <View style={[styles.phoneHero, { height: phoneHeroHeight }]}>
                  {renderHeroLayers(step === 0)}
                  {step === 0 && (
                    <Pressable onPress={handleUseSampleData} style={styles.skipFloatingPill}>
                      <Text style={styles.skipFloatingTxt}>Data contoh</Text>
                    </Pressable>
                  )}
                  {step > 0 && (
                    <Pressable
                      onPress={() => animateStepChange((step - 1) as 0 | 1 | 2)}
                      style={[
                        styles.backFloatingBtn,
                        {
                          backgroundColor: isNightStep
                            ? 'rgba(21,25,41,0.72)'
                            : 'rgba(255,253,248,0.86)',
                        },
                      ]}
                    >
                      <ArrowLeft
                        size={18}
                        color={isNightStep ? NIGHT_THEME.text : DAY_THEME.text}
                      />
                    </Pressable>
                  )}
                </View>
              )}

              <Animated.View
                style={[
                  styles.phoneSheet,
                  phoneHeroHeight > 0 && styles.phoneSheetOverlap,
                  { backgroundColor: step === 1 ? DAY_THEME.canvas : sheetBg },
                ]}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.phoneScroll}
                >
                  {step === 1 ? (
                    <View style={styles.topActionRow}>
                      <Pressable
                        onPress={() => animateStepChange(0)}
                        style={[styles.backBtn, { backgroundColor: DAY_THEME.soft }]}
                      >
                        <ArrowLeft size={18} color={DAY_THEME.text} />
                      </Pressable>
                      {renderProgressDots()}
                      <View style={{ width: 38 }} />
                    </View>
                  ) : (
                    <View style={styles.dotsCenterWrap}>{renderProgressDots()}</View>
                  )}

                  <Animated.View
                    style={{
                      opacity: contentOpacity,
                      transform: [{ translateX: contentTranslateX }],
                    }}
                  >
                    {renderStepContent()}
                  </Animated.View>
                </ScrollView>
              </Animated.View>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  phoneWrap: { flex: 1 },
  phoneHero: { width: '100%', overflow: 'hidden', position: 'relative' },
  heroInner: { flex: 1, position: 'relative' },
  emblemFloat: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 42,
    alignItems: 'center',
  },
  emblemMedallion: {
    width: 82,
    height: 82,
    borderRadius: 41,
    overflow: 'hidden',
    backgroundColor: '#FAF5EC',
    shadowColor: '#2D231E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 6,
  },
  emblemGif: { width: 82, height: 82 },
  skipFloatingPill: {
    position: 'absolute',
    top: 52,
    right: 20,
    backgroundColor: 'rgba(255,253,248,0.88)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  skipFloatingTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
    color: DAY_THEME.textMuted,
  },
  backFloatingBtn: {
    position: 'absolute',
    top: 52,
    left: 20,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneSheet: { flex: 1 },
  phoneSheetOverlap: {
    marginTop: -28,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  phoneScroll: {
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 14,
  },
  tabletSplit: {
    flex: 1,
    flexDirection: 'row',
    padding: 16,
    gap: 20,
  },
  tabletHeroCol: {
    flex: 5,
    borderRadius: 28,
    overflow: 'hidden',
  },
  tabletContentCol: {
    flex: 6,
    justifyContent: 'center',
  },
  tabletScroll: {
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 14,
  },
  topActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsCenterWrap: {
    alignItems: 'center',
    marginBottom: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 7,
    borderRadius: 999,
  },
  stepBody: {
    gap: 12,
  },
  displayTitle: {
    fontFamily: FONTS.display,
    fontSize: 26,
    lineHeight: 33,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 21,
  },
  centerText: {
    textAlign: 'center',
  },
  pillarsList: {
    gap: 9,
    marginTop: 4,
  },
  pillarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: DAY_THEME.canvas,
    borderWidth: 1,
    borderColor: DAY_THEME.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pillarIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13.5,
    color: DAY_THEME.text,
    flex: 1,
  },
  draftChipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  draftChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: DAY_THEME.primarySoft,
    borderWidth: 1,
    borderColor: DAY_THEME.primary,
    borderRadius: 999,
    paddingLeft: 6,
    paddingRight: 10,
    paddingVertical: 5,
  },
  draftAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  draftAvatarTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    color: DAY_THEME.onPrimary,
  },
  draftChipTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
    color: DAY_THEME.primaryText,
  },
  formCard: {
    backgroundColor: DAY_THEME.surface,
    borderWidth: 1,
    borderColor: DAY_THEME.border,
    borderRadius: 24,
    padding: 16,
    gap: 12,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
    color: DAY_THEME.textMuted,
  },
  input: {
    backgroundColor: DAY_THEME.card,
    borderWidth: 1,
    borderColor: DAY_THEME.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.bodySemi,
    fontSize: 14.5,
    color: DAY_THEME.text,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 2,
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2.5,
  },
  addAnotherBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    marginTop: 2,
  },
  addAnotherTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13,
    color: DAY_THEME.primary,
  },
  focusList: {
    gap: 10,
    marginTop: 4,
  },
  focusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    padding: 13,
  },
  focusIconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusTitle: {
    fontFamily: FONTS.headingSemi,
    fontSize: 14.5,
    color: DAY_THEME.text,
  },
  focusSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: DAY_THEME.textMuted,
    marginTop: 1,
  },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: DAY_THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nightReadyBadge: {
    alignSelf: 'flex-start',
    backgroundColor: NIGHT_THEME.soft,
    borderWidth: 1,
    borderColor: NIGHT_THEME.border,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
  },
  nightReadyTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
    color: NIGHT_THEME.primary,
  },
  nightCard: {
    backgroundColor: NIGHT_THEME.card,
    borderWidth: 1,
    borderColor: NIGHT_THEME.border,
    borderRadius: 20,
    padding: 15,
    gap: 10,
  },
  nightCardLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12.5,
    color: NIGHT_THEME.textMuted,
  },
  bedtimeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  bedtimeChip: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  bedtimeChipTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13,
  },
  nightPrivacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nightLockIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: NIGHT_THEME.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nightPrivacyTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13.5,
    color: NIGHT_THEME.primary,
  },
  nightPrivacySub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: NIGHT_THEME.textMuted,
    marginTop: 2,
    lineHeight: 17,
  },
  ctaGroup: {
    gap: 6,
    marginTop: 8,
  },
  primaryBtn: {
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnTxt: {
    fontFamily: FONTS.headingSemi,
    fontSize: 15,
  },
  ghostBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  ghostBtnTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13.5,
  },
});
