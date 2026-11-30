// Motion tokens. See DESIGN.md section 5. Curves follow Emil Kowalski's animate-expo rules:
// strong ease-out for anything responding, never ease-in. Feedback stays under 300ms; only the
// first-open intro on the welcome screen is allowed to run longer.
import { Platform } from 'react-native';
import { Easing, cubicBezier } from 'react-native-reanimated';

export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

/** Same curves for Reanimated CSS transitions. */
export const CSS_EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);
export const CSS_EASE_IN_OUT = cubicBezier(0.77, 0, 0.175, 1);
/** A small overshoot that settles back: sliding pills, checks popping in, rolling digits. */
export const CSS_SETTLE = cubicBezier(0.3, 1.35, 0.5, 1);

/** Physical springs for things the finger drags (the score slider). */
export const SPRING = { damping: 20, stiffness: 260, mass: 0.9 } as const;
export const SPRING_SOFT = { damping: 16, stiffness: 160, mass: 1 } as const;

export const duration = {
  press: 120,
  select: 160,
  pop: 200,
  enter: 240,
  slide: 280,
  roll: 420,
} as const;

/** Scale a pressable settles at while the finger is down. */
export const PRESS_SCALE = 0.97;

/**
 * A CSS blur, web only. Native platforms don't all support `filter: blur`, so there it's
 * dropped and the opacity change alone carries the moment.
 */
export const blur = (px: number): object => (Platform.OS === 'web' ? { filter: `blur(${px}px)` } : {});
