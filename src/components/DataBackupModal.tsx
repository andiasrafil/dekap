import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Download, Shield, Upload, X } from 'lucide-react-native';
import { useDekap } from '../store/DekapContext';
import { FONTS } from '../theme/tokens';
import { BottomSheet } from './BottomSheet';

interface DataBackupModalProps {
  visible: boolean;
  onClose: () => void;
}

export function DataBackupModal({ visible, onClose }: DataBackupModalProps) {
  const { theme, exportBackupJson, importBackupJson } = useDekap();
  const [restoreText, setRestoreText] = useState('');

  const handleExport = async () => {
    try {
      const json = exportBackupJson();
      await Share.share({
        title: `Backup Dekap ${new Date().toISOString().slice(0, 10)}`,
        message: json,
      });
    } catch {
      Alert.alert('Gagal membagikan', 'Tidak dapat membuka menu berbagi di perangkat ini.');
    }
  };

  const handleRestore = () => {
    if (!restoreText.trim()) return;
    Alert.alert(
      'Pulihkan Data Backup?',
      'Data di perangkat saat ini akan diganti dengan data dari teks backup yang kamu tempel.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Pulihkan',
          onPress: () => {
            const res = importBackupJson(restoreText);
            if (res.ok) {
              setRestoreText('');
              Alert.alert('Berhasil!', 'Data keluarga berhasil dipulihkan.');
              onClose();
            } else {
              Alert.alert('Gagal Memulihkan', res.error ?? 'Format backup tidak valid.');
            }
          },
        },
      ]
    );
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Backup Data Privat</Text>
          <Pressable onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.soft }]}>
            <X size={18} color={theme.text} />
          </Pressable>
        </View>

        <View style={[styles.infoBox, { backgroundColor: theme.primarySoft }]}>
          <Shield size={16} color={theme.primaryText} />
          <Text style={[styles.infoTxt, { color: theme.primaryText }]}>
            Semua data Dekap tersimpan 100% offline di HP ini. Simpan salinan backup ke Notes, Files, atau iCloud secara berkala agar aman saat ganti HP.
          </Text>
        </View>

        <Pressable onPress={handleExport} style={[styles.primaryBtn, { backgroundColor: theme.primary }]}>
          <Upload size={16} color={theme.onPrimary} />
          <Text style={[styles.primaryTxt, { color: theme.onPrimary }]}>
            Bagikan / Simpan Backup (JSON)
          </Text>
        </Pressable>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <Text style={[styles.label, { color: theme.text }]}>Pulihkan dari Backup (Restore)</Text>
        <Text style={[styles.sub, { color: theme.textMuted }]}>
          Tempel teks JSON backup sebelumnya di bawah ini lalu ketuk Pulihkan.
        </Text>

        <TextInput
          value={restoreText}
          onChangeText={setRestoreText}
          placeholder='{"app":"Dekap","version":1,...}'
          placeholderTextColor={theme.tabInactive}
          multiline
          style={[
            styles.input,
            { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
          ]}
        />

        <Pressable
          onPress={handleRestore}
          style={[
            styles.secBtn,
            {
              backgroundColor: theme.soft,
              opacity: restoreText.trim() ? 1 : 0.45,
            },
          ]}
        >
          <Download size={15} color={theme.text} />
          <Text style={[styles.secTxt, { color: theme.text }]}>Pulihkan Data</Text>
        </Pressable>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12, paddingBottom: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: FONTS.display, fontSize: 22 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  infoBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 13, borderRadius: 16 },
  infoTxt: { fontFamily: FONTS.bodySemi, fontSize: 12, flex: 1, lineHeight: 17 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 18,
  },
  primaryTxt: { fontFamily: FONTS.heading, fontSize: 14 },
  divider: { height: 1, marginVertical: 4 },
  label: { fontFamily: FONTS.headingSemi, fontSize: 14 },
  sub: { fontFamily: FONTS.body, fontSize: 12, marginTop: -6 },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    minHeight: 88,
    fontFamily: FONTS.body,
    fontSize: 12,
    textAlignVertical: 'top',
  },
  secBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    borderRadius: 16,
  },
  secTxt: { fontFamily: FONTS.headingSemi, fontSize: 13.5 },
});
