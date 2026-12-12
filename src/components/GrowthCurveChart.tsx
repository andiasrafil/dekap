import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import { ChildGender, GrowthEntry } from '../types/dekap';
import { AppTheme, FONTS } from '../theme/tokens';
import {
  GrowthMetric,
  WHO_REFERENCE,
  evaluateWhoStatus,
  getAgeInMonths,
} from '../data/whoGrowth';

interface GrowthCurveChartProps {
  birthIso: string;
  gender: ChildGender;
  childName: string;
  entries: GrowthEntry[];
  theme: AppTheme;
}

const METRIC_META: Record<GrowthMetric, { label: string; unit: string; short: string }> = {
  weight: { label: 'Berat Badan', unit: 'kg', short: 'Berat' },
  height: { label: 'Tinggi Badan', unit: 'cm', short: 'Tinggi' },
  head: { label: 'Lingkar Kepala', unit: 'cm', short: 'L. Kepala' },
};

const CHART_HEIGHT = 205;
const PAD = { top: 18, right: 16, bottom: 28, left: 36 };

export function GrowthCurveChart({
  birthIso,
  gender,
  childName,
  entries,
  theme,
}: GrowthCurveChartProps) {
  const [metric, setMetric] = useState<GrowthMetric>('weight');
  const [width, setWidth] = useState(320);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.floor(e.nativeEvent.layout.width);
    if (w > 120 && w !== width) setWidth(w);
  };

  const dataPoints = useMemo(() => {
    return entries
      .map((e) => {
        const val =
          metric === 'weight' ? e.weightKg : metric === 'height' ? e.heightCm : e.headCm;
        if (val === undefined || !Number.isFinite(val)) return null;
        return {
          id: e.id,
          dateIso: e.dateIso,
          month: getAgeInMonths(birthIso, e.dateIso),
          value: val,
        };
      })
      .filter((p): p is NonNullable<typeof p> => p !== null)
      .sort((a, b) => a.month - b.month);
  }, [entries, metric, birthIso]);

  const maxAgeMonth = useMemo(() => {
    const maxData = dataPoints.reduce((acc, p) => Math.max(acc, p.month), 0);
    if (maxData <= 10) return 12;
    if (maxData <= 21) return 24;
    return 36;
  }, [dataPoints]);

  const whoSlice = useMemo(() => {
    return WHO_REFERENCE[metric][gender].filter((p) => p.month <= maxAgeMonth);
  }, [metric, gender, maxAgeMonth]);

  const { minY, maxY, yTicks } = useMemo(() => {
    const allVals = [
      ...whoSlice.flatMap((p) => [p.low, p.high]),
      ...dataPoints.map((p) => p.value),
    ];
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const padVal = Math.max(1, (rawMax - rawMin) * 0.12);
    const lo = Math.max(0, Math.floor(rawMin - padVal));
    const hi = Math.ceil(rawMax + padVal);
    const step = (hi - lo) / 4;
    const ticks = [0, 1, 2, 3, 4].map((i) => Math.round((lo + step * i) * 10) / 10);
    return { minY: lo, maxY: hi, yTicks: ticks };
  }, [whoSlice, dataPoints]);

  const plotW = Math.max(100, width - PAD.left - PAD.right);
  const plotH = CHART_HEIGHT - PAD.top - PAD.bottom;

  const toX = (m: number) => PAD.left + (Math.min(maxAgeMonth, Math.max(0, m)) / maxAgeMonth) * plotW;
  const toY = (v: number) => PAD.top + plotH - ((v - minY) / Math.max(0.1, maxY - minY)) * plotH;

  const bandPath = useMemo(() => {
    if (whoSlice.length < 2) return '';
    const upper = whoSlice.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.month).toFixed(1)} ${toY(p.high).toFixed(1)}`);
    const lower = [...whoSlice]
      .reverse()
      .map((p) => `L ${toX(p.month).toFixed(1)} ${toY(p.low).toFixed(1)}`);
    return `${upper.join(' ')} ${lower.join(' ')} Z`;
  }, [whoSlice, plotW, minY, maxY, maxAgeMonth]);

  const medianPath = useMemo(() => {
    if (whoSlice.length < 2) return '';
    return whoSlice
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.month).toFixed(1)} ${toY(p.median).toFixed(1)}`)
      .join(' ');
  }, [whoSlice, plotW, minY, maxY, maxAgeMonth]);

  const childLinePath = useMemo(() => {
    if (dataPoints.length < 2) return '';
    return dataPoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.month).toFixed(1)} ${toY(p.value).toFixed(1)}`)
      .join(' ');
  }, [dataPoints, plotW, minY, maxY, maxAgeMonth]);

  const xTicks = maxAgeMonth === 12 ? [0, 3, 6, 9, 12] : maxAgeMonth === 24 ? [0, 6, 12, 18, 24] : [0, 6, 12, 18, 24, 30, 36];

  const latestPoint = dataPoints[dataPoints.length - 1];
  const latestStatus = latestPoint
    ? evaluateWhoStatus(metric, gender, latestPoint.month, latestPoint.value)
    : null;

  const bandColor = theme.isNight ? '#5E9A7A' : '#4E7861';
  const lineColor = theme.warm;

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      {/* Metric switcher */}
      <View style={styles.metricRow}>
        {(['weight', 'height', 'head'] as GrowthMetric[]).map((m) => {
          const active = metric === m;
          return (
            <Pressable
              key={m}
              onPress={() => setMetric(m)}
              style={[
                styles.metricPill,
                {
                  backgroundColor: active ? theme.primary : theme.soft,
                },
              ]}
            >
              <Text
                style={[
                  styles.metricTxt,
                  { color: active ? theme.onPrimary : theme.textMuted },
                ]}
              >
                {METRIC_META[m].short}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Summary strip */}
      <View style={styles.summaryRow}>
        <View>
          <Text style={[styles.summaryTitle, { color: theme.textMuted }]}>
            {METRIC_META[metric].label} · {gender === 'boy' ? 'Laki-laki' : 'Perempuan'}
          </Text>
          <Text style={[styles.summaryVal, { color: theme.text }]}>
            {latestPoint ? `${latestPoint.value} ${METRIC_META[metric].unit}` : 'Belum ada data'}
          </Text>
        </View>
        {latestStatus && (
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor:
                  latestStatus.tone === 'normal' ? theme.primarySoft : theme.warmSoft,
              },
            ]}
          >
            <Text
              style={[
                styles.statusTxt,
                {
                  color:
                    latestStatus.tone === 'normal' ? theme.primaryText : theme.warm,
                },
              ]}
            >
              {latestStatus.label}
            </Text>
          </View>
        )}
      </View>

      {/* SVG Curve */}
      <View style={styles.chartWrap} onLayout={onLayout}>
        <Svg width={width} height={CHART_HEIGHT}>
          <Defs>
            <LinearGradient id="whoBandGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={bandColor} stopOpacity={theme.isNight ? 0.28 : 0.2} />
              <Stop offset="1" stopColor={bandColor} stopOpacity={theme.isNight ? 0.1 : 0.08} />
            </LinearGradient>
          </Defs>

          {/* Horizontal Grid + Y labels */}
          {yTicks.map((tick, idx) => {
            const y = toY(tick);
            return (
              <G key={`y-${idx}`}>
                <Line
                  x1={PAD.left}
                  y1={y}
                  x2={width - PAD.right}
                  y2={y}
                  stroke={theme.border}
                  strokeWidth={1}
                />
                <SvgText
                  x={PAD.left - 6}
                  y={y + 3.5}
                  fontSize={10}
                  fill={theme.textMuted}
                  textAnchor="end"
                >
                  {Number.isInteger(tick) ? tick : tick.toFixed(1)}
                </SvgText>
              </G>
            );
          })}

          {/* X Axis labels */}
          {xTicks.map((m) => {
            const x = toX(m);
            return (
              <SvgText
                key={`x-${m}`}
                x={x}
                y={CHART_HEIGHT - 8}
                fontSize={10}
                fill={theme.textMuted}
                textAnchor="middle"
              >
                {m}b
              </SvgText>
            );
          })}

          {/* WHO Normal Band (-2 SD to +2 SD) */}
          {bandPath ? <Path d={bandPath} fill="url(#whoBandGrad)" /> : null}

          {/* WHO Median Line */}
          {medianPath ? (
            <Path
              d={medianPath}
              fill="none"
              stroke={bandColor}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              opacity={0.75}
            />
          ) : null}

          {/* Child trajectory line */}
          {childLinePath ? (
            <Path
              d={childLinePath}
              fill="none"
              stroke={lineColor}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}

          {/* Child measurement points */}
          {dataPoints.map((p, idx) => {
            const cx = toX(p.month);
            const cy = toY(p.value);
            const isLast = idx === dataPoints.length - 1;
            return (
              <G key={p.id}>
                {isLast && (
                  <Circle cx={cx} cy={cy} r={8} fill={lineColor} opacity={0.2} />
                )}
                <Circle
                  cx={cx}
                  cy={cy}
                  r={isLast ? 5 : 3.8}
                  fill={lineColor}
                  stroke={theme.card}
                  strokeWidth={2}
                />
              </G>
            );
          })}
        </Svg>
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendBand, { backgroundColor: bandColor }]} />
          <Text style={[styles.legendTxt, { color: theme.textMuted }]}>Normal WHO (-2 s/d +2 SD)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: lineColor }]} />
          <Text style={[styles.legendTxt, { color: theme.textMuted }]}>{childName}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
    gap: 10,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metricPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: 'center',
  },
  metricTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  summaryTitle: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
  },
  summaryVal: {
    fontFamily: FONTS.heading,
    fontSize: 21,
  },
  statusPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusTxt: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11.5,
  },
  chartWrap: {
    width: '100%',
    height: CHART_HEIGHT,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendBand: {
    width: 14,
    height: 8,
    borderRadius: 4,
    opacity: 0.45,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendTxt: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
});
