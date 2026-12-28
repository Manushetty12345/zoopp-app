/**
 * booking/components/RadarAnimation.tsx
 * Dispatch Wave Radar Pulse with concentric animated rings in Zoopp Brand Colors
 */
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

type RingProps = { delay: number; opacity: number; color?: string };

function PulseRing({ delay, opacity, color = '#6F03A6' }: RingProps) {
  const scale = useRef(new Animated.Value(0.2)).current;
  const alpha = useRef(new Animated.Value(opacity)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1.4,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(alpha, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 0.2,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(alpha, {
            toValue: opacity,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [alpha, delay, opacity, scale]);

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          alignItems: 'center',
          justifyContent: 'center',
          opacity: alpha,
          transform: [{ scale }],
        },
      ]}>
      <Svg width={180} height={180} viewBox="0 0 200 200">
        <Circle cx={100} cy={100} r={85} stroke={color} strokeWidth={2.5} fill="none" />
      </Svg>
    </Animated.View>
  );
}

export default function RadarAnimation({ color = '#6F03A6', accentColor = '#38BDF8' }: { color?: string; accentColor?: string }) {
  return (
    <View style={ss.radarBox}>
      <PulseRing delay={0} opacity={0.8} color={color} />
      <PulseRing delay={600} opacity={0.5} color={color} />
      <PulseRing delay={1200} opacity={0.25} color={color} />

      {/* Center Snowflake / Reefer Beacon */}
      <View style={ss.radarCenter}>
        <Svg width={40} height={40} viewBox="0 0 40 40" fill="none">
          <Circle cx={20} cy={20} r={20} fill="#F3E8FF" />
          <Circle cx={20} cy={20} r={14} fill={color} />
          <Path
            d="M20 10v20M10 20h20M13 13l14 14M13 27l14-14"
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      </View>

      {/* Cross-hairs */}
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 180 180">
        <Line
          x1={90}
          y1={5}
          x2={90}
          y2={175}
          stroke={color}
          strokeWidth={0.8}
          strokeDasharray="4,4"
          opacity={0.35}
        />
        <Line
          x1={5}
          y1={90}
          x2={175}
          y2={90}
          stroke={color}
          strokeWidth={0.8}
          strokeDasharray="4,4"
          opacity={0.35}
        />
      </Svg>
    </View>
  );
}

const ss = StyleSheet.create({
  radarBox: {
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
    position: 'relative',
  },
  radarCenter: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6F03A6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
});
