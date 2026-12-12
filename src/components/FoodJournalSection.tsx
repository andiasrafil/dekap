import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AlertTriangle, Baby, Heart, Plus, Trash2, X } from 'lucide-react-native';
import { useDekap } from '../store/DekapContext';
import { ALLERGY_SYMPTOMS, FIRST_FOODS } from '../data/catalog';
import { FONTS } from '../theme/tokens';
import { AllergySeverity, FoodJournalSubject, MealTime } from '../types/dekap';
import { BottomSheet } from './BottomSheet';
import { DateQuickInput } from './DateQuickInput';

type JournalFilter = 'all' | 'child' | 'mother' | 'allergy';

const MEAL_TIMES: MealTime[] = ['Pagi', 'Siang', 'Sore', 'Malam', 'Camilan'];
const ONSET_HINTS = ['< 30 menit', '1–2 jam', '3–6 jam', 'Keesokan hari'];

export function FoodJournalSection() {
  const {
    activeChild,
    theme,
    foodJournal,
    addFoodJournalEntry,
    deleteFoodJournalEntry,
  } = useDekap();

  const [filter, setFilter] = useState<JournalFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [subject, setSubject] = useState<FoodJournalSubject>('child');
  const [mealTime, setMealTime] = useState<MealTime>('Siang');
  const [dateIso, setDateIso] = useState(() => new Date().toISOString().slice(0, 10));
  const [foodQuery, setFoodQuery] = useState('');
  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [severity, setSeverity] = useState<AllergySeverity>('none');
  const [onsetHint, setOnsetHint] = useState('');
  const [note, setNote] = useState('');

  const childEntries = useMemo(
    () => foodJournal.filter((e) => e.childId === activeChild.id),
    [foodJournal, activeChild.id]
  );

  const visibleEntries = useMemo(() => {
    return childEntries.filter((e) => {
      if (filter === 'child') return e.subject === 'child';
      if (filter === 'mother') return e.subject === 'mother';
      if (filter === 'allergy') return e.severity !== 'none' || e.symptoms.length > 0;
      return true;
    });
  }, [childEntries, filter]);

  const suspectedTriggers = useMemo(() => {
    const counts: Record<string, number> = {};
    childEntries.forEach((e) => {
      if (e.severity !== 'none' || e.symptoms.length > 0) {
        e.foods.forEach((f) => {
          counts[f] = (counts[f] ?? 0) + 1;
        });
      }
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [childEntries]);

  const suggestedFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase();
    const pool = q
      ? FIRST_FOODS.filter((f) => f.name.toLowerCase().includes(q))
      : FIRST_FOODS.filter((f) => f.allergen).slice(0, 10);
    return pool.slice(0, 10);
  }, [foodQuery]);

  const resetForm = () => {
    setSubject('child');
    setMealTime('Siang');
    setDateIso(new Date().toISOString().slice(0, 10));
    setFoodQuery('');
    setSelectedFoods([]);
    setSymptoms([]);
    setSeverity('none');
    setOnsetHint('');
    setNote('');
  };

  const openModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const addFoodChip = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    if (!selectedFoods.includes(clean)) {
      setSelectedFoods((prev) => [...prev, clean]);
    }
    setFoodQuery('');
  };

  const removeFoodChip = (name: string) => {
    setSelectedFoods((prev) => prev.filter((f) => f !== name));
  };

  const toggleSymptom = (sym: string) => {
    setSymptoms((prev) => {
      const exists = prev.includes(sym);
      const next = exists ? prev.filter((s) => s !== sym) : [...prev, sym];
      if (next.length === 0) setSeverity('none');
      else if (severity === 'none') setSeverity('mild');
      return next;
    });
  };

  const handleSave = () => {
    const finalFoods = foodQuery.trim()
      ? Array.from(new Set([...selectedFoods, foodQuery.trim()]))
      : selectedFoods;
    if (finalFoods.length === 0) return;

    addFoodJournalEntry({
      childId: activeChild.id,
      subject,
      dateIso: /^\d{4}-\d{2}-\d{2}$/.test(dateIso)
        ? dateIso
        : new Date().toISOString().slice(0, 10),
      mealTime,
      foods: finalFoods,
      symptoms,
      severity: symptoms.length > 0 ? (severity === 'none' ? 'mild' : severity) : severity,
      onsetHint: onsetHint.trim() || undefined,
      note: note.trim() || undefined,
    });
    setModalOpen(false);
  };

  const severityMeta = (sev: AllergySeverity) => {
    if (sev === 'severe') {
      return { label: 'Reaksi Berat', color: '#C9443A', bg: theme.isNight ? '#3D1E22' : '#FCE8E6' };
    }
    if (sev === 'moderate') {
      return { label: 'Reaksi Sedang', color: '#D96857', bg: theme.isNight ? '#3B2323' : '#FDF0EE' };
    }
    if (sev === 'mild') {
      return { label: 'Gejala Ringan', color: '#C98A2B', bg: theme.isNight ? '#332C1E' : '#FDF5E2' };
    }
    return { label: 'Aman', color: '#4E7861', bg: theme.isNight ? '#21342C' : '#EBF5EF' };
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.secRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.secTitle, { color: theme.text }]}>Jurnal Makan & Alergi</Text>
          <Text style={[styles.hint, { color: theme.textMuted }]}>
            Catat menu anak & ibu menyusui untuk lacak pemicu alergi
          </Text>
        </View>
        <Pressable
          onPress={openModal}
          style={[styles.addBtn, { backgroundColor: theme.primary }]}
        >
          <Plus size={14} color={theme.onPrimary} />
          <Text style={[styles.addBtnTxt, { color: theme.onPrimary }]}>Catat</Text>
        </Pressable>
      </View>

      {/* Suspected triggers summary */}
      {suspectedTriggers.length > 0 && (
        <View
          style={[
            styles.triggerBox,
            {
              backgroundColor: theme.isNight ? '#352225' : '#FDF1EE',
              borderColor: theme.isNight ? '#5C3135' : '#F2CEC7',
            },
          ]}
        >
          <View style={styles.triggerHead}>
            <AlertTriangle size={15} color="#D96857" />
            <Text style={[styles.triggerTitle, { color: theme.isNight ? '#F6B5AA' : '#9E3E31' }]}>
              Pantauan Pemicu Alergi (Ibu & Anak)
            </Text>
          </View>
          <View style={styles.chipWrap}>
            {suspectedTriggers.map(([food, count]) => (
              <View
                key={food}
                style={[
                  styles.triggerChip,
                  { backgroundColor: theme.isNight ? '#4A2B2F' : '#FFFFFF' },
                ]}
              >
                <Text style={[styles.triggerChipTxt, { color: theme.isNight ? '#FAD4CE' : '#8F3529' }]}>
                  {food} · {count}×
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Filter pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {(
          [
            { id: 'all', label: `Semua (${childEntries.length})` },
            { id: 'child', label: activeChild.name },
            { id: 'mother', label: 'Ibu (ASI)' },
            { id: 'allergy', label: 'Ada Gejala' },
          ] as { id: JournalFilter; label: string }[]
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setFilter(tab.id)}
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
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Entries list */}
      {visibleEntries.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Belum ada catatan makan</Text>
          <Text style={[styles.emptySub, { color: theme.textMuted }]}>
            Mulai catat menu {activeChild.name} atau makanan ibu menyusui untuk memantau reaksi alergi.
          </Text>
        </View>
      ) : (
        visibleEntries.map((entry) => {
          const sev = severityMeta(entry.severity);
          const isMother = entry.subject === 'mother';
          return (
            <View
              key={entry.id}
              style={[styles.entryCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <View style={styles.entryTop}>
                <View style={styles.entryBadges}>
                  <View
                    style={[
                      styles.subjectPill,
                      { backgroundColor: isMother ? theme.plumSoft : theme.primarySoft },
                    ]}
                  >
                    {isMother ? (
                      <Heart size={11} color={theme.plum} />
                    ) : (
                      <Baby size={11} color={theme.primaryText} />
                    )}
                    <Text
                      style={[
                        styles.subjectTxt,
                        { color: isMother ? theme.plum : theme.primaryText },
                      ]}
                    >
                      {isMother ? 'Ibu (ASI)' : activeChild.name}
                    </Text>
                  </View>

                  <View style={[styles.sevPill, { backgroundColor: sev.bg }]}>
                    <Text style={[styles.sevTxt, { color: sev.color }]}>{sev.label}</Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => deleteFoodJournalEntry(entry.id)}
                  hitSlop={10}
                  style={styles.delBtn}
                >
                  <Trash2 size={14} color={theme.tabInactive} />
                </Pressable>
              </View>

              <Text style={[styles.dateLine, { color: theme.textMuted }]}>
                {entry.dateIso} · Makan {entry.mealTime}
                {entry.onsetHint ? ` · Muncul ${entry.onsetHint}` : ''}
              </Text>

              <View style={styles.chipWrap}>
                {entry.foods.map((food) => (
                  <View
                    key={food}
                    style={[styles.foodChip, { backgroundColor: theme.soft }]}
                  >
                    <Text style={[styles.foodChipTxt, { color: theme.text }]}>{food}</Text>
                  </View>
                ))}
              </View>

              {entry.symptoms.length > 0 && (
                <View style={styles.symptomRow}>
                  <AlertTriangle size={13} color="#D96857" />
                  <Text style={[styles.symptomTxt, { color: theme.isNight ? '#F5B0A5' : '#A63F32' }]}>
                    Gejala: {entry.symptoms.join(', ')}
                  </Text>
                </View>
              )}

              {entry.note ? (
                <Text style={[styles.noteTxt, { color: theme.textMuted }]}>{entry.note}</Text>
              ) : null}
            </View>
          );
        })
      )}

      {/* Add Food Journal BottomSheet */}
      <BottomSheet visible={modalOpen} onClose={() => setModalOpen(false)}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sheetBody}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.secRow}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Catat Makan & Alergi</Text>
            <Pressable
              onPress={() => setModalOpen(false)}
              style={[styles.closeBtn, { backgroundColor: theme.soft }]}
            >
              <X size={18} color={theme.text} />
            </Pressable>
          </View>

          {/* Subject: Child vs Mother */}
          <Text style={[styles.label, { color: theme.textMuted }]}>Siapa yang makan?</Text>
          <View style={styles.segRow}>
            {(
              [
                { id: 'child', label: `Anak (${activeChild.name})` },
                { id: 'mother', label: 'Ibu (Menyusui / ASI)' },
              ] as { id: FoodJournalSubject; label: string }[]
            ).map((opt) => {
              const active = subject === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setSubject(opt.id)}
                  style={[
                    styles.segBtn,
                    { backgroundColor: active ? theme.primary : theme.soft },
                  ]}
                >
                  <Text
                    style={[
                      styles.segTxt,
                      { color: active ? theme.onPrimary : theme.textMuted },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <DateQuickInput
            label="Tanggal Makan (YYYY-MM-DD)"
            value={dateIso}
            onChange={setDateIso}
          />

          <Text style={[styles.label, { color: theme.textMuted }]}>Waktu Makan</Text>
          <View style={styles.chipWrap}>
            {MEAL_TIMES.map((mt) => {
              const active = mealTime === mt;
              return (
                <Pressable
                  key={mt}
                  onPress={() => setMealTime(mt)}
                  style={[
                    styles.pickChip,
                    {
                      backgroundColor: active ? theme.primary : theme.soft,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pickChipTxt,
                      { color: active ? theme.onPrimary : theme.textMuted },
                    ]}
                  >
                    {mt}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Foods eaten */}
          <Text style={[styles.label, { color: theme.textMuted }]}>Makanan / Minuman</Text>
          <View style={styles.foodInputRow}>
            <TextInput
              value={foodQuery}
              onChangeText={setFoodQuery}
              placeholder="Cari atau ketik bahan (misal: Telur, Susu)"
              placeholderTextColor={theme.tabInactive}
              onSubmitEditing={() => addFoodChip(foodQuery)}
              style={[
                styles.input,
                { flex: 1, backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
              ]}
            />
            <Pressable
              onPress={() => addFoodChip(foodQuery)}
              style={[styles.addChipBtn, { backgroundColor: theme.primarySoft }]}
            >
              <Plus size={16} color={theme.primaryText} />
            </Pressable>
          </View>

          {selectedFoods.length > 0 && (
            <View style={styles.chipWrap}>
              {selectedFoods.map((f) => (
                <Pressable
                  key={f}
                  onPress={() => removeFoodChip(f)}
                  style={[styles.selectedChip, { backgroundColor: theme.primary }]}
                >
                  <Text style={[styles.selectedChipTxt, { color: theme.onPrimary }]}>{f}</Text>
                  <X size={12} color={theme.onPrimary} />
                </Pressable>
              ))}
            </View>
          )}

          {/* Quick-pick common allergens / search matches */}
          <View style={styles.chipWrap}>
            {suggestedFoods.map((f) => {
              const picked = selectedFoods.includes(f.name);
              if (picked) return null;
              return (
                <Pressable
                  key={f.id}
                  onPress={() => addFoodChip(f.name)}
                  style={[
                    styles.suggestChip,
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.suggestChipTxt, { color: theme.text }]}>
                    {f.emoji} {f.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Allergy Symptoms */}
          <Text style={[styles.label, { color: theme.textMuted }]}>
            Gejala / Reaksi Alergi (kosongkan jika aman)
          </Text>
          <View style={styles.chipWrap}>
            {ALLERGY_SYMPTOMS.map((sym) => {
              const active = symptoms.includes(sym);
              return (
                <Pressable
                  key={sym}
                  onPress={() => toggleSymptom(sym)}
                  style={[
                    styles.pickChip,
                    {
                      backgroundColor: active
                        ? '#D96857'
                        : theme.soft,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pickChipTxt,
                      { color: active ? '#FFFDF8' : theme.textMuted },
                    ]}
                  >
                    {sym}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {symptoms.length > 0 && (
            <>
              <Text style={[styles.label, { color: theme.textMuted }]}>Tingkat Gejala</Text>
              <View style={styles.segRow}>
                {(
                  [
                    { id: 'mild', label: 'Ringan' },
                    { id: 'moderate', label: 'Sedang' },
                    { id: 'severe', label: 'Berat' },
                  ] as { id: AllergySeverity; label: string }[]
                ).map((s) => {
                  const active = severity === s.id;
                  return (
                    <Pressable
                      key={s.id}
                      onPress={() => setSeverity(s.id)}
                      style={[
                        styles.segBtn,
                        { backgroundColor: active ? '#D96857' : theme.soft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.segTxt,
                          { color: active ? '#FFFDF8' : theme.textMuted },
                        ]}
                      >
                        {s.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.label, { color: theme.textMuted }]}>Jeda muncul reaksi</Text>
              <View style={styles.chipWrap}>
                {ONSET_HINTS.map((h) => {
                  const active = onsetHint === h;
                  return (
                    <Pressable
                      key={h}
                      onPress={() => setOnsetHint(active ? '' : h)}
                      style={[
                        styles.pickChip,
                        { backgroundColor: active ? theme.warm : theme.soft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.pickChipTxt,
                          { color: active ? '#FFFDF8' : theme.textMuted },
                        ]}
                      >
                        {h}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          {/* Note */}
          <Text style={[styles.label, { color: theme.textMuted }]}>Catatan Tambahan (opsional)</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Misal: habis 5 sendok, ruam hilang setelah 3 jam..."
            placeholderTextColor={theme.tabInactive}
            multiline
            style={[
              styles.input,
              { minHeight: 70, backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
            ]}
          />

          <Pressable
            onPress={handleSave}
            style={[
              styles.saveBtn,
              {
                backgroundColor: theme.primary,
                opacity: selectedFoods.length > 0 || foodQuery.trim() ? 1 : 0.45,
              },
            ]}
          >
            <Text style={[styles.saveTxt, { color: theme.onPrimary }]}>Simpan Jurnal Makan</Text>
          </Pressable>
        </ScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  secRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  secTitle: { fontFamily: FONTS.heading, fontSize: 17 },
  hint: { fontFamily: FONTS.body, fontSize: 12 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  addBtnTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  triggerBox: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 13,
    gap: 8,
  },
  triggerHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  triggerTitle: { fontFamily: FONTS.headingSemi, fontSize: 12.5 },
  triggerChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  triggerChipTxt: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  filterRow: { gap: 8, paddingVertical: 2 },
  filterPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  filterTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  emptyCard: { borderWidth: 1, borderRadius: 20, padding: 18, gap: 4, alignItems: 'center' },
  emptyTitle: { fontFamily: FONTS.headingSemi, fontSize: 14 },
  emptySub: { fontFamily: FONTS.body, fontSize: 12.5, textAlign: 'center', lineHeight: 18 },
  entryCard: { borderWidth: 1, borderRadius: 20, padding: 14, gap: 8 },
  entryTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  entryBadges: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  subjectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  subjectTxt: { fontFamily: FONTS.bodyBold, fontSize: 11 },
  sevPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  sevTxt: { fontFamily: FONTS.bodyBold, fontSize: 11 },
  delBtn: { padding: 4 },
  dateLine: { fontFamily: FONTS.bodySemi, fontSize: 11.5 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  foodChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  foodChipTxt: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  symptomRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  symptomTxt: { fontFamily: FONTS.bodyBold, fontSize: 12, flex: 1 },
  noteTxt: { fontFamily: FONTS.body, fontSize: 12.5, lineHeight: 18 },
  sheetBody: { gap: 11, paddingBottom: 12 },
  modalTitle: { fontFamily: FONTS.display, fontSize: 22 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: FONTS.bodySemi, fontSize: 12.5, marginTop: 2 },
  segRow: { flexDirection: 'row', gap: 8 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 14, alignItems: 'center' },
  segTxt: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  row2: { flexDirection: 'row', gap: 10 },
  foodInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  addChipBtn: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  input: {
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
  },
  pickChip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999 },
  pickChipTxt: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  selectedChipTxt: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  suggestChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  suggestChipTxt: { fontFamily: FONTS.bodySemi, fontSize: 11.5 },
  saveBtn: { marginTop: 6, paddingVertical: 15, borderRadius: 18, alignItems: 'center' },
  saveTxt: { fontFamily: FONTS.heading, fontSize: 15 },
});
