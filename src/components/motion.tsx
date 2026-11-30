// Motion building blocks. Each one exists to give feedback or explain a change (DESIGN.md
// section 5): a number rolling to its new value, a pill sliding to what you picked, a menu
// growing out of the button that opened it. All of them run on phones and in the browser.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { color, font, radius } from '../theme';
import { CSS_EASE_OUT, CSS_SETTLE, blur, duration } from '../motion';
import { Tap } from './ui';

// ── Ticker: digits roll to a new value, like a departures board ───────────

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * A number whose digits roll up or down when it changes. First render shows the value as is;
 * only changes animate. Non-digits ("$", ".", "%") sit still between the rolling columns.
 */
export function Ticker({ value, style }: { value: string; style: StyleProp<TextStyle> }) {
  const reduced = useReducedMotion();
  const flat = StyleSheet.flatten(style) ?? {};
  const size = flat.fontSize ?? 16;
  const lh = flat.lineHeight ?? Math.round(size * 1.2);
  const [w, setW] = useState<number | null>(null);
  const chars = value.split('');

  return (
    <View style={{ flexDirection: 'row' }} accessible accessibilityLabel={value}>
      {/* Measures one digit so every column has the same width and nothing jumps sideways. */}
      <Text style={[style, { position: 'absolute', opacity: 0 }]} onLayout={(e) => setW(e.nativeEvent.layout.width)} aria-hidden>
        0
      </Text>
      {w == null ? (
        <Text style={style}>{value}</Text>
      ) : (
        chars.map((c, i) => {
          // Key columns from the right, so "9.5" → "10.0" keeps the ones column in place.
          const key = chars.length - i;
          const d = DIGITS.indexOf(c);
          if (d < 0)
            return (
              <Text key={`s${key}${c}`} style={[style, { lineHeight: lh }]}>
                {c}
              </Text>
            );
          return (
            <View key={`d${key}`} style={{ width: w, height: lh, overflow: 'hidden' }}>
              <Animated.View
                style={{
                  transform: [{ translateY: -d * lh }],
                  transitionProperty: 'transform',
                  transitionDuration: reduced ? 0 : duration.roll + key * 40,
                  transitionTimingFunction: CSS_SETTLE,
                }}
              >
                {DIGITS.map((n) => (
                  <Text key={n} style={[style, { height: lh, lineHeight: lh, width: w, textAlign: 'center' }]}>
                    {n}
                  </Text>
                ))}
              </Animated.View>
            </View>
          );
        })
      )}
    </View>
  );
}

// ── BlurWords: a line that sharpens into view one word at a time ──────────

/** Each word fades up out of a blur, a beat after the one before it. */
export function BlurWords({
  text,
  style,
  delay = 0,
  step = 55,
  ms = 560,
  align = 'flex-start',
}: {
  text: string;
  style: StyleProp<TextStyle>;
  delay?: number;
  step?: number;
  ms?: number;
  align?: 'flex-start' | 'center';
}) {
  const reduced = useReducedMotion();
  const size = StyleSheet.flatten(style)?.fontSize ?? 16;
  const words = text.split(' ');
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: align, columnGap: size * 0.26 }} accessible accessibilityRole="header" accessibilityLabel={text}>
      {words.map((word, i) => (
        <Animated.Text
          key={`${word}${i}`}
          aria-hidden
          style={[
            style,
            {
              animationName: {
                from: { opacity: 0, transform: [{ translateY: reduced ? 0 : size * 0.22 }], ...blur(reduced ? 0 : 10) },
                to: { opacity: 1, transform: [{ translateY: 0 }], ...blur(0) },
              },
              animationDuration: reduced ? 200 : ms,
              animationDelay: delay + i * (reduced ? 20 : step),
              animationTimingFunction: CSS_EASE_OUT,
              animationFillMode: 'backwards',
            },
          ]}
        >
          {word}
        </Animated.Text>
      ))}
    </View>
  );
}

/** Fades a block up into place after `delay`. For the lines that follow a BlurWords title. */
export function Rise({ delay = 0, children, style, distance = 10, ms = 480 }: { delay?: number; children: ReactNode; style?: StyleProp<ViewStyle>; distance?: number; ms?: number }) {
  const reduced = useReducedMotion();
  return (
    <Animated.View
      style={[
        style,
        {
          animationName: {
            from: { opacity: 0, transform: [{ translateY: reduced ? 0 : distance }], ...blur(reduced ? 0 : 6) },
            to: { opacity: 1, transform: [{ translateY: 0 }], ...blur(0) },
          },
          animationDuration: reduced ? 200 : ms,
          animationDelay: delay,
          animationTimingFunction: CSS_EASE_OUT,
          animationFillMode: 'backwards',
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// ── Presence: grows out of the button that opened it, shrinks back into it ──

/**
 * Mounts `children` with an entrance that scales up from `origin` (the corner nearest the
 * button that opened it) and sharpens out of a blur, and plays the same thing backwards
 * before unmounting.
 */
export function Presence({
  show,
  children,
  style,
  origin = 'top right',
  ms = 220,
  rise = -6,
}: {
  show: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  origin?: string;
  ms?: number;
  /** Where it comes from: negative drops down from above, positive rises from below. */
  rise?: number;
}) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(show);
  useEffect(() => {
    if (show) setMounted(true);
    else if (mounted) {
      const t = setTimeout(() => setMounted(false), ms);
      return () => clearTimeout(t);
    }
  }, [show]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!mounted) return null;
  const hidden = { opacity: 0, transform: [{ scale: reduced ? 1 : 0.9 }, { translateY: reduced ? 0 : rise }], ...blur(reduced ? 0 : 8) };
  const shown = { opacity: 1, transform: [{ scale: 1 }, { translateY: 0 }], ...blur(0) };
  return (
    <Animated.View
      key={show ? 'in' : 'out'}
      pointerEvents={show ? 'auto' : 'none'}
      style={[
        style,
        {
          transformOrigin: origin,
          animationName: show ? { from: hidden, to: shown } : { from: shown, to: hidden },
          animationDuration: show ? ms : ms * 0.8,
          animationTimingFunction: show ? CSS_SETTLE : CSS_EASE_OUT,
          animationFillMode: 'both',
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// ── Pop: an icon swap that overshoots a little and settles ─────────────────

/** Replays a springy pop when `trigger` changes after mount (likes, saves). */
export function Pop({ trigger, children }: { trigger: unknown; children: ReactNode }) {
  const reduced = useReducedMotion();
  const first = useRef(trigger);
  const dirty = useRef(false);
  if (first.current !== trigger) dirty.current = true;
  const anim =
    dirty.current && !reduced
      ? ({
          animationName: {
            '0%': { transform: [{ scale: 0.6 }] },
            '55%': { transform: [{ scale: 1.22 }] },
            '100%': { transform: [{ scale: 1 }] },
          },
          animationDuration: 360,
          animationTimingFunction: CSS_EASE_OUT,
        } as const)
      : undefined;
  return (
    <Animated.View key={String(trigger)} style={anim}>
      {children}
    </Animated.View>
  );
}

// ── PillSwitch: two or three options on a track, a white pill slides between ──

/**
 * A segmented switch with a pill that slides to the picked option. The leading edge moves
 * first and the trailing edge catches up, so the pill stretches on the way like a bead of
 * liquid, then settles.
 */
export function PillSwitch<K extends string>({
  options,
  value,
  onChange,
  height = 36,
  style,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const [w, setW] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.key === value));
  const prev = useRef(index);
  const goingRight = index >= prev.current;
  useEffect(() => {
    prev.current = index;
  }, [index]);
  const pad = 3;
  const cell = w ? (w - pad * 2) / options.length : 0;
  const left = pad + cell * index;
  const right = w - left - cell;
  const lag = reduced ? 0 : 70;

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
      accessibilityRole="tablist"
      style={[{ flexDirection: 'row', height, padding: pad, borderRadius: height / 2, backgroundColor: color.sunken }, style]}
    >
      {w > 0 && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: pad,
            bottom: pad,
            left,
            right,
            borderRadius: (height - pad * 2) / 2,
            backgroundColor: color.white,
            boxShadow: '0 1px 3px rgba(25,25,25,0.12), 0 1px 1px rgba(25,25,25,0.06)',
            transitionProperty: ['left', 'right'],
            transitionDuration: reduced ? [0, 0] : [duration.slide, duration.slide],
            transitionDelay: goingRight ? [lag, 0] : [0, lag],
            transitionTimingFunction: CSS_SETTLE,
          }}
        />
      )}
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Tap key={o.key} haptic onPress={() => onChange(o.key)} accessibilityLabel={o.label} hitSlop={0} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill }}>
            <Animated.Text
              style={{
                fontFamily: font.semibold,
                fontSize: 13,
                color: on ? color.ink : color.inkSoft,
                transitionProperty: 'color',
                transitionDuration: duration.select,
                transitionTimingFunction: CSS_EASE_OUT,
              }}
            >
              {o.label}
            </Animated.Text>
          </Tap>
        );
      })}
    </View>
  );
}
