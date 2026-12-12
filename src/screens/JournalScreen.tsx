import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Plus, Sparkles, Trash2, X } from 'lucide-react-native';
import { useDekap } from '../store/DekapContext';
import { FONTS } from '../theme/tokens';
import { JournalEntry } from '../types/dekap';
import { BottomSheet } from '../components/BottomSheet';

const TINTS = ['#F6E6D4', '#E3EFE8', '#FBF0D9', '#EFE6F5'];

export function JournalScreen() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const { children, activeChild, theme, journal, addJournalEntry, deleteJournalEntry } = useDekap();

  const [scope, setScope] = useState<'family' | 'child'>('family');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);

  const visibleEntries = useMemo(() => {
    if (scope === 'family') return journal;
    return journal.filter((j) => j.childId === activeChild.id);
  }, [journal, scope, activeChild.id]);

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      setPhotoUri(res.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (!title.trim()) return;
    addJournalEntry({
      childId: activeChild.id,
      title: title.trim(),
      note: note.trim(),
      dateIso: new Date().toISOString().slice(0, 10),
      photoUri,
      tint: TINTS[journal.length % TINTS.length],
      tag: activeChild.name,
    });
    setTitle('');
    setNote('');
    setPhotoUri(undefined);
    setModalOpen(false);
  };

  const childNameById = (id: string) => children.find((c) => c.id === id)?.name ?? 'Keluarga';

  const confirmDelete = (entry: JournalEntry) => {
    Alert.alert(
      'Hapus kenangan ini?',
      `"${entry.title}" akan dihapus dari Buku Kenangan.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            deleteJournalEntry(entry.id);
            setSelectedEntry(null);
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.canvas }]}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageHead}>
        <Text style={[styles.pageTitle, { color: theme.text }]}>Buku Kenangan</Text>
        <View style={styles.scopeRow}>
          {(['family', 'child'] as const).map((sc) => {
            const on = scope === sc;
            return (
              <Pressable
                key={sc}
                onPress={() => setScope(sc)}
                style={[
                  styles.scopePill,
                  { backgroundColor: on ? theme.primary : theme.card, borderColor: theme.border },
                ]}
              >
                <Text style={[styles.scopeTxt, { color: on ? theme.onPrimary : theme.textMuted }]}>
                  {sc === 'family' ? 'Keluarga' : activeChild.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable onPress={() => setModalOpen(true)} style={[styles.addBanner, { backgroundColor: theme.primary }]}>
        <Plus size={18} color={theme.onPrimary} />
        <Text style={[styles.addBannerTxt, { color: theme.onPrimary }]}>Simpan Foto & Cerita Hari Ini</Text>
      </Pressable>

      <View style={styles.grid}>
        {visibleEntries.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => setSelectedEntry(item)}
            style={[
              styles.card,
              {
                width: isTablet ? '31.5%' : '48%',
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={[styles.photoBox, { backgroundColor: theme.isNight ? theme.soft : item.tint }]}>
              {item.photoUri ? (
                <Image source={{ uri: item.photoUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
              ) : (
                <Sparkles size={28} color={theme.primary} />
              )}
            </View>
            <Text style={[styles.cap, { color: theme.text }]} numberOfLines={2}>
              {item.title}
            </Text>
            {item.note ? (
              <Text style={[styles.note, { color: theme.textMuted }]} numberOfLines={2}>
                {item.note}
              </Text>
            ) : null}
            <Text style={[styles.date, { color: theme.tabInactive }]}>
              {item.dateIso} · {childNameById(item.childId)}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Detail Kenangan BottomSheet */}
      <BottomSheet visible={!!selectedEntry} onClose={() => setSelectedEntry(null)}>
        {selectedEntry && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetBody}>
            <View style={styles.pageHead}>
              <Text style={[styles.detailMeta, { color: theme.primary }]}>
                {selectedEntry.dateIso} · {childNameById(selectedEntry.childId)}
              </Text>
              <Pressable
                onPress={() => setSelectedEntry(null)}
                style={[styles.closeBtn, { backgroundColor: theme.soft }]}
              >
                <X size={18} color={theme.text} />
              </Pressable>
            </View>

            {selectedEntry.photoUri ? (
              <View style={styles.detailPhotoWrap}>
                <Image
                  source={{ uri: selectedEntry.photoUri }}
                  style={styles.detailPhoto}
                  contentFit="cover"
                />
              </View>
            ) : null}

            <Text style={[styles.detailTitle, { color: theme.text }]}>{selectedEntry.title}</Text>
            {selectedEntry.note ? (
              <Text style={[styles.detailNote, { color: theme.textMuted }]}>
                {selectedEntry.note}
              </Text>
            ) : null}

            <Pressable
              onPress={() => confirmDelete(selectedEntry)}
              style={[styles.delBtn, { borderColor: '#D96857' }]}
            >
              <Trash2 size={15} color="#D96857" />
              <Text style={styles.delTxt}>Hapus Momen</Text>
            </Pressable>
          </ScrollView>
        )}
      </BottomSheet>

      <BottomSheet visible={modalOpen} onClose={() => setModalOpen(false)}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetBody} keyboardShouldPersistTaps="handled">
            <View style={styles.pageHead}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Momen Baru · {activeChild.name}</Text>
              <Pressable onPress={() => setModalOpen(false)} style={[styles.closeBtn, { backgroundColor: theme.soft }]}>
                <X size={18} color={theme.text} />
              </Pressable>
            </View>

            <Pressable onPress={pickPhoto} style={[styles.pickBtn, { backgroundColor: theme.soft, borderColor: theme.border }]}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.previewImg} contentFit="cover" />
              ) : (
                <View style={styles.pickInner}>
                  <Camera size={22} color={theme.primary} />
                  <Text style={[styles.pickTxt, { color: theme.text }]}>Pilih Foto dari Galeri (Privat di HP)</Text>
                </View>
              )}
            </Pressable>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Judul momen (misal: Pertama kali jalan!)"
              placeholderTextColor={theme.tabInactive}
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Cerita singkat atau kutipan lucu..."
              placeholderTextColor={theme.tabInactive}
              multiline
              style={[styles.input, { minHeight: 80, backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
            />

            <Pressable
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: theme.primary, opacity: title.trim() ? 1 : 0.45 }]}
            >
              <Text style={[styles.saveTxt, { color: theme.onPrimary }]}>Simpan ke Buku Kenangan</Text>
            </Pressable>
        </ScrollView>
      </BottomSheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: 20, gap: 16, paddingBottom: 40 },
  pageHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  pageTitle: { fontFamily: FONTS.display, fontSize: 28 },
  scopeRow: { flexDirection: 'row', gap: 6 },
  scopePill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  scopeTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  addBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 18,
  },
  addBannerTxt: { fontFamily: FONTS.heading, fontSize: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { borderWidth: 1, borderRadius: 22, padding: 10, gap: 6 },
  photoBox: { height: 126, borderRadius: 15, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  cap: { fontFamily: FONTS.headingSemi, fontSize: 13.5, paddingHorizontal: 2 },
  note: { fontFamily: FONTS.body, fontSize: 11.5, paddingHorizontal: 2, lineHeight: 16 },
  date: { fontFamily: FONTS.bodySemi, fontSize: 10.5, paddingHorizontal: 2, marginTop: 2 },
  sheetBody: { gap: 12 },
  modalTitle: { fontFamily: FONTS.display, fontSize: 21 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  pickBtn: { height: 124, borderRadius: 18, borderWidth: 1, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  pickInner: { alignItems: 'center', gap: 8 },
  pickTxt: { fontFamily: FONTS.bodySemi, fontSize: 13 },
  previewImg: { width: '100%', height: '100%' },
  input: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontFamily: FONTS.bodySemi, fontSize: 14.5 },
  saveBtn: { marginTop: 4, paddingVertical: 15, borderRadius: 18, alignItems: 'center' },
  saveTxt: { fontFamily: FONTS.heading, fontSize: 15 },
  detailMeta: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  detailPhotoWrap: { height: 240, borderRadius: 20, overflow: 'hidden' },
  detailPhoto: { width: '100%', height: '100%' },
  detailTitle: { fontFamily: FONTS.display, fontSize: 23, lineHeight: 29 },
  detailNote: { fontFamily: FONTS.body, fontSize: 14.5, lineHeight: 22 },
  delBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 6,
  },
  delTxt: { fontFamily: FONTS.bodyBold, fontSize: 13, color: '#D96857' },
});
