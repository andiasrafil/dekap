import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Bell, BellRing, Calendar, Check, ShieldCheck, X } from 'lucide-react-native';
import { useDekap } from '../store/DekapContext';
import {
  IDAI_VACCINES,
  IdaiVaccineItem,
  formatShortIdDate,
  getDaysFromToday,
  getVaccineDueDate,
} from '../data/idaiVaccines';
import {
  cancelVaccineReminder,
  scheduleVaccineReminder,
  sendTestVaccineNotification,
} from '../utils/vaccineNotifications';
import { FONTS } from '../theme/tokens';
import { BottomSheet } from './BottomSheet';
import { DateQuickInput } from './DateQuickInput';

type VaccineFilter = 'all' | 'upcoming' | 'pending' | 'done';

const REMINDER_OPTIONS: { label: string; daysBefore: number | null }[] = [
  { label: 'Mati', daysBefore: null },
  { label: 'Hari-H', daysBefore: 0 },
  { label: 'H-1', daysBefore: 1 },
  { label: 'H-3', daysBefore: 3 },
  { label: 'H-7', daysBefore: 7 },
];

export function VaccineSection() {
  const { activeChild, theme, vaccineRecords, updateVaccineRecord } = useDekap();
  const isPregnant = activeChild.status === 'pregnant';
  const childRecords = vaccineRecords[activeChild.id] ?? {};

  const [filter, setFilter] = useState<VaccineFilter>('all');
  const [selected, setSelected] = useState<IdaiVaccineItem | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Sheet form state
  const [doneFlag, setDoneFlag] = useState(false);
  const [doneDateIso, setDoneDateIso] = useState('');
  const [clinic, setClinic] = useState('');
  const [note, setNote] = useState('');
  const [reminderDays, setReminderDays] = useState<number | null>(null);

  const enriched = useMemo(() => {
    return IDAI_VACCINES.map((v) => {
      const rec = childRecords[v.id] ?? { done: false };
      const dueDate = getVaccineDueDate(activeChild.dateIso, v);
      const daysDiff = getDaysFromToday(dueDate);
      return { vaccine: v, record: rec, dueDate, daysDiff };
    });
  }, [childRecords, activeChild.dateIso]);

  const doneCount = useMemo(
    () => enriched.filter((item) => item.record.done).length,
    [enriched]
  );

  const activeRemindersCount = useMemo(
    () => enriched.filter((item) => !item.record.done && !!item.record.notificationId).length,
    [enriched]
  );

  const nextUpcoming = useMemo(() => {
    const undone = enriched.filter((item) => !item.record.done);
    if (undone.length === 0) return null;
    // Prefer closest future vaccine, or most recent overdue if none
    const future = undone.filter((u) => u.daysDiff >= 0).sort((a, b) => a.daysDiff - b.daysDiff);
    if (future.length > 0) return future[0];
    return undone.sort((a, b) => b.daysDiff - a.daysDiff)[0];
  }, [enriched]);

  const filteredGroups = useMemo(() => {
    const items = enriched.filter((item) => {
      if (filter === 'done') return item.record.done;
      if (filter === 'pending') return !item.record.done;
      if (filter === 'upcoming') return !item.record.done && item.daysDiff >= -30 && item.daysDiff <= 120;
      return true;
    });

    const groups: { title: string; items: typeof enriched }[] = [];
    for (const item of items) {
      const last = groups[groups.length - 1];
      if (last && last.title === item.vaccine.ageGroup) {
        last.items.push(item);
      } else {
        groups.push({ title: item.vaccine.ageGroup, items: [item] });
      }
    }
    return groups;
  }, [enriched, filter]);

  const openDetail = (v: IdaiVaccineItem) => {
    const rec = childRecords[v.id] ?? { done: false };
    setSelected(v);
    setDoneFlag(rec.done);
    setDoneDateIso(rec.doneDateIso ?? new Date().toISOString().slice(0, 10));
    setClinic(rec.clinic ?? '');
    setNote(rec.note ?? '');
    setReminderDays(rec.notificationId ? (rec.reminderDaysBefore ?? 3) : null);
  };

  const quickToggleDone = async (v: IdaiVaccineItem) => {
    const rec = childRecords[v.id] ?? { done: false };
    const nextDone = !rec.done;
    if (nextDone && rec.notificationId) {
      await cancelVaccineReminder(rec.notificationId);
    }
    updateVaccineRecord(activeChild.id, v.id, {
      done: nextDone,
      doneDateIso: nextDone ? new Date().toISOString().slice(0, 10) : undefined,
      notificationId: nextDone ? undefined : rec.notificationId,
      reminderDaysBefore: nextDone ? undefined : rec.reminderDaysBefore,
    });
  };

  const handleSaveDetail = async () => {
    if (!selected) return;
    const prev = childRecords[selected.id] ?? { done: false };
    const dueDate = getVaccineDueDate(activeChild.dateIso, selected);

    // Cancel old notification first if any
    if (prev.notificationId) {
      await cancelVaccineReminder(prev.notificationId);
    }

    let notificationId: string | undefined;
    let savedDaysBefore: number | undefined;

    if (!doneFlag && reminderDays !== null) {
      const res = await scheduleVaccineReminder({
        childName: activeChild.name,
        vaccineName: selected.name,
        dueDate,
        daysBefore: reminderDays,
      });
      if (res.ok) {
        notificationId = res.notificationId;
        savedDaysBefore = reminderDays;
        setStatusBanner(
          `Pengingat ${selected.name} dijadwalkan untuk ${formatShortIdDate(res.triggerDate)} pukul 08:00.`
        );
      } else if (res.reason === 'denied') {
        Alert.alert(
          'Izin Notifikasi Belum Aktif',
          'Aktifkan izin notifikasi untuk Dekap di Pengaturan iPhone agar pengingat vaksin bisa muncul.'
        );
      } else if (res.reason === 'past') {
        Alert.alert(
          'Tanggal Pengingat Sudah Lewat',
          `Jadwal ${selected.name} (${formatShortIdDate(dueDate)}) sudah lewat atau terlalu dekat untuk pengingat H-${reminderDays}.`
        );
      }
    }

    updateVaccineRecord(activeChild.id, selected.id, {
      done: doneFlag,
      doneDateIso: doneFlag
        ? /^\d{4}-\d{2}-\d{2}$/.test(doneDateIso)
          ? doneDateIso
          : new Date().toISOString().slice(0, 10)
        : undefined,
      clinic: clinic.trim() || undefined,
      note: note.trim() || undefined,
      notificationId,
      reminderDaysBefore: savedDaysBefore,
    });
    setSelected(null);
  };

  const handleScheduleAllUpcoming = async () => {
    const upcoming = enriched.filter((item) => !item.record.done && item.daysDiff >= 1);
    if (upcoming.length === 0) {
      setStatusBanner('Tidak ada jadwal vaksin mendatang yang perlu dijadwalkan.');
      return;
    }

    let scheduledCount = 0;
    let denied = false;
    for (const item of upcoming) {
      if (item.record.notificationId) {
        await cancelVaccineReminder(item.record.notificationId);
      }
      const daysBefore = item.daysDiff >= 3 ? 3 : 0;
      const res = await scheduleVaccineReminder({
        childName: activeChild.name,
        vaccineName: item.vaccine.name,
        dueDate: item.dueDate,
        daysBefore,
      });
      if (res.ok) {
        scheduledCount += 1;
        updateVaccineRecord(activeChild.id, item.vaccine.id, {
          notificationId: res.notificationId,
          reminderDaysBefore: daysBefore,
        });
      } else if (res.reason === 'denied') {
        denied = true;
        break;
      }
    }

    if (denied) {
      Alert.alert(
        'Izin Notifikasi Diperlukan',
        'Izinkan notifikasi untuk Dekap di Pengaturan iPhone supaya pengingat vaksin bisa aktif.'
      );
      return;
    }
    setStatusBanner(`${scheduledCount} pengingat vaksin IDAI mendatang berhasil dijadwalkan!`);
  };

  const handleTestNotification = async () => {
    const targetName = nextUpcoming?.vaccine.name ?? 'MR 1 (Campak & Rubella)';
    const ok = await sendTestVaccineNotification(activeChild.name, targetName);
    if (!ok) {
      Alert.alert(
        'Izin Notifikasi Belum Aktif',
        'Aktifkan izin notifikasi untuk Dekap di Pengaturan iPhone untuk mencoba notifikasi.'
      );
      return;
    }
    setStatusBanner('Tes notifikasi dijadwalkan — akan muncul dalam 5 detik!');
  };

  const dueBadge = (daysDiff: number, done: boolean, doneDate?: string) => {
    if (done) {
      return {
        label: doneDate ? `Selesai · ${doneDate}` : 'Selesai',
        color: '#4E7861',
        bg: theme.isNight ? '#21342C' : '#EBF5EF',
      };
    }
    if (daysDiff < 0) {
      return {
        label: `Lewat ${Math.abs(daysDiff)} hr · Kejar`,
        color: '#D96857',
        bg: theme.isNight ? '#3B2323' : '#FDF0EE',
      };
    }
    if (daysDiff === 0) {
      return {
        label: 'Jadwal Hari Ini',
        color: '#C98A2B',
        bg: theme.isNight ? '#332C1E' : '#FDF5E2',
      };
    }
    if (daysDiff <= 30) {
      return {
        label: `H-${daysDiff} · Dekat`,
        color: '#C98A2B',
        bg: theme.isNight ? '#332C1E' : '#FDF5E2',
      };
    }
    return {
      label: `Dalam ${Math.round(daysDiff / 30)} bln`,
      color: theme.textMuted,
      bg: theme.soft,
    };
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.secRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.secTitle, { color: theme.text }]}>Jadwal Vaksin IDAI</Text>
          <Text style={[styles.hint, { color: theme.textMuted }]}>
            Rekomendasi IDAI 0–5 tahun · dihitung dari tanggal lahir {activeChild.name}
          </Text>
        </View>
        <View style={[styles.countPill, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.countTxt, { color: theme.primaryText }]}>
            {doneCount} / {IDAI_VACCINES.length}
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={[styles.progressTrack, { backgroundColor: theme.soft }]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: theme.primary,
              width: `${(doneCount / IDAI_VACCINES.length) * 100}%`,
            },
          ]}
        />
      </View>

      {isPregnant ? (
        <View style={[styles.infoBanner, { backgroundColor: theme.plumSoft, borderColor: theme.border }]}>
          <Text style={[styles.infoTitle, { color: theme.plum }]}>
            Jadwal dimulai saat si kecil lahir
          </Text>
          <Text style={[styles.infoSub, { color: theme.textMuted }]}>
            Vaksin pertama (HB-0 & Polio 0) diberikan dalam 24 jam setelah lahir. Tanggal di bawah adalah estimasi dari HPL {activeChild.dateIso}.
          </Text>
        </View>
      ) : null}

      {/* Next upcoming + Notification quick actions */}
      {nextUpcoming && (
        <View style={[styles.heroCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.heroTop}>
            <View style={[styles.shieldBox, { backgroundColor: theme.primarySoft }]}>
              <ShieldCheck size={20} color={theme.primaryText} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.heroKicker, { color: theme.primary }]}>
                VAKSIN BERIKUTNYA · {nextUpcoming.vaccine.ageGroup.toUpperCase()}
              </Text>
              <Text style={[styles.heroName, { color: theme.text }]}>
                {nextUpcoming.vaccine.name}
              </Text>
              <Text style={[styles.heroSub, { color: theme.textMuted }]}>
                Target: {formatShortIdDate(nextUpcoming.dueDate)}
                {nextUpcoming.daysDiff > 0
                  ? ` (${nextUpcoming.daysDiff} hari lagi)`
                  : nextUpcoming.daysDiff === 0
                  ? ' (Hari ini)'
                  : ` (Lewat ${Math.abs(nextUpcoming.daysDiff)} hari)`}
              </Text>
            </View>
          </View>

          <View style={styles.notifActions}>
            <Pressable
              onPress={handleScheduleAllUpcoming}
              style={[styles.notifBtnPrimary, { backgroundColor: theme.primary }]}
            >
              <BellRing size={14} color={theme.onPrimary} />
              <Text style={[styles.notifBtnPrimaryTxt, { color: theme.onPrimary }]}>
                Ingatkan Semua ({activeRemindersCount} aktif)
              </Text>
            </Pressable>
            <Pressable
              onPress={handleTestNotification}
              style={[styles.notifBtnSec, { backgroundColor: theme.soft }]}
            >
              <Bell size={14} color={theme.text} />
              <Text style={[styles.notifBtnSecTxt, { color: theme.text }]}>Tes 5 dtk</Text>
            </Pressable>
          </View>
        </View>
      )}

      {statusBanner && (
        <View style={[styles.toastBox, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.toastTxt, { color: theme.primaryText }]}>{statusBanner}</Text>
          <Pressable onPress={() => setStatusBanner(null)} hitSlop={8}>
            <X size={14} color={theme.primaryText} />
          </Pressable>
        </View>
      )}

      {/* Filter pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {(
          [
            { id: 'all', label: `Semua (${IDAI_VACCINES.length})` },
            { id: 'upcoming', label: 'Jadwal Dekat' },
            { id: 'pending', label: `Belum (${IDAI_VACCINES.length - doneCount})` },
            { id: 'done', label: `Selesai (${doneCount})` },
          ] as { id: VaccineFilter; label: string }[]
        ).map((f) => {
          const active = filter === f.id;
          return (
            <Pressable
              key={f.id}
              onPress={() => setFilter(f.id)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active ? theme.primary : theme.card,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text style={[styles.filterTxt, { color: active ? theme.onPrimary : theme.textMuted }]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Grouped Timeline */}
      {filteredGroups.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.emptyTxt, { color: theme.textMuted }]}>
            Tidak ada jadwal vaksin pada filter ini.
          </Text>
        </View>
      ) : (
        filteredGroups.map((group) => (
          <View key={group.title} style={styles.groupBlock}>
            <Text style={[styles.groupTitle, { color: theme.textMuted }]}>{group.title}</Text>
            {group.items.map(({ vaccine, record, dueDate, daysDiff }) => {
              const badge = dueBadge(daysDiff, record.done, record.doneDateIso);
              const hasBell = !record.done && !!record.notificationId;
              return (
                <Pressable
                  key={vaccine.id}
                  onPress={() => openDetail(vaccine)}
                  style={[
                    styles.vaxCard,
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <Pressable
                    onPress={() => quickToggleDone(vaccine)}
                    hitSlop={10}
                    style={[
                      styles.checkDot,
                      {
                        backgroundColor: record.done ? theme.primary : 'transparent',
                        borderColor: record.done ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    {record.done && <Check size={14} color={theme.onPrimary} />}
                  </Pressable>

                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.vaxTitleRow}>
                      <Text
                        style={[
                          styles.vaxName,
                          { color: theme.text, opacity: record.done ? 0.72 : 1 },
                        ]}
                      >
                        {vaccine.name}
                      </Text>
                    </View>
                    <Text style={[styles.vaxPrevents, { color: theme.textMuted }]} numberOfLines={2}>
                      {vaccine.prevents}
                    </Text>

                    <View style={styles.vaxMetaRow}>
                      <View style={[styles.badgePill, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.badgeTxt, { color: badge.color }]}>{badge.label}</Text>
                      </View>
                      <View
                        style={[
                          styles.catPill,
                          {
                            backgroundColor:
                              vaccine.category === 'Wajib IDAI' ? theme.warmSoft : theme.soft,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.catTxt,
                            {
                              color:
                                vaccine.category === 'Wajib IDAI' ? theme.warm : theme.textMuted,
                            },
                          ]}
                        >
                          {vaccine.category}
                        </Text>
                      </View>
                      {!record.done && (
                        <Text style={[styles.dueDateMini, { color: theme.tabInactive }]}>
                          {formatShortIdDate(dueDate)}
                        </Text>
                      )}
                    </View>
                  </View>

                  {!record.done && (
                    <View
                      style={[
                        styles.bellPill,
                        { backgroundColor: hasBell ? theme.primarySoft : theme.soft },
                      ]}
                    >
                      {hasBell ? (
                        <BellRing size={14} color={theme.primaryText} />
                      ) : (
                        <Bell size={14} color={theme.tabInactive} />
                      )}
                      {hasBell && (
                        <Text style={[styles.bellTxt, { color: theme.primaryText }]}>
                          {record.reminderDaysBefore === 0
                            ? 'H0'
                            : `H-${record.reminderDaysBefore ?? 3}`}
                        </Text>
                      )}
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))
      )}

      <Text style={[styles.disclaimer, { color: theme.tabInactive }]}>
        Referensi jadwal berdasarkan rekomendasi IDAI. Jika ada dosis terlewat, konsultasikan jadwal imunisasi kejar (catch-up) dengan dokter anak (DSA).
      </Text>

      {/* Vaccine Detail & Reminder BottomSheet */}
      <BottomSheet visible={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetBody}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.secRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sheetKicker, { color: theme.primary }]}>
                  {selected.ageGroup} · {selected.category}
                </Text>
                <Text style={[styles.modalTitle, { color: theme.text }]}>{selected.name}</Text>
              </View>
              <Pressable
                onPress={() => setSelected(null)}
                style={[styles.closeBtn, { backgroundColor: theme.soft }]}
              >
                <X size={18} color={theme.text} />
              </Pressable>
            </View>

            <View style={[styles.detailBox, { backgroundColor: theme.soft }]}>
              <Text style={[styles.detailLabel, { color: theme.textMuted }]}>Mencegah:</Text>
              <Text style={[styles.detailVal, { color: theme.text }]}>{selected.prevents}</Text>
              {selected.note ? (
                <Text style={[styles.detailNote, { color: theme.textMuted }]}>{selected.note}</Text>
              ) : null}
              <View style={styles.dueRow}>
                <Calendar size={13} color={theme.primary} />
                <Text style={[styles.dueRowTxt, { color: theme.text }]}>
                  Target jadwal ideal: {formatShortIdDate(getVaccineDueDate(activeChild.dateIso, selected))}
                </Text>
              </View>
            </View>

            {/* Status Done Toggle */}
            <Text style={[styles.label, { color: theme.textMuted }]}>Status Imunisasi</Text>
            <View style={styles.segRow}>
              {[
                { val: false, label: 'Belum Diberikan' },
                { val: true, label: 'Sudah Diberikan' },
              ].map((opt) => {
                const active = doneFlag === opt.val;
                return (
                  <Pressable
                    key={String(opt.val)}
                    onPress={() => setDoneFlag(opt.val)}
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

            {doneFlag ? (
              <>
                <DateQuickInput
                  label="Tanggal Diberikan (YYYY-MM-DD)"
                  value={doneDateIso}
                  onChange={setDoneDateIso}
                  showMonthShortcut
                />

                <Text style={[styles.label, { color: theme.textMuted }]}>
                  Klinik / RS / Dokter Anak (opsional)
                </Text>
                <TextInput
                  value={clinic}
                  onChangeText={setClinic}
                  placeholder="Misal: RSIA / Posyandu / dr. Rina Sp.A"
                  placeholderTextColor={theme.tabInactive}
                  style={[
                    styles.input,
                    { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
                  ]}
                />

                <Text style={[styles.label, { color: theme.textMuted }]}>
                  Catatan / Merek / Reaksi KIPI (opsional)
                </Text>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="Misal: Infanrix Hexa, demam ringan malamnya"
                  placeholderTextColor={theme.tabInactive}
                  multiline
                  style={[
                    styles.input,
                    { minHeight: 64, backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
                  ]}
                />
              </>
            ) : (
              <>
                <Text style={[styles.label, { color: theme.textMuted }]}>
                  Notifikasi Pengingat (dikirim jam 08:00)
                </Text>
                <View style={styles.chipWrap}>
                  {REMINDER_OPTIONS.map((opt) => {
                    const active = reminderDays === opt.daysBefore;
                    return (
                      <Pressable
                        key={opt.label}
                        onPress={() => setReminderDays(opt.daysBefore)}
                        style={[
                          styles.pickChip,
                          { backgroundColor: active ? theme.primary : theme.soft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.pickChipTxt,
                            { color: active ? theme.onPrimary : theme.textMuted },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            <Pressable
              onPress={handleSaveDetail}
              style={[styles.saveBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.saveTxt, { color: theme.onPrimary }]}>
                {doneFlag ? 'Simpan Catatan Vaksin' : 'Simpan Pengingat'}
              </Text>
            </Pressable>
          </ScrollView>
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  secRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  secTitle: { fontFamily: FONTS.heading, fontSize: 17 },
  hint: { fontFamily: FONTS.body, fontSize: 12 },
  countPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  countTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  progressTrack: { height: 7, borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  infoBanner: { borderWidth: 1, borderRadius: 18, padding: 14, gap: 4 },
  infoTitle: { fontFamily: FONTS.headingSemi, fontSize: 13.5 },
  infoSub: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 17 },
  heroCard: { borderWidth: 1, borderRadius: 22, padding: 15, gap: 12 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  shieldBox: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  heroKicker: { fontFamily: FONTS.bodyBold, fontSize: 10.5, letterSpacing: 0.4 },
  heroName: { fontFamily: FONTS.heading, fontSize: 16, marginTop: 1 },
  heroSub: { fontFamily: FONTS.bodySemi, fontSize: 12, marginTop: 2 },
  notifActions: { flexDirection: 'row', gap: 8 },
  notifBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
  },
  notifBtnPrimaryTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  notifBtnSec: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
  },
  notifBtnSecTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  toastBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 14,
  },
  toastTxt: { fontFamily: FONTS.bodySemi, fontSize: 12, flex: 1 },
  filterRow: { gap: 8, paddingVertical: 2 },
  filterPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  filterTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  emptyCard: { borderWidth: 1, borderRadius: 18, padding: 20, alignItems: 'center' },
  emptyTxt: { fontFamily: FONTS.bodySemi, fontSize: 13 },
  groupBlock: { gap: 8, marginTop: 2 },
  groupTitle: { fontFamily: FONTS.headingSemi, fontSize: 13, paddingHorizontal: 2 },
  vaxCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 18,
    padding: 13,
  },
  checkDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vaxTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  vaxName: { fontFamily: FONTS.headingSemi, fontSize: 14 },
  vaxPrevents: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 16 },
  vaxMetaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 3 },
  badgePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeTxt: { fontFamily: FONTS.bodyBold, fontSize: 10.5 },
  catPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  catTxt: { fontFamily: FONTS.bodyBold, fontSize: 10 },
  dueDateMini: { fontFamily: FONTS.bodySemi, fontSize: 10.5 },
  bellPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
  },
  bellTxt: { fontFamily: FONTS.bodyBold, fontSize: 10.5 },
  disclaimer: { fontFamily: FONTS.body, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 6 },
  sheetBody: { gap: 11, paddingBottom: 12 },
  sheetKicker: { fontFamily: FONTS.bodyBold, fontSize: 11 },
  modalTitle: { fontFamily: FONTS.display, fontSize: 22 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  detailBox: { borderRadius: 16, padding: 13, gap: 4 },
  detailLabel: { fontFamily: FONTS.bodyBold, fontSize: 11 },
  detailVal: { fontFamily: FONTS.bodySemi, fontSize: 13.5 },
  detailNote: { fontFamily: FONTS.body, fontSize: 12, marginTop: 2 },
  dueRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  dueRowTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  label: { fontFamily: FONTS.bodySemi, fontSize: 12.5, marginTop: 2 },
  segRow: { flexDirection: 'row', gap: 8 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 14, alignItems: 'center' },
  segTxt: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  input: {
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pickChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999 },
  pickChipTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  saveBtn: { marginTop: 6, paddingVertical: 15, borderRadius: 18, alignItems: 'center' },
  saveTxt: { fontFamily: FONTS.heading, fontSize: 15 },
});
