import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { STORYBOOK_ART } from '../theme/tokens';
import { RhythmMode } from '../types/dekap';

type SceneKey = 'morning' | 'sunset' | 'night' | 'pregnancy';

interface AnimatedHeroBackdropProps {
  rhythm: RhythmMode;
  isPregnancy: boolean;
}

function getScene(rhythm: RhythmMode, isPregnancy: boolean): SceneKey {
  if (rhythm === 'sleep') return 'night';
  if (isPregnancy) return 'pregnancy';
  return rhythm === 'active' ? 'morning' : 'sunset';
}

export function AnimatedHeroBackdrop({ rhythm, isPregnancy }: AnimatedHeroBackdropProps) {
  const scene = getScene(rhythm, isPregnancy);

  // Layer opacities
  const morningOp = useRef(new Animated.Value(scene === 'morning' ? 1 : 0)).current;
  const sunsetOp = useRef(new Animated.Value(scene === 'sunset' ? 1 : 0)).current;
  const nightOp = useRef(new Animated.Value(scene === 'night' ? 1 : 0)).current;
  const pregOp = useRef(new Animated.Value(scene === 'pregnancy' ? 1 : 0)).current;

  // Gentle scale settle on scene switch
  const artScale = useRef(new Animated.Value(1)).current;

  // Sun animated coordinates & opacity
  const sunX = useRef(
    new Animated.Value(scene === 'morning' ? 115 : scene === 'sunset' ? 0 : -125)
  ).current;
  const sunY = useRef(
    new Animated.Value(scene === 'morning' ? -105 : scene === 'sunset' ? -64 : 88)
  ).current;
  const sunScale = useRef(
    new Animated.Value(scene === 'morning' ? 0.86 : scene === 'sunset' ? 1.05 : 0.7)
  ).current;
  const sunOp = useRef(
    new Animated.Value(scene === 'morning' ? 0.76 : scene === 'sunset' ? 1 : 0)
  ).current;

  // Crescent Moon animated coordinates, rotation & opacity
  const moonX = useRef(new Animated.Value(scene === 'night' ? 84 : 132)).current;
  const moonY = useRef(new Animated.Value(scene === 'night' ? -72 : 95)).current;
  const moonRot = useRef(new Animated.Value(scene === 'night' ? 0 : -28)).current;
  const moonScale = useRef(new Animated.Value(scene === 'night' ? 1 : 0.68)).current;
  const moonOp = useRef(new Animated.Value(scene === 'night' ? 1 : 0)).current;

  // Calm ambient pulse for stars & celestial glow
  const twinkleA = useRef(new Animated.Value(0.3)).current;
  const twinkleB = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    const loopA = Animated.loop(
      Animated.sequence([
        Animated.timing(twinkleA, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(twinkleA, {
          toValue: 0.25,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    const loopB = Animated.loop(
      Animated.sequence([
        Animated.timing(twinkleB, {
          toValue: 0.2,
          duration: 3100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(twinkleB, {
          toValue: 1,
          duration: 3100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loopA.start();
    loopB.start();
    return () => {
      loopA.stop();
      loopB.stop();
    };
  }, [twinkleA, twinkleB]);

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);
    const dur = 850;

    artScale.setValue(1.035);

    const sunTarget =
      scene === 'morning'
        ? { x: 115, y: -105, scale: 0.86, op: 0.76 }
        : scene === 'sunset'
        ? { x: 0, y: -64, scale: 1.05, op: 1 }
        : { x: -125, y: 88, scale: 0.7, op: 0 };

    const moonTarget =
      scene === 'night'
        ? { x: 84, y: -72, rot: 0, scale: 1, op: 1 }
        : { x: 132, y: 95, rot: -28, scale: 0.68, op: 0 };

    Animated.parallel([
      Animated.timing(morningOp, { toValue: scene === 'morning' ? 1 : 0, duration: dur, easing: ease, useNativeDriver: true }),
      Animated.timing(sunsetOp, { toValue: scene === 'sunset' ? 1 : 0, duration: dur, easing: ease, useNativeDriver: true }),
      Animated.timing(nightOp, { toValue: scene === 'night' ? 1 : 0, duration: dur, easing: ease, useNativeDriver: true }),
      Animated.timing(pregOp, { toValue: scene === 'pregnancy' ? 1 : 0, duration: dur, easing: ease, useNativeDriver: true }),
      Animated.timing(artScale, { toValue: 1, duration: 1000, easing: ease, useNativeDriver: true }),

      Animated.timing(sunX, { toValue: sunTarget.x, duration: 950, easing: ease, useNativeDriver: true }),
      Animated.timing(sunY, { toValue: sunTarget.y, duration: 950, easing: ease, useNativeDriver: true }),
      Animated.timing(sunScale, { toValue: sunTarget.scale, duration: 950, easing: ease, useNativeDriver: true }),
      Animated.timing(sunOp, { toValue: sunTarget.op, duration: 680, easing: ease, useNativeDriver: true }),

      Animated.timing(moonX, { toValue: moonTarget.x, duration: 950, easing: ease, useNativeDriver: true }),
      Animated.timing(moonY, { toValue: moonTarget.y, duration: 950, easing: ease, useNativeDriver: true }),
      Animated.timing(moonRot, { toValue: moonTarget.rot, duration: 950, easing: ease, useNativeDriver: true }),
      Animated.timing(moonScale, { toValue: moonTarget.scale, duration: 950, easing: ease, useNativeDriver: true }),
      Animated.timing(moonOp, { toValue: moonTarget.op, duration: 680, easing: ease, useNativeDriver: true }),
    ]).start();
  }, [
    scene,
    morningOp,
    sunsetOp,
    nightOp,
    pregOp,
    artScale,
    sunX,
    sunY,
    sunScale,
    sunOp,
    moonX,
    moonY,
    moonRot,
    moonScale,
    moonOp,
  ]);

  const moonRotateDeg = moonRot.interpolate({
    inputRange: [-30, 0],
    outputRange: ['-30deg', '0deg'],
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Stacked storybook illustrations for flicker-free crossfade */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: morningOp, transform: [{ scale: artScale }] }]}>
        <Image source={STORYBOOK_ART.morning} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: sunsetOp, transform: [{ scale: artScale }] }]}>
        <Image source={STORYBOOK_ART.sunset} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: nightOp, transform: [{ scale: artScale }] }]}>
        <Image source={STORYBOOK_ART.night} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: pregOp, transform: [{ scale: artScale }] }]}>
        <Image source={STORYBOOK_ART.pregnancy} style={StyleSheet.absoluteFill} contentFit="cover" />
      </Animated.View>

      {/* Subtle twinkling stars at night */}
      <Animated.View style={[styles.starsLayer, { opacity: nightOp }]}>
        <Animated.View style={[styles.starDot, { top: 44, left: '26%', opacity: twinkleA }]} />
        <Animated.View style={[styles.starDotSm, { top: 68, left: '46%', opacity: twinkleB }]} />
        <Animated.View style={[styles.starDot, { top: 38, left: '84%', opacity: twinkleA }]} />
        <Animated.View style={[styles.starDotSm, { top: 92, left: '16%', opacity: twinkleB }]} />
        <Animated.View style={[styles.starDotSm, { top: 132, left: '62%', opacity: twinkleA }]} />
      </Animated.View>

      {/* Celestial Arc Layer clipped to upper sky so setting sun/moon tucks behind hills */}
      <View style={styles.skyClip}>
        {/* Animated Glowing Sun */}
        <Animated.View
          style={[
            styles.celestialCenter,
            {
              width: 144,
              height: 144,
              marginLeft: -72,
              marginTop: -72,
              opacity: sunOp,
              transform: [{ translateX: sunX }, { translateY: sunY }, { scale: sunScale }],
            },
          ]}
        >
          <Svg width={144} height={144} viewBox="0 0 144 144">
            <Defs>
              <RadialGradient id="dekapSunHalo" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#FFF2B8" stopOpacity="0.72" />
                <Stop offset="48%" stopColor="#FAD48B" stopOpacity="0.34" />
                <Stop offset="100%" stopColor="#FAD48B" stopOpacity="0" />
              </RadialGradient>
              <RadialGradient id="dekapSunCore" cx="42%" cy="38%" r="58%">
                <Stop offset="0%" stopColor="#FDE084" />
                <Stop offset="100%" stopColor="#F2B94B" />
              </RadialGradient>
            </Defs>
            <Circle cx="72" cy="72" r="70" fill="url(#dekapSunHalo)" />
            <Circle cx="72" cy="72" r="30" fill="url(#dekapSunCore)" />
          </Svg>
        </Animated.View>

        {/* Animated Glowing Crescent Moon */}
        <Animated.View
          style={[
            styles.celestialCenter,
            {
              width: 124,
              height: 124,
              marginLeft: -62,
              marginTop: -62,
              opacity: moonOp,
              transform: [
                { translateX: moonX },
                { translateY: moonY },
                { rotate: moonRotateDeg },
                { scale: moonScale },
              ],
            },
          ]}
        >
          <Svg width={124} height={124} viewBox="0 0 124 124">
            <Defs>
              <RadialGradient id="dekapMoonHalo" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#FCE09B" stopOpacity="0.52" />
                <Stop offset="52%" stopColor="#F2C879" stopOpacity="0.18" />
                <Stop offset="100%" stopColor="#F2C879" stopOpacity="0" />
              </RadialGradient>
              <LinearGradient id="dekapMoonFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#FFF0C4" />
                <Stop offset="100%" stopColor="#F3C978" />
              </LinearGradient>
            </Defs>
            <Circle cx="62" cy="62" r="58" fill="url(#dekapMoonHalo)" />
            <Path
              d="M70 29 A28 28 0 1 0 86 77 A22 22 0 1 1 70 29 Z"
              fill="url(#dekapMoonFill)"
            />
          </Svg>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skyClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '62%',
    overflow: 'hidden',
  },
  celestialCenter: {
    position: 'absolute',
    left: '50%',
    top: '68%',
  },
  starsLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '58%',
  },
  starDot: {
    position: 'absolute',
    width: 4.5,
    height: 4.5,
    borderRadius: 2.5,
    backgroundColor: '#FFF3C8',
  },
  starDotSm: {
    position: 'absolute',
    width: 3.2,
    height: 3.2,
    borderRadius: 2,
    backgroundColor: '#FFE6A8',
  },
});
