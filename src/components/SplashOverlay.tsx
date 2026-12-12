import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { FONTS } from '../theme/tokens';

interface Props {
  ready: boolean;
}

export function SplashOverlay({ ready }: Props) {
  const [visible, setVisible] = useState(true);
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const emblemScale = useRef(new Animated.Value(0.92)).current;
  const emblemOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(emblemOpacity, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(emblemScale, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [emblemOpacity, emblemScale]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 460,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }).start(() => setVisible(false));
    }, 950);
    return () => clearTimeout(timer);
  }, [ready, containerOpacity]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.root, { opacity: containerOpacity }]} pointerEvents="auto">
      <Animated.View style={[styles.center, { opacity: emblemOpacity, transform: [{ scale: emblemScale }] }]}>
        <View style={styles.emblemWrap}>
          <Svg width={132} height={132} viewBox="0 0 1024 1024">
            <Circle cx="512" cy="512" r="360" fill="#F2E6D6" opacity={0.78} />
            <Path
              d="M512 730 C340 714 252 588 278 424 C292 336 360 290 438 320 C396 426 412 576 512 664 Z"
              fill="#4E7861"
            />
            <Path
              d="M512 730 C684 714 772 588 746 424 C732 336 664 290 586 320 C628 426 612 576 512 664 Z"
              fill="#7BA089"
            />
            <Circle cx="512" cy="502" r="96" fill="#D97757" />
            <Circle cx="486" cy="474" r="30" fill="#F2C14E" opacity={0.88} />
          </Svg>
        </View>
        <Text style={styles.title}>Dekap</Text>
        <Text style={styles.subtitle}>Tumbuh pelan, hangat, dan tenang</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#FAF5EC',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  center: {
    alignItems: 'center',
    gap: 10,
  },
  emblemWrap: {
    marginBottom: 4,
  },
  title: {
    fontFamily: FONTS.display,
    fontSize: 36,
    color: '#2D231E',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
    color: '#7A6E65',
  },
});
