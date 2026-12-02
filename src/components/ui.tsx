import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { Platform, Pressable, Text as RNText, StyleSheet, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';

import { teamPhotos } from '../data/teamPhotos';
import { color, font, radius, scoreTone, space } from '../theme';
import type { User } from '../data/types';
import { Icon } from './Icon';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
import { CSS_EASE_OUT, CSS_SETTLE, duration, PRESS_SCALE } from '../motion';

// ── Type ───────────────────────────────────────────────────────────────────

type Variant = 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'small' | 'smallStrong' | 'caption' | 'eyebrow' | 'quote';

const variants: Record<Variant, TextStyle> = {
  display: { fontFamily: font.extrabold, fontSize: 26, lineHeight: 30, letterSpacing: -0.6, color: color.ink },
  // Section labels: 13/800, uppercase, slight tracking ("YOUR LISTS").
  title: { fontFamily: font.extrabold, fontSize: 13, lineHeight: 18, letterSpacing: 0.6, textTransform: 'uppercase', color: color.ink },
  heading: { fontFamily: font.semibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.2, color: color.ink },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 24, color: color.ink },
  bodyStrong: { fontFamily: font.semibold, fontSize: 16, lineHeight: 24, color: color.ink },
  small: { fontFamily: font.body, fontSize: 14, lineHeight: 20, color: color.inkSoft },
  smallStrong: { fontFamily: font.semibold, fontSize: 14, lineHeight: 20, color: color.ink },
  caption: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.muted },
  eyebrow: { fontFamily: font.extrabold, fontSize: 13, lineHeight: 18, letterSpacing: 0.6, textTransform: 'uppercase', color: color.ink },
  quote: { fontFamily: font.body, fontSize: 15, lineHeight: 22, color: color.ink },
};

export function T({ v = 'body', style, ...rest }: TextProps & { v?: Variant }) {
  return <RNText {...rest} style={[variants[v], style]} />;
}

// ── Pressable with a quiet press state and a light haptic ──────────────────

export function Tap({
  onPress,
  children,
  style,
  haptic,
  hitSlop = 6,
  accessibilityLabel,
  selected,
}: {
  onPress?: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
  hitSlop?: number;
  accessibilityLabel?: string;
  /** For toggles and picks, so screen readers hear the state. */
  selected?: boolean;
}) {
  const [pressed, setPressed] = useState(false);
  const reduced = useReducedMotion();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected != null ? { selected } : undefined}
      hitSlop={hitSlop}
      pressRetentionOffset={12}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        if (haptic && Platform.OS !== 'web') Haptics.selectionAsync();
        onPress?.();
      }}
      // Feedback on press-in: a small scale that carries the label with it. Reduced motion
      // keeps a light opacity change instead, so the press still reads.
      style={[
        style,
        {
          transform: [{ scale: pressed && !reduced ? PRESS_SCALE : 1 }],
          opacity: (StyleSheet.flatten(style)?.opacity ?? 1) * (pressed && reduced ? 0.7 : 1),
          // Selected states (chips, steps) crossfade their colours rather than snapping.
          transitionProperty: ['transform', 'opacity', 'backgroundColor', 'borderColor'],
          transitionDuration: [duration.press, duration.press, duration.select, duration.select],
          transitionTimingFunction: CSS_EASE_OUT,
        },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}

// ── Score badge: the number is the hero, like a grade on a paper ───────────

export function Score({ value, size = 'md', label, solid }: { value: number; size?: 'sm' | 'md' | 'lg'; label?: string; solid?: boolean }) {
  const tone = scoreTone(value, solid);
  const d = size === 'lg' ? 64 : size === 'md' ? 40 : 32;
  const fs = size === 'lg' ? 24 : size === 'md' ? 14 : 12;
  return (
    <View style={{ alignItems: 'center' }}>
      <View
        style={{
          width: d,
          height: d,
          borderRadius: d / 2,
          backgroundColor: tone.bg,
          borderWidth: 1.5,
          borderColor: tone.ring,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <RNText style={{ fontFamily: font.bold, fontSize: fs, color: tone.fg, letterSpacing: -0.3, fontVariant: ['tabular-nums'] }}>
          {value.toFixed(1)}
        </RNText>
      </View>
      {label ? <T v="caption" style={{ marginTop: 4 }}>{label}</T> : null}
    </View>
  );
}

// ── Avatar: initials on a chosen tint, no stock faces ──────────────────────

export function Avatar({ user, size = 36, ring }: { user: User; size?: number; ring?: boolean }) {
  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, size < 28 ? 1 : 2) // two letters don't fit a small face
    .join('');
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color.avatar,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: ring ? 2 : 0,
        borderColor: color.paper,
      }}
    >
      {teamPhotos[user.id] ? (
        <Image source={teamPhotos[user.id]} style={{ width: size, height: size, borderRadius: size / 2 }} accessibilityLabel={user.name} />
      ) : (
        <RNText style={{ fontFamily: font.semibold, fontSize: size * 0.38, color: color.inkSoft }}>{initials}</RNText>
      )}
    </View>
  );
}

export function AvatarStack({ users, size = 22 }: { users: User[]; size?: number }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {users.slice(0, 3).map((u, i) => (
        <View key={u.id} style={{ marginLeft: i === 0 ? 0 : -size * 0.3 }}>
          <Avatar user={u} size={size} ring />
        </View>
      ))}
    </View>
  );
}

// ── Tags ───────────────────────────────────────────────────────────────────

export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'maroon' | 'olive' | 'ochre' }) {
  // Neutral chips; only warnings keep a colour, in the text.
  const fg = color.inkSoft; void tone;
  return (
    <View style={{ backgroundColor: color.sunken, height: 28, justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.pill }}>
      <RNText style={{ fontFamily: font.medium, fontSize: 13, color: fg }}>{children}</RNText>
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Tap
      haptic
      onPress={onPress}
      style={[
        styles.chip,
        active && { backgroundColor: color.ink, borderColor: color.ink },
      ]}
    >
      <RNText style={{ fontFamily: font.medium, fontSize: 14, color: active ? color.paper : color.ink }}>{label}</RNText>
    </Tap>
  );
}

// ── Underlined tabs (Been / Want to try / Leaderboard) ─────────────────────
// The underline slides to the tab you picked. Its leading edge leaves first and the trailing
// edge follows, so it stretches across the gap and settles, instead of jumping.

export function Segmented<K extends string>({
  options,
  value,
  onChange,
  size = 'md',
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
  /** `sm`: a quieter row of rust text options (Explore's "Near" row). */
  size?: 'md' | 'sm';
}) {
  const sm = size === 'sm';
  const reduced = useReducedMotion();
  const [rowW, setRowW] = useState(0);
  const [cells, setCells] = useState<Record<string, { x: number; w: number }>>({});
  const index = Math.max(0, options.findIndex((o) => o.key === value));
  const prev = useRef(index);
  const goingRight = index >= prev.current;
  useEffect(() => {
    prev.current = index;
  }, [index]);
  const at = cells[value];
  const lag = reduced ? 0 : 60;
  return (
    <View style={{ flexDirection: 'row', gap: sm ? space.lg : space.xxl }} onLayout={(e) => setRowW(e.nativeEvent.layout.width)} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <View key={o.key} onLayout={(e) => { const { x, width } = e.nativeEvent.layout; setCells((c) => ({ ...c, [o.key]: { x, w: width } })); }}>
            <Tap onPress={() => onChange(o.key)} haptic accessibilityLabel={o.label}>
              <View style={{ height: sm ? 36 : 44, justifyContent: 'center' }}>
                <Animated.Text
                  style={{
                    fontFamily: sm ? font.semibold : font.bold,
                    fontSize: sm ? 14 : 15,
                    color: on ? (sm ? color.maroon : color.ink) : color.inkSoft,
                    transitionProperty: 'color',
                    transitionDuration: duration.select,
                    transitionTimingFunction: CSS_EASE_OUT,
                  }}
                >
                  {o.label}
                </Animated.Text>
              </View>
            </Tap>
          </View>
        );
      })}
      {at && rowW > 0 && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: sm ? 4 : -1,
            height: 2,
            borderRadius: 1,
            backgroundColor: sm ? color.maroon : color.ink,
            left: at.x,
            right: rowW - at.x - at.w,
            transitionProperty: ['left', 'right'],
            transitionDuration: reduced ? [0, 0] : [duration.slide, duration.slide],
            transitionDelay: goingRight ? [lag, 0] : [0, lag],
            transitionTimingFunction: CSS_SETTLE,
          }}
        />
      )}
    </View>
  );
}

// ── Switch: an on/off setting ──────────────────────────────────────────────
// The thumb slides to the side it's set to and the track takes the accent, so the new state
// reads at a glance. Drawn here rather than the platform switch so it looks the same on web.

export function Switch({ value, onChange, disabled, label }: { value: boolean; onChange: (v: boolean) => void; disabled?: boolean; label: string }) {
  const reduced = useReducedMotion();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.selectionAsync();
        onChange(!value);
      }}
      style={{ opacity: disabled ? 0.4 : 1 }}
    >
      <Animated.View
        style={{
          width: 46,
          height: 28,
          borderRadius: 14,
          padding: 2,
          backgroundColor: value ? color.maroon : color.lineStrong,
          transitionProperty: 'backgroundColor',
          transitionDuration: duration.select,
          transitionTimingFunction: CSS_EASE_OUT,
        }}
      >
        <Animated.View
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: color.white,
            boxShadow: '0 1px 3px rgba(25,25,25,0.2)',
            transform: [{ translateX: value ? 18 : 0 }],
            transitionProperty: 'transform',
            transitionDuration: reduced ? 0 : duration.pop,
            transitionTimingFunction: CSS_SETTLE,
          }}
        />
      </Animated.View>
    </Pressable>
  );
}

export function Divider({ inset = 0 }: { inset?: number }) {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.lineStrong, marginLeft: inset }} />;
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const primary = kind === 'primary';
  return (
    <Tap
      haptic
      onPress={disabled ? undefined : onPress}
      style={[
        {
          height: 48,
          borderRadius: radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: space.lg,
          backgroundColor: primary ? color.maroon : color.card,
          borderWidth: primary ? 0 : 1,
          borderColor: color.lineStrong,
          opacity: disabled ? 0.4 : 1,
        },
        style,
      ]}
    >
      <RNText style={{ fontFamily: font.semibold, fontSize: 16, color: primary ? color.white : color.ink }}>{label}</RNText>
    </Tap>
  );
}

export const priceLabel = (p?: 1 | 2 | 3) => (p ? '$'.repeat(p) : '');

/** Join non-empty parts with a middle dot. */
export const dot = (...parts: (string | false | undefined | null)[]) => parts.filter(Boolean).join(' · ');

const styles = StyleSheet.create({
  chip: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: color.lineStrong,
    backgroundColor: color.card,
    justifyContent: 'center',
  },
});

// ── Reveal: replays a short entrance when `trigger` changes after mount ────
// Used for the moments the user caused (saving a place, posting a rating). Never on first
// render, so screens don't animate just for opening. Reduced motion keeps only the fade.

export function Reveal({ trigger, children, fromScale = 0.92, fade = true, ms = duration.enter }: { trigger: unknown; children: ReactNode; fromScale?: number; fade?: boolean; ms?: number }) {
  const reduced = useReducedMotion();
  const first = useRef(trigger);
  const dirty = useRef(false);
  if (first.current !== trigger) dirty.current = true;
  // A CSS animation that plays when the keyed view remounts. Layout animations are avoided
  // because on web they take the element out of flow while running.
  const anim = dirty.current
    ? ({
        animationName: {
          from: { opacity: fade ? 0 : 1, transform: [{ scale: reduced ? 1 : fromScale }] },
          to: { opacity: 1, transform: [{ scale: 1 }] },
        },
        animationDuration: ms,
        animationTimingFunction: CSS_EASE_OUT,
      } as const)
    : undefined;
  return (
    <Animated.View key={String(trigger)} style={anim}>
      {children}
    </Animated.View>
  );
}

// ── Photo: a user photo, or a plain empty slot with a small camera ─────────

export function Photo({ uri, width, height, alt }: { uri?: string | number | object; width: number | `${number}%`; height: number; alt: string }) {
  if (uri) return <Image source={typeof uri === 'string' ? { uri } : uri} accessibilityLabel={alt} style={{ width, height, borderRadius: radius.photo, backgroundColor: color.photo }} contentFit="cover" />;
  return (
    <View accessibilityLabel={`No photo yet: ${alt}`} style={{ width, height, borderRadius: radius.photo, backgroundColor: color.photo, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="camera" size={20} color={color.faint} />
    </View>
  );
}
