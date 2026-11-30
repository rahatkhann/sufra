// The score picker on the rate sheet: drag (or tap) along a track from 1 to 5 in half steps.
// The thumb follows your finger exactly, a bubble above it shows the score you'd post, and on
// release it springs to the nearest half step. One selection haptic per step crossed.
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { SPRING, duration } from '../motion';
import { color, font } from '../theme';

const MIN = 1;
const MAX = 5;
const STEP = 0.5;
const TRACK_H = 48;
const THUMB = 40;
const INSET = 4; // thumb's gap to the track ends

const snap = (v: number) => Math.min(MAX, Math.max(MIN, Math.round(v / STEP) * STEP));

export function ScoreSlider({ value, onChange }: { value?: number; onChange: (v: number) => void }) {
  const reduced = useReducedMotion();
  const [w, setW] = useState(0);
  const [live, setLive] = useState<number | undefined>(value);
  const x = useSharedValue(-1);
  const dragging = useSharedValue(0);
  const started = useSharedValue(value != null ? 1 : 0);

  // Track geometry: where the thumb's centre sits for a score, and the reverse.
  const lo = INSET + THUMB / 2;
  const span = Math.max(1, w - lo * 2);
  const xOf = (v: number) => lo + ((v - MIN) / (MAX - MIN)) * span;
  const vOf = (px: number) => MIN + ((px - lo) / span) * (MAX - MIN);
  const clampX = (px: number) => Math.min(lo + span, Math.max(lo, px));

  const geo = useRef({ xOf, vOf, clampX });
  geo.current = { xOf, vOf, clampX };
  const liveRef = useRef(live);
  liveRef.current = live;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Place the thumb once the track is measured, and follow outside changes (re-rating).
  useEffect(() => {
    if (!w) return;
    const target = xOf(value ?? 3);
    x.value = x.value < 0 || reduced ? target : withSpring(target, SPRING);
  }, [w, value]); // eslint-disable-line react-hooks/exhaustive-deps

  const setFromX = (px: number) => {
    const g = geo.current;
    const cx = g.clampX(px);
    x.value = cx;
    const v = snap(g.vOf(cx));
    if (v !== liveRef.current) {
      if (Platform.OS !== 'web') Haptics.selectionAsync();
      setLive(v);
      onChangeRef.current(v);
    }
  };

  const startX = useRef(0);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          startX.current = e.nativeEvent.locationX;
          started.value = 1;
          dragging.value = withTiming(1, { duration: duration.select });
          setFromX(startX.current);
        },
        onPanResponderMove: (_, g) => setFromX(startX.current + g.dx),
        onPanResponderRelease: () => {
          dragging.value = withTiming(0, { duration: duration.enter });
          const v = liveRef.current;
          if (v != null) x.value = reduced ? geo.current.xOf(v) : withSpring(geo.current.xOf(v), SPRING);
        },
        onPanResponderTerminate: () => {
          dragging.value = withTiming(0, { duration: duration.enter });
        },
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const thumbStyle = useAnimatedStyle(() => ({
    opacity: started.value ? 1 : 0.5,
    transform: [{ translateX: x.value - THUMB / 2 }, { scale: 1 + dragging.value * 0.08 }],
  }));
  const fillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: started.value ? x.value - w : -w }] }));
  const bubbleStyle = useAnimatedStyle(() => ({
    opacity: dragging.value,
    transform: [{ translateX: x.value - 24 }, { translateY: (1 - dragging.value) * 8 }, { scale: 0.85 + dragging.value * 0.15 }],
  }));

  const step = (d: number) => {
    const v = snap((liveRef.current ?? 3) + d);
    started.value = 1;
    setLive(v);
    onChange(v);
  };

  return (
    <View>
      <View
        onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Score"
        accessibilityValue={{ min: MIN, max: MAX, now: live, text: live != null ? `${live} out of 5` : 'Not picked' }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? STEP : -STEP)}
        // Arrow keys on the web build (the laptop demo).
        {...({ focusable: true, onKeyDown: (e: { key: string; preventDefault: () => void }) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); step(STEP); }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); step(-STEP); }
        } } as object)}
        style={{ height: TRACK_H, borderRadius: TRACK_H / 2, backgroundColor: color.sunken, justifyContent: 'center', cursor: 'pointer', outlineWidth: 0 } as object}
        {...pan.panHandlers}
      >
        {/* Rust fill up to the thumb, clipped by the track's rounded ends. */}
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: TRACK_H / 2, overflow: 'hidden' }}>
          <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, width: w, borderRadius: TRACK_H / 2, backgroundColor: color.maroon }, fillStyle]} />
        </View>
        {/* Half-step ticks. */}
        <View pointerEvents="none" style={{ position: 'absolute', left: lo, right: lo, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          {Array.from({ length: 9 }, (_, i) => (
            <View key={i} style={{ width: i % 2 ? 3 : 4, height: i % 2 ? 3 : 4, borderRadius: 2, backgroundColor: i % 2 ? color.faint : color.lineStrong }} />
          ))}
        </View>
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', left: 0, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(25,25,25,0.22)' }, thumbStyle]}
        >
          <Text style={{ fontFamily: font.bold, fontSize: 13, color: color.maroon, fontVariant: ['tabular-nums'] }}>{live != null ? live.toFixed(1) : ''}</Text>
        </Animated.View>
        {/* Bubble above the thumb while dragging. */}
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: -44, width: 48, alignItems: 'center' }, bubbleStyle]}>
          <View style={{ paddingHorizontal: 10, height: 28, borderRadius: 14, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: font.bold, fontSize: 14, color: color.white, fontVariant: ['tabular-nums'] }}>{live != null ? live.toFixed(1) : ''}</Text>
          </View>
          <View style={{ width: 10, height: 10, marginTop: -6, backgroundColor: color.ink, transform: [{ rotate: '45deg' }] }} />
        </Animated.View>
      </View>
      <View pointerEvents="none" style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: lo - 4, marginTop: 8 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Text key={n} style={{ width: 8, textAlign: 'center', fontFamily: font.medium, fontSize: 12, color: live != null && n <= live ? color.ink : color.muted }}>
            {n}
          </Text>
        ))}
      </View>
    </View>
  );
}
