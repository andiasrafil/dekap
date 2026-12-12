import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Trash2, X } from 'lucide-react-native';
import { useDekap } from '../store/DekapContext';
import { FONTS } from '../theme/tokens';
import { ChildGender, ChildProfile, ChildStatus } from '../types/dekap';
import { BottomSheet } from './BottomSheet';
import { DateQuickInput } from './DateQuickInput';

interface Props {
  visible: boolean;
  onClose: () => void;
  editingChild?: ChildProfile | null;
}

const ACCENTS = ['#4E7861', '#D97757', '#7A6694', '#D49B35'];

export function AddChildModal({ visible, onClose, editingChild }: Props) {
  const { theme, children, addChild, updateChild, deleteChild } = useDekap();
  const isEditing = !!editingChild;

  const [name, setName] = useState('');
  const [status, setStatus] = useState<ChildStatus>('born');
  const [gender, setGender] = useState<ChildGender>('girl');
  const [dateIso, setDateIso] = useState('2025-06-15');
  const [accentColor, setAccentColor] = useState(ACCENTS[0]);

  useEffect(() => {
    if (!visible) return;
    if (editingChild) {
      setName(editingChild.name);
      setStatus(editingChild.status);
      setGender(editingChild.gender ?? 'girl');
      setDateIso(editingChild.dateIso);
      setAccentColor(editingChild.accentColor);
    } else {
      setName('');
      setStatus('born');
      setGender('girl');
      setDateIso(new Date().toISOString().slice(0, 10));
      setAccentColor(ACCENTS[children.length % ACCENTS.length]);
    }
  }, [visible, editingChild, children.length]);

  const handleSave = () => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(dateIso)
      ? dateIso
      : new Date().toISOString().slice(0, 10);

    if (editingChild) {
      updateChild(editingChild.id, {
        name: cleanName,
        status,
        gender: status === 'born' ? gender : undefined,
        dateIso: validDate,
        accentColor,
        kickCountToday: status === 'pregnant' ? (editingChild.kickCountToday ?? 0) : undefined,
        hospitalBagChecked: status === 'pregnant' ? (editingChild.hospitalBagChecked ?? []) : undefined,
      });
    } else {
      addChild({
        name: cleanName,
        status,
        gender: status === 'born' ? gender : undefined,
        dateIso: validDate,
        accentColor,
        kickCountToday: status === 'pregnant' ? 0 : undefined,
        hospitalBagChecked: status === 'pregnant' ? [] : undefined,
      });
    }
    onClose();
  };

  const handleDelete = () => {
    if (!editingChild) return;
    if (children.length <= 1) {
      Alert.alert('Tidak bisa menghapus', 'Minimal harus ada 1 profil anak di aplikasi.');
      return;
    }
    Alert.alert(
      `Hapus profil ${editingChild.name}?`,
      'Profil ini akan dihapus dari daftar anak. Aksi ini tidak bisa dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            deleteChild(editingChild.id);
            onClose();
          },
        },
      ]
    );
  };

  const transitioningToBorn = editingChild?.status === 'pregnant' && status === 'born';

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.sheetBody}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>
            {isEditing ? `Edit Profil ${editingChild.name}` : 'Tambah Profil Anak'}
          </Text>
          <Pressable onPress={onClose} hitSlop={12} style={[styles.closeBtn, { backgroundColor: theme.soft }]}>
            <X size={18} color={theme.text} />
          </Pressable>
        </View>

        <View style={styles.segmentRow}>
          {(['born', 'pregnant'] as ChildStatus[]).map((st) => {
            const active = status === st;
            return (
              <Pressable
                key={st}
                onPress={() => {
                  setStatus(st);
                  if (!isEditing) {
                    setDateIso(st === 'pregnant' ? '2027-04-01' : new Date().toISOString().slice(0, 10));
                  } else if (editingChild?.status === 'pregnant' && st === 'born') {
                    setDateIso(new Date().toISOString().slice(0, 10));
                  }
                }}
                style={[
                  styles.segBtn,
                  { backgroundColor: active ? theme.primary : theme.soft },
                ]}
              >
                <Text
                  style={[
                    styles.segText,
                    { color: active ? theme.onPrimary : theme.textMuted },
                  ]}
                >
                  {st === 'born' ? 'Sudah Lahir' : 'Dalam Kandungan'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {transitioningToBorn && (
          <View style={[styles.birthBanner, { backgroundColor: theme.primarySoft }]}>
            <Text style={[styles.birthBannerTxt, { color: theme.primaryText }]}>
              Selamat atas kelahiran si kecil! Lengkapi tanggal lahir & jenis kelamin untuk mengaktifkan Kurva WHO, Vaksin IDAI, dan KPSP.
            </Text>
          </View>
        )}

        {status === 'born' && (
          <>
            <Text style={[styles.label, { color: theme.textMuted }]}>Jenis kelamin (untuk kurva WHO)</Text>
            <View style={styles.segmentRow}>
              {(['girl', 'boy'] as ChildGender[]).map((g) => {
                const active = gender === g;
                return (
                  <Pressable
                    key={g}
                    onPress={() => setGender(g)}
                    style={[
                      styles.segBtn,
                      {
                        backgroundColor: active ? theme.primarySoft : theme.soft,
                        borderWidth: 1,
                        borderColor: active ? theme.primary : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[styles.segText, { color: active ? theme.primaryText : theme.textMuted }]}>
                      {g === 'girl' ? 'Perempuan' : 'Laki-laki'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        <Text style={[styles.label, { color: theme.textMuted }]}>Nama panggilan</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={status === 'pregnant' ? 'Misal: Calon Adik' : 'Misal: Kala / Nara'}
          placeholderTextColor={theme.tabInactive}
          style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
        />

        <DateQuickInput
          label={
            status === 'pregnant'
              ? 'Hari Perkiraan Lahir (YYYY-MM-DD)'
              : 'Tanggal Lahir (YYYY-MM-DD)'
          }
          value={dateIso}
          onChange={setDateIso}
        />

        <Text style={[styles.label, { color: theme.textMuted }]}>Warna penanda</Text>
        <View style={styles.colorRow}>
          {ACCENTS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setAccentColor(c)}
              style={[
                styles.colorDot,
                { backgroundColor: c, borderWidth: accentColor === c ? 3 : 0, borderColor: theme.text },
              ]}
            />
          ))}
        </View>

        <Pressable
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: theme.primary, opacity: name.trim() ? 1 : 0.45 }]}
        >
          <Text style={[styles.saveText, { color: theme.onPrimary }]}>
            {isEditing ? 'Simpan Perubahan' : 'Simpan Profil'}
          </Text>
        </Pressable>

        {isEditing && children.length > 1 && (
          <Pressable
            onPress={handleDelete}
            style={[styles.deleteBtn, { borderColor: '#D96857' }]}
          >
            <Trash2 size={15} color="#D96857" />
            <Text style={styles.deleteText}>Hapus Profil Ini</Text>
          </Pressable>
        )}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBody: { gap: 12, paddingBottom: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontFamily: FONTS.display, fontSize: 22 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  segmentRow: { flexDirection: 'row', gap: 10 },
  segBtn: { flex: 1, paddingVertical: 11, borderRadius: 16, alignItems: 'center' },
  segText: { fontFamily: FONTS.bodyBold, fontSize: 13 },
  birthBanner: { padding: 12, borderRadius: 14 },
  birthBannerTxt: { fontFamily: FONTS.bodySemi, fontSize: 12, lineHeight: 17 },
  label: { fontFamily: FONTS.bodySemi, fontSize: 12.5, marginTop: 2 },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONTS.bodySemi,
    fontSize: 15,
  },
  colorRow: { flexDirection: 'row', gap: 14, marginVertical: 4 },
  colorDot: { width: 34, height: 34, borderRadius: 17 },
  saveBtn: { marginTop: 6, paddingVertical: 15, borderRadius: 18, alignItems: 'center' },
  saveText: { fontFamily: FONTS.heading, fontSize: 15 },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  deleteText: { fontFamily: FONTS.bodyBold, fontSize: 13, color: '#D96857' },
});
