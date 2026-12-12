import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

interface FoodIllustrationProps {
  emoji: string;
  color: string;
  tried: boolean;
  allergen?: boolean;
  size?: number;
}

export function FoodIllustration({
  emoji,
  color,
  tried,
  allergen,
  size = 44,
}: FoodIllustrationProps) {
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 48 48" style={StyleSheet.absoluteFill}>
        {/* Soft organic watercolor-like background circle */}
        <Circle
          cx="24"
          cy="24"
          r="21"
          fill={color}
          opacity={tried ? 0.22 : 0.11}
        />
        {/* Subtle inner highlight arc */}
        <Path
          d="M11 18 A15 15 0 0 1 32 10"
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          opacity={tried ? 0.45 : 0.2}
        />
        {/* Small decorative botanical dot */}
        <Circle
          cx="36"
          cy="35"
          r="2.4"
          fill={color}
          opacity={tried ? 0.4 : 0.15}
        />
      </Svg>

      <Text
        style={[
          styles.emoji,
          { fontSize: Math.round(size * 0.5), opacity: tried ? 1 : 0.62 },
        ]}
      >
        {emoji}
      </Text>

      {allergen ? (
        <View style={styles.allergenBadge}>
          <Text style={styles.allergenTxt}>!</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emoji: {
    textAlign: 'center',
  },
  allergenBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: '#D96857',
    alignItems: 'center',
    justifyContent: 'center',
  },
  allergenTxt: {
    color: '#FFFDF8',
    fontSize: 9.5,
    fontWeight: '800',
    lineHeight: 11,
  },
});
