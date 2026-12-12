import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Pencil, Ruler, Sparkles, X } from 'lucide-react-native';
import { useDekap } from '../store/DekapContext';
import { FONTS } from '../theme/tokens';
import { ChildGender } from '../types/dekap';
import { calculateAdultPrediction } from '../data/whoGrowth';
import { BottomSheet } from './BottomSheet';

interface AdultPredictionCardProps {
  childName: string;
  gender: ChildGender;
  latestHeightCm?: number;
  latestAgeMonths?: number;
}

export function AdultPredictionCard({
  childName,
  gender,
  latestHeightCm,
  latestAgeMonths,
}: AdultPredictionCardProps) {
  const { theme, parentHeights, setParentHeights } = useDekap();
  const [modalOpen, setModalOpen] = useState(false);
  const [fatherInput, setFatherInput] = useState('');
  const [motherInput, setMotherInput] = useState('');

  const hasParents =
    typeof parentHeights.fatherCm === 'number' &&
    parentHeights.fatherCm > 100 &&
    typeof parentHeights.motherCm === 'number' &&
    parentHeights.motherCm > 100;

  const prediction = useMemo(() => {
    if (!hasParents) return null;
    return calculateAdultPrediction({
      gender,
      fatherCm: parentHeights.fatherCm!,
      motherCm: parentHeights.motherCm!,
      latestHeightCm,
      latestAgeMonths,
    });
  }, [hasParents, gender, parentHeights.fatherCm, parentHeights.motherCm, latestHeightCm, latestAgeMonths]);

  const openModal = () => {
    setFatherInput(parentHeights.fatherCm ? String(parentHeights.fatherCm) : '170');
    setMotherInput(parentHeights.motherCm ? String(parentHeights.motherCm) : '158');
    setModalOpen(true);
  };

  const handleSave = () => {
    const f = parseFloat(fatherInput.replace(',', '.'));
    const m = parseFloat(motherInput.replace(',', '.'));
    if (!Number.isFinite(f) || !Number.isFinite(m) || f < 100 || m < 100) return;
    setParentHeights({ fatherCm: f, motherCm: m });
    setModalOpen(false);
  };

  // Marker position (0%..100%) on the TPG bar for child's projected height
  const markerPct = useMemo(() => {
    if (!prediction || prediction.projectedCm === undefined) return 50;
    const span = Math.max(1, prediction.tpgMaxCm - prediction.tpgMinCm);
    const ratio = (prediction.projectedCm - prediction.tpgMinCm) / span;
    return Math.max(4, Math.min(96, Math.round(ratio * 100)));
  }, [prediction]);

  return (
    <>
      {!hasParents || !prediction ? (
        <View style={[styles.inviteCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={[styles.iconBox, { backgroundColor: theme.primarySoft }]}>
            <Ruler size={18} color={theme.primaryText} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.kicker, { color: theme.primary }]}>POTENSI DEWASA · TPG IDAI</Text>
            <Text style={[styles.inviteTitle, { color: theme.text }]}>
              Hitung Prediksi Tinggi & Berat Dewasa
            </Text>
            <Text style={[styles.inviteSub, { color: theme.textMuted }]}>
              Masukkan tinggi Ayah & Ibu sekali saja untuk menghitung Tinggi Potensi Genetik (TPG) {childName}.
            </Text>
          </View>
          <Pressable
            onPress={openModal}
            style={[styles.setupBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.setupBtnTxt, { color: theme.onPrimary }]}>Isi</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.headRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.kicker, { color: theme.primary }]}>
                PREDIKSI DEWASA · TPG IDAI ({gender === 'boy' ? 'LAKI-LAKI' : 'PEREMPUAN'})
              </Text>
              <Text style={[styles.cardTitle, { color: theme.text }]}>
                Potensi {childName} saat Dewasa
              </Text>
            </View>
            <Pressable
              onPress={openModal}
              style={[styles.editPill, { backgroundColor: theme.soft }]}
            >
              <Pencil size={12} color={theme.textMuted} />
              <Text style={[styles.editTxt, { color: theme.textMuted }]}>
                {parentHeights.fatherCm}/{parentHeights.motherCm}
              </Text>
            </Pressable>
          </View>

          {/* Main 2-column metrics */}
          <View style={styles.metricsRow}>
            <View style={[styles.metricBox, { backgroundColor: theme.soft }]}>
              <Text style={[styles.metricLbl, { color: theme.textMuted }]}>Tinggi Potensi (TPG)</Text>
              <Text style={[styles.metricVal, { color: theme.text }]}>
                {prediction.tpgMinCm}–{prediction.tpgMaxCm} cm
              </Text>
              <Text style={[styles.metricSub, { color: theme.primary }]}>
                Tengah {prediction.tpgMidCm} cm
              </Text>
            </View>

            <View style={[styles.metricBox, { backgroundColor: theme.soft }]}>
              <Text style={[styles.metricLbl, { color: theme.textMuted }]}>Berat Sehat (IMT Asia)</Text>
              <Text style={[styles.metricVal, { color: theme.text }]}>
                {prediction.healthyWeightMinKg}–{prediction.healthyWeightMaxKg} kg
              </Text>
              <Text style={[styles.metricSub, { color: theme.textMuted }]}>
                Rentang IMT 18,5–22,9
              </Text>
            </View>
          </View>

          {/* Visual TPG range bar with projected child trajectory */}
          {prediction.projectedCm !== undefined && (
            <View style={styles.barWrap}>
              <View style={styles.barLabels}>
                <Text style={[styles.barMini, { color: theme.tabInactive }]}>
                  {prediction.tpgMinCm} cm
                </Text>
                <Text style={[styles.barCenter, { color: theme.text }]}>
                  Proyeksi jalur saat ini: ~{prediction.projectedCm} cm
                </Text>
                <Text style={[styles.barMini, { color: theme.tabInactive }]}>
                  {prediction.tpgMaxCm} cm
                </Text>
              </View>
              <View style={[styles.barTrack, { backgroundColor: theme.primarySoft }]}>
                <View style={[styles.barMidTick, { backgroundColor: theme.primary }]} />
                <View
                  style={[
                    styles.barDot,
                    {
                      left: `${markerPct}%`,
                      backgroundColor:
                        prediction.trajectoryStatus === 'below' ? theme.warm : theme.primary,
                      borderColor: theme.card,
                    },
                  ]}
                />
              </View>
            </View>
          )}

          {prediction.trajectoryNote && (
            <View
              style={[
                styles.noteBox,
                {
                  backgroundColor:
                    prediction.trajectoryStatus === 'below' ? theme.warmSoft : theme.primarySoft,
                },
              ]}
            >
              <Sparkles
                size={14}
                color={prediction.trajectoryStatus === 'below' ? theme.warm : theme.primaryText}
              />
              <Text
                style={[
                  styles.noteTxt,
                  {
                    color:
                      prediction.trajectoryStatus === 'below' ? theme.text : theme.primaryText,
                  },
                ]}
              >
                {prediction.trajectoryNote}
              </Text>
            </View>
          )}

          <Text style={[styles.disclaimer, { color: theme.tabInactive }]}>
            Estimasi berdasarkan rumus TPG IDAI (±8,5 cm) & IMT sehat Kemenkes. Asupan protein hewani, tidur cukup, dan aktivitas fisik sangat membantu mencapai potensi maksimal.
          </Text>
        </View>
      )}

      {/* Parent Heights Input BottomSheet */}
      <BottomSheet visible={modalOpen} onClose={() => setModalOpen(false)}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sheetBody}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headRow}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Tinggi Badan Orang Tua</Text>
            <Pressable
              onPress={() => setModalOpen(false)}
              style={[styles.closeBtn, { backgroundColor: theme.soft }]}
            >
              <X size={18} color={theme.text} />
            </Pressable>
          </View>

          <Text style={[styles.sheetSub, { color: theme.textMuted }]}>
            Digunakan untuk menghitung Tinggi Potensi Genetik (TPG) resmi IDAI bagi seluruh anak di profil keluarga.
          </Text>

          <View style={styles.inputRow2}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[styles.label, { color: theme.textMuted }]}>Tinggi Ayah (cm)</Text>
              <TextInput
                value={fatherInput}
                onChangeText={setFatherInput}
                keyboardType="decimal-pad"
                placeholder="170"
                placeholderTextColor={theme.tabInactive}
                style={[
                  styles.input,
                  { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
                ]}
              />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[styles.label, { color: theme.textMuted }]}>Tinggi Ibu (cm)</Text>
              <TextInput
                value={motherInput}
                onChangeText={setMotherInput}
                keyboardType="decimal-pad"
                placeholder="158"
                placeholderTextColor={theme.tabInactive}
                style={[
                  styles.input,
                  { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
                ]}
              />
            </View>
          </View>

          <Pressable onPress={handleSave} style={[styles.saveBtn, { backgroundColor: theme.primary }]}>
            <Text style={[styles.saveTxt, { color: theme.onPrimary }]}>Simpan & Hitung TPG</Text>
          </Pressable>
        </ScrollView>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  inviteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
  },
  iconBox: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontFamily: FONTS.bodyBold, fontSize: 10, letterSpacing: 0.4 },
  inviteTitle: { fontFamily: FONTS.headingSemi, fontSize: 14 },
  inviteSub: { fontFamily: FONTS.body, fontSize: 11.5, lineHeight: 16 },
  setupBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999 },
  setupBtnTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },

  card: { borderWidth: 1, borderRadius: 22, padding: 15, gap: 11 },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontFamily: FONTS.headingSemi, fontSize: 15, marginTop: 1 },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  editTxt: { fontFamily: FONTS.bodyBold, fontSize: 11 },

  metricsRow: { flexDirection: 'row', gap: 10 },
  metricBox: { flex: 1, borderRadius: 16, padding: 12, gap: 2 },
  metricLbl: { fontFamily: FONTS.bodySemi, fontSize: 11 },
  metricVal: { fontFamily: FONTS.heading, fontSize: 16.5 },
  metricSub: { fontFamily: FONTS.bodyBold, fontSize: 10.5 },

  barWrap: { gap: 6 },
  barLabels: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  barMini: { fontFamily: FONTS.bodySemi, fontSize: 10.5 },
  barCenter: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  barTrack: {
    height: 10,
    borderRadius: 999,
    position: 'relative',
    justifyContent: 'center',
  },
  barMidTick: {
    position: 'absolute',
    left: '50%',
    width: 2,
    height: 10,
    opacity: 0.35,
  },
  barDot: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    marginLeft: -8,
    borderWidth: 2.5,
  },

  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  noteTxt: { fontFamily: FONTS.bodySemi, fontSize: 11.5, flex: 1, lineHeight: 16.5 },
  disclaimer: { fontFamily: FONTS.body, fontSize: 10.5, lineHeight: 15 },

  sheetBody: { gap: 12, paddingBottom: 10 },
  modalTitle: { fontFamily: FONTS.display, fontSize: 22 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  sheetSub: { fontFamily: FONTS.body, fontSize: 12.5, lineHeight: 18 },
  inputRow2: { flexDirection: 'row', gap: 10 },
  label: { fontFamily: FONTS.bodySemi, fontSize: 12.5 },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
  },
  saveBtn: { marginTop: 6, paddingVertical: 15, borderRadius: 18, alignItems: 'center' },
  saveTxt: { fontFamily: FONTS.heading, fontSize: 15 },
});
