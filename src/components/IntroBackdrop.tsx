// Backdrop for the first-open intro: a faint eight-point star lattice (the girih-style pattern
// you see on tiled walls and table runners) that eases in, and a warm rust-to-saffron bloom
// that swells in the middle of the screen and then settles at the top as a wash.
import { useMemo } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useAppWidth } from '../layout';
import { CSS_EASE_IN_OUT, CSS_EASE_OUT } from '../motion';

const CELL = 72;

/**
 * One eight-point star (the khatam outline: sixteen points, alternating tip and notch) with a
 * small octagon at its heart, and bars from its four straight tips to the cell edges, so each
 * star is joined to its neighbours and the lattice reads as one continuous pattern.
 */
function starPath(cx: number, cy: number) {
  const outer = CELL * 0.3;
  const notch = outer * 0.765; // where two squares' edges cross
  const at = (rad: number, a: number) => `${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
  const star = 'M' + Array.from({ length: 16 }, (_, k) => at(k % 2 ? notch : outer, (k * Math.PI) / 8)).join('L') + 'Z';
  const core = 'M' + Array.from({ length: 8 }, (_, k) => at(outer * 0.34, (k * Math.PI) / 4 + Math.PI / 8)).join('L') + 'Z';
  const h = CELL / 2;
  const bars = `M${cx + outer} ${cy}H${cx + h}M${cx - outer} ${cy}H${cx - h}M${cx} ${cy + outer}V${cy + h}M${cx} ${cy - outer}V${cy - h}`;
  return star + core + bars;
}

/** `instant` draws the settled end state with no animation (coming back to the first screen). */
export function IntroBackdrop({ start = 0, instant = false }: { start?: number; instant?: boolean }) {
  const reduced = useReducedMotion() || instant;
  const w = useAppWidth();
  const { height: h } = useWindowDimensions();

  const lattice = useMemo(() => {
    let d = '';
    for (let y = 0; y < h + CELL; y += CELL) for (let x = (w % CELL) / 2; x < w + CELL; x += CELL) d += starPath(x, y);
    return d;
  }, [w, h]);

  const bloom = Math.max(w, h * 0.6) * 1.5;

  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden' }}>
      {/* Pattern: eases in and settles from a slight zoom. */}
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          animationName: { from: { opacity: 0, transform: [{ scale: reduced ? 1 : 1.08 }] }, to: { opacity: 1, transform: [{ scale: 1 }] } },
          animationDuration: instant ? 1 : reduced ? 300 : 1400,
          animationDelay: instant ? 0 : start + 200,
          animationTimingFunction: CSS_EASE_OUT,
          animationFillMode: 'backwards',
        }}
      >
        <Svg width={w} height={h}>
          <Defs>
            <LinearGradient id="fadeDown" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.25" stopColor="#FFFFFF" stopOpacity="0" />
              <Stop offset="0.8" stopColor="#FFFFFF" stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Path d={lattice} stroke="#EADFD4" strokeWidth={1} fill="none" />
          {/* The pattern fades out behind the text at the bottom. */}
          <Rect x={0} y={0} width={w} height={h} fill="url(#fadeDown)" />
        </Svg>
      </Animated.View>

      {/* Bloom: swells in the middle, then rises to sit at the top as a soft wash. */}
      <Animated.View
        style={{
          position: 'absolute',
          left: w / 2 - bloom / 2,
          top: h * 0.4 - bloom / 2,
          width: bloom,
          height: bloom,
          animationName: reduced
            ? { from: { opacity: 0, transform: [{ translateY: -h * 0.42 }] }, to: { opacity: 0.6, transform: [{ translateY: -h * 0.42 }] } }
            : {
                '0%': { opacity: 0, transform: [{ translateY: 0 }, { scale: 0.2 }] },
                '42%': { opacity: 1, transform: [{ translateY: 0 }, { scale: 1.05 }] },
                '100%': { opacity: 0.6, transform: [{ translateY: -h * 0.42 }, { scale: 0.95 }] },
              },
          animationDuration: instant ? 1 : reduced ? 400 : 1900,
          animationDelay: instant ? 0 : start + 500,
          animationTimingFunction: CSS_EASE_IN_OUT,
          animationFillMode: 'both',
        }}
      >
        <Svg width={bloom} height={bloom}>
          <Defs>
            <RadialGradient id="bloom" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#B4472F" stopOpacity="0.95" />
              <Stop offset="0.38" stopColor="#E08A3C" stopOpacity="0.75" />
              <Stop offset="0.7" stopColor="#F2B33D" stopOpacity="0.35" />
              <Stop offset="1" stopColor="#F2B33D" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={bloom} height={bloom} fill="url(#bloom)" />
        </Svg>
      </Animated.View>
    </View>
  );
}
