// Swipe left or right anywhere on a tab's screen to go to the next or previous tab, the way you
// page through sections in a native app. It listens to the raw touches without taking them over,
// so taps, vertical scrolling, horizontal rows and the map all keep working: a gesture only
// counts as a tab swipe when it is fast, mostly sideways and didn't start in something that
// scrolls sideways itself.
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, type ReactNode } from 'react';
import { Platform, View, type GestureResponderEvent } from 'react-native';

/** Sideways distance that counts as a swipe. A mouse drag has to go further than a finger. */
const MIN_TOUCH = 60;
const MIN_MOUSE = 110;
/** Has to be clearly sideways: this many times wider than it is tall. */
const SIDEWAYS = 1.8;
/** A slow drag is someone reading or selecting, not swiping. */
const MAX_MS = 700;
/** Leave the screen's left edge to the browser's own back gesture. */
const EDGE = 24;

let held = false;
/**
 * Call from anything that handles its own sideways drags (a horizontal row, the map) when a drag
 * starts there, so that gesture doesn't also switch tabs.
 */
export const holdSwipe = () => {
  held = true;
};

type Start = { x: number; y: number; t: number; mouse: boolean } | null;

/** True when the element, or something around it, scrolls sideways. Web only. */
function inSidewaysScroller(el: Element | null, root: Element) {
  for (let n: Element | null = el; n && n !== root; n = n.parentElement) {
    const s = getComputedStyle(n);
    if ((s.overflowX === 'auto' || s.overflowX === 'scroll') && n.scrollWidth > n.clientWidth + 1) return true;
  }
  return false;
}

export function SwipeTabs({ children, onSwipe }: { children: ReactNode; onSwipe: (dir: 1 | -1) => void }) {
  const start = useRef<Start>(null);
  const box = useRef<unknown>(null);
  const swallowClick = useRef(false);
  const cb = useRef(onSwipe);
  cb.current = onSwipe;

  const end = (x: number, y: number) => {
    const s = start.current;
    start.current = null;
    const wasHeld = held;
    held = false;
    if (!s || wasHeld) return;
    const dx = x - s.x;
    const dy = y - s.y;
    if (Date.now() - s.t > MAX_MS) return;
    if (Math.abs(dx) < (s.mouse ? MIN_MOUSE : MIN_TOUCH)) return;
    if (Math.abs(dx) < Math.abs(dy) * SIDEWAYS) return;
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    // A mouse button released after a drag still "clicks" whatever card it started on; swallow that one click.
    if (s.mouse) swallowClick.current = true;
    // Finger moves left: the next tab comes in from the right.
    cb.current(dx < 0 ? 1 : -1);
  };

  // On the web, listen to the page's own touch and mouse events so nothing gets swallowed.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = box.current as unknown as HTMLElement | null;
    if (!el?.addEventListener) return;
    const begin = (x: number, y: number, target: EventTarget | null, mouse: boolean) => {
      held = false;
      if (x < EDGE || inSidewaysScroller(target as Element, el)) {
        start.current = null;
        return;
      }
      start.current = { x, y, t: Date.now(), mouse };
    };
    const ts = (e: TouchEvent) => (e.touches.length === 1 ? begin(e.touches[0].clientX, e.touches[0].clientY, e.target, false) : (start.current = null));
    const te = (e: TouchEvent) => e.changedTouches[0] && end(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    const md = (e: MouseEvent) => {
      swallowClick.current = false;
      if (e.button === 0) begin(e.clientX, e.clientY, e.target, true);
    };
    const mu = (e: MouseEvent) => {
      if (!start.current?.mouse) return;
      // A sideways mouse drag also selects text; clear it if the drag became a swipe.
      const before = start.current;
      end(e.clientX, e.clientY);
      if (before && Math.abs(e.clientX - before.x) >= MIN_MOUSE) window.getSelection()?.removeAllRanges();
    };
    const cancel = () => {
      start.current = null;
    };
    el.addEventListener('touchstart', ts, { passive: true });
    el.addEventListener('touchend', te, { passive: true });
    el.addEventListener('touchcancel', cancel, { passive: true });
    const click = (e: MouseEvent) => {
      if (!swallowClick.current) return;
      swallowClick.current = false;
      e.stopPropagation();
      e.preventDefault();
    };
    el.addEventListener('mousedown', md);
    window.addEventListener('mouseup', mu);
    window.addEventListener('click', click, true);
    return () => {
      el.removeEventListener('touchstart', ts);
      el.removeEventListener('touchend', te);
      el.removeEventListener('touchcancel', cancel);
      el.removeEventListener('mousedown', md);
      window.removeEventListener('mouseup', mu);
      window.removeEventListener('click', click, true);
    };
  }, []);

  // On phones, the same idea through React Native's touch events, which never take over the touch.
  const native =
    Platform.OS === 'web'
      ? {}
      : {
          onTouchStart: (e: GestureResponderEvent) => {
            const { pageX, pageY, touches } = e.nativeEvent;
            start.current = touches.length > 1 ? null : { x: pageX, y: pageY, t: Date.now(), mouse: false };
          },
          onTouchEnd: (e: GestureResponderEvent) => end(e.nativeEvent.pageX, e.nativeEvent.pageY),
          onTouchCancel: () => {
            start.current = null;
            held = false;
          },
        };

  return (
    // On the web, dragging across the app shouldn't select its text, the same as in a native app.
    // Inputs keep their own selection.
    <View ref={box as never} style={[{ flex: 1 }, Platform.OS === 'web' && ({ userSelect: 'none' } as object)]} {...native}>
      {children}
    </View>
  );
}
