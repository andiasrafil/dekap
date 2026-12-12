import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDekap } from '../store/DekapContext';
import { FONTS } from '../theme/tokens';
import { formatShortIdDate } from '../data/idaiVaccines';

interface DateQuickInputProps {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  showMonthShortcut?: boolean;
}

function isoOffsetDays(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

export function DateQuickInput({
  label,
  value,
  onChange,
  showMonthShortcut = false,
}: DateQuickInputProps) {
  const { theme } = useDekap();

  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : null;
  const preview =
    parsed && Number.isFinite(parsed.getTime()) ? formatShortIdDate(parsed) : null;

  const presets = showMonthShortcut
    ? [
        { label: 'Hari Ini', iso: isoOffsetDays(0) },
        { label: 'Kemarin', iso: isoOffsetDays(-1) },
        { label: '1 Mgg Lalu', iso: isoOffsetDays(-7) },
        { label: '1 Bln Lalu', iso: isoOffsetDays(-30) },
      ]
    : [
        { label: 'Hari Ini', iso: isoOffsetDays(0) },
        { label: 'Kemarin', iso: isoOffsetDays(-1) },
      ];

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: theme.textMuted }]}>{label}</Text>
        {preview ? (
          <Text style={[styles.preview, { color: theme.primary }]}>{preview}</Text>
        ) : null}
      </View>

      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={theme.tabInactive}
        keyboardType="numbers-and-punctuation"
        style={[
          styles.input,
          { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
        ]}
      />

      <View style={styles.presetRow}>
        {presets.map((p) => {
          const active = value === p.iso;
          return (
            <Pressable
              key={p.label}
              onPress={() => onChange(p.iso)}
              style={[
                styles.chip,
                { backgroundColor: active ? theme.primarySoft : theme.soft },
              ]}
            >
              <Text
                style={[
                  styles.chipTxt,
                  { color: active ? theme.primaryText : theme.textMuted },
                ]}
              >
                {p.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: FONTS.bodySemi, fontSize: 12.5 },
  preview: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  input: {
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontFamily: FONTS.bodySemi,
    fontSize: 14.5,
  },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  chipTxt: { fontFamily: FONTS.bodyBold, fontSize: 11 },
});
