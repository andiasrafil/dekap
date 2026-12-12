import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { AlertTriangle, BookOpen, Check, ChevronDown, ChevronUp, Plus, Search, Trash2, TrendingUp, X } from 'lucide-react-native';
import { useDekap } from '../store/DekapContext';
import { FIRST_FOODS, MILESTONES } from '../data/catalog';
import { FONTS } from '../theme/tokens';
import { getChildAgeInfo } from '../utils/age';
import { FoodCategory, FoodReaction } from '../types/dekap';
import { BottomSheet } from '../components/BottomSheet';
import { DateQuickInput } from '../components/DateQuickInput';
import { GrowthCurveChart } from '../components/GrowthCurveChart';
import { FoodIllustration } from '../components/FoodIllustration';
import { FoodJournalSection } from '../components/FoodJournalSection';
import { VaccineSection } from '../components/VaccineSection';
import { AdultPredictionCard } from '../components/AdultPredictionCard';
import { evaluateIdaiKbm, evaluateWhoStatus, getAgeInMonths } from '../data/whoGrowth';
import {
  IDAI_KPSP_BRACKETS,
  getIdaiMpasiGuideForAge,
  getKpspBracketForAge,
} from '../data/idaiGuidance';

type GrowSubTab = 'growth' | 'vaccines' | 'foods' | 'journal';
type FoodStatusFilter = 'all' | 'untried' | 'liked' | 'allergy';

const FOOD_CATEGORIES: ('Semua' | FoodCategory)[] = [
  'Semua',
  'Buah',
  'Sayur',
  'Protein',
  'Karbo',
  'Dairy & Lemak',
  'Bumbu & Lainnya',
];

export function GrowScreen() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const {
    activeChild,
    theme,
    growSubTab,
    setGrowSubTab,
    foodStatus,
    cycleFoodReaction,
    growthLogs,
    addGrowthLog,
    deleteGrowthLog,
    completedMilestones,
    toggleMilestone,
    foodJournal,
  } = useDekap();

  const age = getChildAgeInfo(activeChild);
  const gender = activeChild.gender ?? 'girl';
  const isPregnant = activeChild.status === 'pregnant';

  const subTab = growSubTab;
  const setSubTab = setGrowSubTab;
  const [tabletLeftTab, setTabletLeftTab] = useState<'foods' | 'vaccines' | 'journal'>('foods');
  const [selectedKpspId, setSelectedKpspId] = useState<string | null>(null);
  const [redFlagsOpen, setRedFlagsOpen] = useState(false);
  const [mpasiGuideOpen, setMpasiGuideOpen] = useState(true);

  // Food filters
  const [foodSearch, setFoodSearch] = useState('');
  const [foodCategory, setFoodCategory] = useState<'Semua' | FoodCategory>('Semua');
  const [foodStatusFilter, setFoodStatusFilter] = useState<FoodStatusFilter>('all');

  // Growth modal form
  const [growthModal, setGrowthModal] = useState(false);
  const [measureDate, setMeasureDate] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [headCm, setHeadCm] = useState('');

  const childFoods = foodStatus[activeChild.id] ?? {};
  const triedCount = Object.keys(childFoods).length;
  const likedCount = Object.values(childFoods).filter((r) => r === 'liked').length;
  const allergyCount = Object.values(childFoods).filter((r) => r === 'allergy').length;

  const childGrowth = useMemo(
    () =>
      growthLogs
        .filter((g) => g.childId === activeChild.id)
        .sort((a, b) => b.dateIso.localeCompare(a.dateIso)),
    [growthLogs, activeChild.id]
  );
  const latest = childGrowth[0];

  const latestWeightStatus = useMemo(() => {
    if (!latest || isPregnant) return null;
    const m = getAgeInMonths(activeChild.dateIso, latest.dateIso);
    return evaluateWhoStatus('weight', gender, m, latest.weightKg);
  }, [latest, isPregnant, activeChild.dateIso, gender]);

  const kbmInsight = useMemo(() => {
    if (isPregnant || childGrowth.length < 2) return null;
    return evaluateIdaiKbm(childGrowth, activeChild.dateIso);
  }, [isPregnant, childGrowth, activeChild.dateIso]);

  const defaultKpspBracket = useMemo(
    () => getKpspBracketForAge(Math.max(0, age.months)),
    [age.months]
  );

  const activeKpspBracket = useMemo(() => {
    if (!selectedKpspId) return defaultKpspBracket;
    return IDAI_KPSP_BRACKETS.find((b) => b.id === selectedKpspId) ?? defaultKpspBracket;
  }, [selectedKpspId, defaultKpspBracket]);

  const mpasiGuide = useMemo(
    () => getIdaiMpasiGuideForAge(Math.max(0, age.months)),
    [age.months]
  );

  const pregnancyMilestones = useMemo(
    () => MILESTONES.filter((m) => m.phase === 'pregnancy'),
    []
  );
  const doneSet = new Set(completedMilestones[activeChild.id] ?? []);
  const activeMilestoneTotal = isPregnant
    ? pregnancyMilestones.length
    : activeKpspBracket.milestones.length;
  const doneMilestoneCount = isPregnant
    ? pregnancyMilestones.filter((m) => doneSet.has(m.id)).length
    : activeKpspBracket.milestones.filter((m) => doneSet.has(m.id)).length;

  const childJournalCount = useMemo(
    () => foodJournal.filter((e) => e.childId === activeChild.id).length,
    [foodJournal, activeChild.id]
  );

  const filteredFoods = useMemo(() => {
    const q = foodSearch.trim().toLowerCase();
    return FIRST_FOODS.filter((f) => {
      if (foodCategory !== 'Semua' && f.category !== foodCategory) return false;
      if (q && !f.name.toLowerCase().includes(q)) return false;
      const reaction = childFoods[f.id];
      if (foodStatusFilter === 'untried' && reaction) return false;
      if (foodStatusFilter === 'liked' && reaction !== 'liked') return false;
      if (foodStatusFilter === 'allergy' && reaction !== 'allergy') return false;
      return true;
    });
  }, [foodSearch, foodCategory, foodStatusFilter, childFoods]);

  const openGrowthModal = () => {
    setMeasureDate(new Date().toISOString().slice(0, 10));
    setWeight(latest ? String(latest.weightKg) : '8.0');
    setHeight(latest ? String(latest.heightCm) : '70');
    setHeadCm(latest?.headCm ? String(latest.headCm) : '');
    setGrowthModal(true);
  };

  const saveGrowth = () => {
    const w = parseFloat(weight.replace(',', '.'));
    const h = parseFloat(height.replace(',', '.'));
    const hc = headCm.trim() ? parseFloat(headCm.replace(',', '.')) : undefined;
    if (!Number.isFinite(w) || !Number.isFinite(h)) return;
    addGrowthLog({
      childId: activeChild.id,
      dateIso: /^\d{4}-\d{2}-\d{2}$/.test(measureDate)
        ? measureDate
        : new Date().toISOString().slice(0, 10),
      weightKg: w,
      heightCm: h,
      headCm: hc !== undefined && Number.isFinite(hc) ? hc : undefined,
    });
    setGrowthModal(false);
  };

  const reactionMeta = (reaction?: FoodReaction) => {
    if (reaction === 'liked') {
      return { label: 'Suka', border: '#4E7861', bg: theme.isNight ? '#21342C' : '#F3F9F5' };
    }
    if (reaction === 'neutral') {
      return { label: 'Biasa', border: '#D4A037', bg: theme.isNight ? '#332D22' : '#FDF8EC' };
    }
    if (reaction === 'allergy') {
      return { label: 'Alergi', border: '#D96857', bg: theme.isNight ? '#3B2323' : '#FDF0EE' };
    }
    return { label: '', border: theme.border, bg: theme.card };
  };

  const renderGrowthAndMilestones = () => (
    <View style={styles.col}>
      <View style={styles.secRow}>
        <Text style={[styles.secTitle, { color: theme.text }]}>Kurva Tumbuh WHO</Text>
        {!isPregnant && (
          <Pressable
            onPress={openGrowthModal}
            style={[styles.addMini, { backgroundColor: theme.primary }]}
          >
            <Plus size={14} color={theme.onPrimary} />
            <Text style={[styles.addMiniTxt, { color: theme.onPrimary }]}>Catat</Text>
          </Pressable>
        )}
      </View>

      {isPregnant ? (
        <View style={[styles.pregBanner, { backgroundColor: theme.plumSoft, borderColor: theme.border }]}>
          <Text style={[styles.pregTitle, { color: theme.plum }]}>
            Fase Kehamilan · {age.phaseLabel}
          </Text>
          <Text style={[styles.pregSub, { color: theme.textMuted }]}>
            Kurva tumbuh WHO & 100 Makanan Pertama akan otomatis aktif setelah si kecil lahir. Kamu tetap bisa pantau checklist milestone kehamilan di bawah.
          </Text>
        </View>
      ) : (
        <>
          <GrowthCurveChart
            birthIso={activeChild.dateIso}
            gender={gender}
            childName={activeChild.name}
            entries={childGrowth}
            theme={theme}
          />

          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.statVal, { color: theme.text }]}>
                {latest ? `${latest.weightKg} kg` : '—'}
              </Text>
              <Text
                style={[
                  styles.statLbl,
                  {
                    color:
                      latestWeightStatus?.tone === 'warn' ? theme.warm : theme.primary,
                  },
                ]}
              >
                {latestWeightStatus ? latestWeightStatus.label : 'Berat Badan'}
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.statVal, { color: theme.text }]}>
                {latest ? `${latest.heightCm} cm` : '—'}
              </Text>
              <Text style={[styles.statLbl, { color: theme.textMuted }]}>Tinggi</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.statVal, { color: theme.text }]}>
                {latest?.headCm ? `${latest.headCm} cm` : '—'}
              </Text>
              <Text style={[styles.statLbl, { color: theme.textMuted }]}>L. Kepala</Text>
            </View>
          </View>

          {/* IDAI KBM (Kenaikan Berat Badan Minimal) Insight */}
          {kbmInsight && (
            <View
              style={[
                styles.kbmCard,
                {
                  backgroundColor: kbmInsight.meetsTarget ? theme.primarySoft : theme.warmSoft,
                  borderColor: theme.border,
                },
              ]}
            >
              <TrendingUp
                size={16}
                color={kbmInsight.meetsTarget ? theme.primaryText : theme.warm}
              />
              <Text
                style={[
                  styles.kbmTxt,
                  { color: kbmInsight.meetsTarget ? theme.primaryText : theme.text },
                ]}
              >
                {kbmInsight.summary}
              </Text>
            </View>
          )}

          {/* Potensi Tinggi & Berat Dewasa (TPG IDAI) */}
          <AdultPredictionCard
            childName={activeChild.name}
            gender={gender}
            latestHeightCm={latest?.heightCm}
            latestAgeMonths={
              latest ? getAgeInMonths(activeChild.dateIso, latest.dateIso) : undefined
            }
          />

          {childGrowth.length > 0 && (
            <View style={[styles.historyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.historyTitle, { color: theme.text }]}>Riwayat Ukur Terakhir</Text>
              {childGrowth.slice(0, 5).map((g, idx) => (
                <View
                  key={g.id}
                  style={[
                    styles.historyRow,
                    idx > 0 && { borderTopWidth: 1, borderTopColor: theme.border },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.historyDate, { color: theme.text }]}>{g.dateIso}</Text>
                    <Text style={[styles.historyMeta, { color: theme.textMuted }]}>
                      {g.weightKg} kg · {g.heightCm} cm{g.headCm ? ` · LK ${g.headCm} cm` : ''}
                    </Text>
                  </View>
                  <Pressable onPress={() => deleteGrowthLog(g.id)} hitSlop={10}>
                    <Trash2 size={14} color={theme.tabInactive} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </>
      )}

      {/* Milestones (KPSP IDAI + Red Flags for born children) */}
      <View style={[styles.secRow, { marginTop: 6 }]}>
        <Text style={[styles.secTitle, { color: theme.text }]}>
          {isPregnant
            ? `Milestone · ${age.phaseLabel}`
            : `Skrining KPSP IDAI · ${activeKpspBracket.label}`}
        </Text>
        <View style={[styles.countPill, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.countTxt, { color: theme.primaryText }]}>
            {doneMilestoneCount} / {activeMilestoneTotal}
          </Text>
        </View>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: theme.soft }]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: theme.primary,
              width: `${activeMilestoneTotal ? (doneMilestoneCount / activeMilestoneTotal) * 100 : 0}%`,
            },
          ]}
        />
      </View>

      {!isPregnant && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {IDAI_KPSP_BRACKETS.map((br) => {
            const active = activeKpspBracket.id === br.id;
            const isCurrentAge = defaultKpspBracket.id === br.id;
            return (
              <Pressable
                key={br.id}
                onPress={() => setSelectedKpspId(br.id)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? theme.primary : theme.card,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterTxt,
                    { color: active ? theme.onPrimary : theme.textMuted },
                  ]}
                >
                  {br.label}
                  {isCurrentAge ? ' •' : ''}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {isPregnant
        ? pregnancyMilestones.map((m) => {
            const done = doneSet.has(m.id);
            return (
              <Pressable
                key={m.id}
                onPress={() => toggleMilestone(activeChild.id, m.id)}
                style={[styles.mileCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <View
                  style={[
                    styles.checkDot,
                    {
                      backgroundColor: done ? theme.primary : 'transparent',
                      borderColor: done ? theme.primary : theme.border,
                    },
                  ]}
                >
                  {done && <Check size={14} color={theme.onPrimary} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.mileTitle, { color: theme.text }]}>{m.title}</Text>
                  <Text style={[styles.mileSub, { color: theme.textMuted }]}>{m.ageHint}</Text>
                </View>
              </Pressable>
            );
          })
        : activeKpspBracket.milestones.map((m) => {
            const done = doneSet.has(m.id);
            return (
              <Pressable
                key={m.id}
                onPress={() => toggleMilestone(activeChild.id, m.id)}
                style={[styles.mileCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <View
                  style={[
                    styles.checkDot,
                    {
                      backgroundColor: done ? theme.primary : 'transparent',
                      borderColor: done ? theme.primary : theme.border,
                    },
                  ]}
                >
                  {done && <Check size={14} color={theme.onPrimary} />}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.domainBadge, { color: theme.primary }]}>{m.domain}</Text>
                  <Text style={[styles.mileTitle, { color: theme.text }]}>{m.title}</Text>
                </View>
              </Pressable>
            );
          })}

      {!isPregnant && (
        <View
          style={[
            styles.redFlagBox,
            {
              backgroundColor: theme.isNight ? '#312126' : '#FDF2F0',
              borderColor: theme.isNight ? '#523037' : '#F3CFC8',
            },
          ]}
        >
          <Pressable
            onPress={() => setRedFlagsOpen((o) => !o)}
            style={styles.redFlagHead}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 }}>
              <AlertTriangle size={15} color="#D96857" />
              <Text style={[styles.redFlagTitle, { color: theme.isNight ? '#F6B5AA' : '#9E3E31' }]}>
                Red Flags IDAI ({activeKpspBracket.label})
              </Text>
            </View>
            {redFlagsOpen ? (
              <ChevronUp size={16} color="#D96857" />
            ) : (
              <ChevronDown size={16} color="#D96857" />
            )}
          </Pressable>
          {redFlagsOpen && (
            <View style={{ gap: 6, marginTop: 4 }}>
              {activeKpspBracket.redFlags.map((rf, i) => (
                <Text
                  key={i}
                  style={[
                    styles.redFlagItem,
                    { color: theme.isNight ? '#F2D0CA' : '#7D352B' },
                  ]}
                >
                  • {rf}
                </Text>
              ))}
              <Text style={[styles.redFlagFoot, { color: theme.textMuted }]}>
                Bila menemukan tanda di atas, jadwalkan konsultasi dini ke dokter anak (DSA).
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );

  const renderFoods = () => (
    <View style={styles.col}>
      {/* IDAI MPASI Texture, Portion & Feeding Rules Guide */}
      {!isPregnant && (
        <View style={[styles.guideCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Pressable
            onPress={() => setMpasiGuideOpen((o) => !o)}
            style={styles.guideHead}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
              <View style={[styles.guideIcon, { backgroundColor: theme.primarySoft }]}>
                <BookOpen size={14} color={theme.primaryText} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.guideKicker, { color: theme.primary }]}>PANDUAN MPASI IDAI</Text>
                <Text style={[styles.guideTitle, { color: theme.text }]}>{mpasiGuide.ageLabel}</Text>
              </View>
            </View>
            {mpasiGuideOpen ? (
              <ChevronUp size={16} color={theme.textMuted} />
            ) : (
              <ChevronDown size={16} color={theme.textMuted} />
            )}
          </Pressable>

          {mpasiGuideOpen && (
            <View style={styles.guideBody}>
              <View style={styles.guideRow}>
                <Text style={[styles.guideLbl, { color: theme.textMuted }]}>Tekstur</Text>
                <Text style={[styles.guideVal, { color: theme.text }]}>{mpasiGuide.texture}</Text>
              </View>
              <View style={styles.guideRow}>
                <Text style={[styles.guideLbl, { color: theme.textMuted }]}>Frekuensi</Text>
                <Text style={[styles.guideVal, { color: theme.text }]}>{mpasiGuide.frequency}</Text>
              </View>
              <View style={styles.guideRow}>
                <Text style={[styles.guideLbl, { color: theme.textMuted }]}>Porsi</Text>
                <Text style={[styles.guideVal, { color: theme.text }]}>{mpasiGuide.portion}</Text>
              </View>
              <View style={[styles.rulesBox, { backgroundColor: theme.soft }]}>
                <Text style={[styles.rulesTitle, { color: theme.text }]}>Feeding Rules IDAI</Text>
                {mpasiGuide.feedingRules.map((rule, i) => (
                  <Text key={i} style={[styles.ruleItem, { color: theme.textMuted }]}>
                    • {rule}
                  </Text>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      <View style={styles.secRow}>
        <Text style={[styles.secTitle, { color: theme.text }]}>100 Makanan Pertama</Text>
        <View style={[styles.countPill, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.countTxt, { color: theme.primaryText }]}>
            {triedCount} / {FIRST_FOODS.length}
          </Text>
        </View>
      </View>

      {/* Progress bar & stats */}
      <View style={[styles.progressTrack, { backgroundColor: theme.soft }]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: theme.primary,
              width: `${Math.min(100, (triedCount / FIRST_FOODS.length) * 100)}%`,
            },
          ]}
        />
      </View>

      <View style={styles.foodStatsRow}>
        <Text style={[styles.hint, { color: theme.textMuted }]}>
          Tap bahan: Suka ({likedCount}) · Alergi ({allergyCount}) · Tanda ! = alergen umum
        </Text>
      </View>

      {/* Search bar */}
      <View style={[styles.searchBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Search size={15} color={theme.textMuted} />
        <TextInput
          value={foodSearch}
          onChangeText={setFoodSearch}
          placeholder="Cari dari 100 bahan MPASI..."
          placeholderTextColor={theme.tabInactive}
          style={[styles.searchInput, { color: theme.text }]}
        />
        {foodSearch.length > 0 && (
          <Pressable onPress={() => setFoodSearch('')} hitSlop={8}>
            <X size={15} color={theme.textMuted} />
          </Pressable>
        )}
      </View>

      {/* Category pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {FOOD_CATEGORIES.map((cat) => {
          const active = foodCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setFoodCategory(cat)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active ? theme.primary : theme.card,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterTxt,
                  { color: active ? theme.onPrimary : theme.textMuted },
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Status quick filter */}
      <View style={styles.statusFilterRow}>
        {(
          [
            { id: 'all', label: `Semua (${filteredFoods.length})` },
            { id: 'untried', label: 'Belum dicoba' },
            { id: 'liked', label: 'Suka' },
            { id: 'allergy', label: 'Alergi' },
          ] as { id: FoodStatusFilter; label: string }[]
        ).map((st) => {
          const active = foodStatusFilter === st.id;
          return (
            <Pressable
              key={st.id}
              onPress={() => setFoodStatusFilter(st.id)}
              style={[
                styles.miniFilterPill,
                {
                  backgroundColor: active ? theme.primarySoft : theme.soft,
                },
              ]}
            >
              <Text
                style={[
                  styles.miniFilterTxt,
                  { color: active ? theme.primaryText : theme.textMuted },
                ]}
              >
                {st.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Illustrated 100 Foods Grid */}
      {filteredFoods.length === 0 ? (
        <View style={[styles.emptyFood, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.emptyFoodTxt, { color: theme.textMuted }]}>
            Tidak ada bahan yang cocok dengan filter ini.
          </Text>
        </View>
      ) : (
        <View style={styles.foodGrid}>
          {filteredFoods.map((f) => {
            const reaction = childFoods[f.id];
            const meta = reactionMeta(reaction);
            return (
              <Pressable
                key={f.id}
                onPress={() => cycleFoodReaction(activeChild.id, f.id)}
                style={[
                  styles.foodTile,
                  {
                    backgroundColor: meta.bg,
                    borderColor: meta.border,
                    borderWidth: reaction ? 1.8 : 1,
                  },
                ]}
              >
                <FoodIllustration
                  emoji={f.emoji}
                  color={f.color}
                  tried={!!reaction}
                  allergen={f.allergen}
                  size={44}
                />
                <Text style={[styles.foodName, { color: theme.text }]} numberOfLines={1}>
                  {f.name}
                </Text>
                {meta.label ? (
                  <Text style={[styles.foodStatus, { color: meta.border }]}>{meta.label}</Text>
                ) : (
                  <Text style={[styles.foodCatMini, { color: theme.tabInactive }]} numberOfLines={1}>
                    {f.category}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.canvas }]}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageHead}>
        <Text style={[styles.pageTitle, { color: theme.text }]}>Tumbuh & MPASI</Text>
        <View style={[styles.countPill, { backgroundColor: theme.soft }]}>
          <Text style={[styles.countTxt, { color: theme.text }]}>
            {activeChild.name} · {age.shortLabel}
          </Text>
        </View>
      </View>

      {isTablet ? (
        <View style={styles.tabletSplit}>
          <View style={{ flex: 1.15, gap: 14 }}>
            <View style={[styles.subTabBar, { backgroundColor: theme.soft }]}>
              {(
                [
                  { id: 'foods', label: `100 Makanan` },
                  { id: 'vaccines', label: `Vaksin IDAI` },
                  { id: 'journal', label: `Alergi (${childJournalCount})` },
                ] as const
              ).map((t) => {
                const active = tabletLeftTab === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => setTabletLeftTab(t.id)}
                    style={[
                      styles.subTabBtn,
                      active && { backgroundColor: theme.card },
                    ]}
                  >
                    <Text
                      style={[
                        styles.subTabTxt,
                        { color: active ? theme.text : theme.textMuted },
                      ]}
                    >
                      {t.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {tabletLeftTab === 'foods' && renderFoods()}
            {tabletLeftTab === 'vaccines' && <VaccineSection />}
            {tabletLeftTab === 'journal' && <FoodJournalSection />}
          </View>
          <View style={{ flex: 0.95 }}>{renderGrowthAndMilestones()}</View>
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          {/* Clean segmented switcher for phone */}
          <View style={[styles.subTabBar, { backgroundColor: theme.soft }]}>
            {(
              [
                { id: 'growth', label: 'Kurva' },
                { id: 'vaccines', label: 'Vaksin' },
                { id: 'foods', label: 'MPASI' },
                { id: 'journal', label: 'Alergi' },
              ] as { id: GrowSubTab; label: string }[]
            ).map((t) => {
              const active = subTab === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => setSubTab(t.id)}
                  style={[
                    styles.subTabBtn,
                    active && { backgroundColor: theme.card },
                  ]}
                >
                  <Text
                    style={[
                      styles.subTabTxt,
                      { color: active ? theme.text : theme.textMuted },
                    ]}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {subTab === 'growth' && renderGrowthAndMilestones()}
          {subTab === 'vaccines' && <VaccineSection />}
          {subTab === 'foods' && renderFoods()}
          {subTab === 'journal' && <FoodJournalSection />}
        </View>
      )}

      {/* Catat Tumbuh BottomSheet */}
      <BottomSheet visible={growthModal} onClose={() => setGrowthModal(false)}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sheetBody}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.secRow}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Catat Tumbuh {activeChild.name}
            </Text>
            <Pressable
              onPress={() => setGrowthModal(false)}
              style={[styles.closeBtn, { backgroundColor: theme.soft }]}
            >
              <X size={18} color={theme.text} />
            </Pressable>
          </View>

          <DateQuickInput
            label="Tanggal Ukur (YYYY-MM-DD)"
            value={measureDate}
            onChange={setMeasureDate}
            showMonthShortcut
          />

          <View style={styles.inputRow2}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[styles.label, { color: theme.textMuted }]}>Berat Badan (kg)</Text>
              <TextInput
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
                placeholder="8.5"
                placeholderTextColor={theme.tabInactive}
                style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
              />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[styles.label, { color: theme.textMuted }]}>Tinggi Badan (cm)</Text>
              <TextInput
                value={height}
                onChangeText={setHeight}
                keyboardType="decimal-pad"
                placeholder="71"
                placeholderTextColor={theme.tabInactive}
                style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
              />
            </View>
          </View>

          <Text style={[styles.label, { color: theme.textMuted }]}>Lingkar Kepala (cm, opsional)</Text>
          <TextInput
            value={headCm}
            onChangeText={setHeadCm}
            keyboardType="decimal-pad"
            placeholder="44.2"
            placeholderTextColor={theme.tabInactive}
            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          />

          <Pressable onPress={saveGrowth} style={[styles.saveBtn, { backgroundColor: theme.primary }]}>
            <Text style={[styles.saveTxt, { color: theme.onPrimary }]}>Simpan Data Tumbuh</Text>
          </Pressable>
        </ScrollView>
      </BottomSheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: 20, gap: 16, paddingBottom: 40 },
  pageHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { fontFamily: FONTS.display, fontSize: 28 },
  tabletSplit: { flexDirection: 'row', gap: 24, alignItems: 'flex-start' },
  subTabBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
    gap: 4,
  },
  subTabBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  subTabTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12.5,
  },
  col: { gap: 12 },
  secRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  secTitle: { fontFamily: FONTS.heading, fontSize: 17 },
  countPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  countTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  addMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
  },
  addMiniTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  pregBanner: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 6,
  },
  pregTitle: { fontFamily: FONTS.headingSemi, fontSize: 14 },
  pregSub: { fontFamily: FONTS.body, fontSize: 12.5, lineHeight: 18 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, borderWidth: 1, borderRadius: 18, padding: 13, gap: 3 },
  statVal: { fontFamily: FONTS.heading, fontSize: 18 },
  statLbl: { fontFamily: FONTS.bodyBold, fontSize: 11 },
  historyBox: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    gap: 8,
  },
  historyTitle: { fontFamily: FONTS.headingSemi, fontSize: 13.5 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
  },
  historyDate: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  historyMeta: { fontFamily: FONTS.body, fontSize: 12 },
  progressTrack: { height: 7, borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  mileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
  },
  checkDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mileTitle: { fontFamily: FONTS.headingSemi, fontSize: 14 },
  mileSub: { fontFamily: FONTS.body, fontSize: 12 },
  foodStatsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hint: { fontFamily: FONTS.body, fontSize: 12 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.bodySemi,
    fontSize: 13.5,
    padding: 0,
  },
  filterRow: { gap: 8, paddingVertical: 2 },
  filterPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  filterTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  statusFilterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  miniFilterPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  miniFilterTxt: { fontFamily: FONTS.bodyBold, fontSize: 11 },
  emptyFood: { borderWidth: 1, borderRadius: 18, padding: 20, alignItems: 'center' },
  emptyFoodTxt: { fontFamily: FONTS.bodySemi, fontSize: 13 },
  foodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  foodTile: {
    width: '23.2%',
    minWidth: 74,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    gap: 5,
  },
  foodName: { fontFamily: FONTS.bodyBold, fontSize: 11, textAlign: 'center' },
  foodStatus: { fontFamily: FONTS.bodyBold, fontSize: 10 },
  foodCatMini: { fontFamily: FONTS.bodySemi, fontSize: 9.5 },
  sheetBody: { gap: 10, paddingBottom: 10 },
  modalTitle: { fontFamily: FONTS.display, fontSize: 22 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: FONTS.bodySemi, fontSize: 12.5 },
  inputRow2: { flexDirection: 'row', gap: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
  },
  saveBtn: { marginTop: 8, paddingVertical: 15, borderRadius: 18, alignItems: 'center' },
  saveTxt: { fontFamily: FONTS.heading, fontSize: 15 },
  kbmCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  kbmTxt: { fontFamily: FONTS.bodySemi, fontSize: 12, flex: 1, lineHeight: 17 },
  domainBadge: { fontFamily: FONTS.bodyBold, fontSize: 10.5 },
  redFlagBox: { borderWidth: 1, borderRadius: 18, padding: 13, gap: 6 },
  redFlagHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  redFlagTitle: { fontFamily: FONTS.headingSemi, fontSize: 13 },
  redFlagItem: { fontFamily: FONTS.bodySemi, fontSize: 12, lineHeight: 17 },
  redFlagFoot: { fontFamily: FONTS.body, fontSize: 11, marginTop: 2 },
  guideCard: { borderWidth: 1, borderRadius: 20, padding: 14, gap: 10 },
  guideHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  guideIcon: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  guideKicker: { fontFamily: FONTS.bodyBold, fontSize: 10, letterSpacing: 0.4 },
  guideTitle: { fontFamily: FONTS.headingSemi, fontSize: 14 },
  guideBody: { gap: 8 },
  guideRow: { gap: 2 },
  guideLbl: { fontFamily: FONTS.bodyBold, fontSize: 11 },
  guideVal: { fontFamily: FONTS.bodySemi, fontSize: 12.5, lineHeight: 18 },
  rulesBox: { borderRadius: 14, padding: 11, gap: 4, marginTop: 2 },
  rulesTitle: { fontFamily: FONTS.headingSemi, fontSize: 12 },
  ruleItem: { fontFamily: FONTS.body, fontSize: 11.5, lineHeight: 16 },
});
