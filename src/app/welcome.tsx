import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../components/Icon';
import { IntroBackdrop } from '../components/IntroBackdrop';
import { BlurWords, Rise, Ticker } from '../components/motion';
import { Button, T, Tap } from '../components/ui';
import { OPEN_PREFS, TRUST_OPTIONS, useStore, visibleFor } from '../data/store';
import type { HalalPrefs, TrustSource } from '../data/types';
import { CSS_EASE_OUT, CSS_SETTLE, blur, duration } from '../motion';
import { color, font, radius, space } from '../theme';

const INTRO_TITLE = 'Halal means different things to different people.';
/** How long the wordmark holds the stage before the first screen comes in. */
const INTRO_MS = 1900;
const WORD_STEP = 55;

/**
 * The halal-standard questionnaire. One question a screen, answers you can change later from
 * your profile. Every requirement is optional: "any halal" is a valid standard.
 * On first open it starts with a short intro: the wordmark, the pattern and a warm bloom.
 */
export default function Welcome() {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const editing = useLocalSearchParams<{ edit?: string }>().edit === '1';
  const { prefs, setPrefs, restaurants } = useStore();
  const [p, setP] = useState<HalalPrefs>(prefs ?? OPEN_PREFS);
  const [step, setStep] = useState(editing ? 1 : 0);
  // The wordmark intro plays once, on the very first screen of a first open.
  const intro = useRef(!editing && !reduced);
  const set = (patch: Partial<HalalPrefs>) => setP((x) => ({ ...x, ...patch }));
  const count = useMemo(() => restaurants.filter((r) => visibleFor(r, p)).length, [restaurants, p]);

  const leave = () => (editing && router.canGoBack() ? router.back() : router.replace('/'));
  const finish = () => {
    setPrefs(p);
    leave();
  };
  const go = (n: number) => {
    intro.current = false;
    setStep(n);
  };

  const steps: { title: string; body?: string; content: ReactNode; canNext?: boolean }[] = [
    { title: INTRO_TITLE, content: null },
    {
      title: 'What is your halal preference?',
      content: (
        <>
          <Group label="Meat">
            <Choice on={!p.zabihaOnly} onPress={() => set({ zabihaOnly: false })} title="Any halal meat" detail="Zabiha or general halal are both fine." />
            <Choice on={p.zabihaOnly} onPress={() => set({ zabihaOnly: true })} title="Zabiha only" detail="Slaughtered by a Muslim with the name of Allah." />
          </Group>
          <Group label="Slaughter">
            <Choice on={!p.handSlaughterOnly} onPress={() => set({ handSlaughterOnly: false })} title="Hand or machine" />
            <Choice on={p.handSlaughterOnly} onPress={() => set({ handSlaughterOnly: true })} title="Hand-slaughtered only" />
          </Group>
        </>
      ),
    },
    {
      title: 'What else is on the menu?',
      body: 'Some places also serve pork, alcohol or wine, and some only have a few halal items.',
      content: (
        <>
          <Group label="Pork">
            <Choice on={p.noPork} onPress={() => set({ noPork: true })} title="Skip places that serve pork" />
            <Choice on={!p.noPork} onPress={() => set({ noPork: false })} title="Fine if they serve pork" detail="As long as my food is halal." />
          </Group>
          <Group label="Alcohol and wine">
            <Choice on={p.noAlcohol} onPress={() => set({ noAlcohol: true })} title="Skip places that serve alcohol or wine" />
            <Choice on={!p.noAlcohol} onPress={() => set({ noAlcohol: false })} title="Fine if they serve alcohol or wine" />
          </Group>
          <Group label="Halal menu">
            <Choice on={!!p.fullyHalalOnly} onPress={() => set({ fullyHalalOnly: true })} title="Only places where everything is halal" />
            <Choice on={!p.fullyHalalOnly} onPress={() => set({ fullyHalalOnly: false })} title="Places with some halal items are fine" detail="I’ll order the items marked halal." />
          </Group>
        </>
      ),
    },
    {
      title: 'How about the kitchen?',
      body: 'Cross-contamination is when halal food shares grills, fryers or utensils with non-halal food.',
      content: (
        <Group label="Cross-contamination">
          <Choice on={p.noCrossContamination} onPress={() => set({ noCrossContamination: true })} title="Avoid it" detail="Halal food must be cooked separately." />
          <Choice on={!p.noCrossContamination} onPress={() => set({ noCrossContamination: false })} title="Not a dealbreaker" />
        </Group>
      ),
    },
    {
      title: 'Whose word do you trust?',
      body: 'Places are only shown when their halal status comes from a source you pick.',
      canNext: p.trust.length > 0,
      content: (
        <Group label="Trusted sources">
          {TRUST_OPTIONS.map((t) => {
            const on = p.trust.includes(t.key);
            return (
              <Choice
                key={t.key}
                multi
                on={on}
                onPress={() => set({ trust: on ? p.trust.filter((k) => k !== t.key) : ([...p.trust, t.key] as TrustSource[]) })}
                title={t.label}
                detail={t.detail}
              />
            );
          })}
        </Group>
      ),
    },
    {
      title: 'When something isn’t confirmed yet?',
      body: 'We only mark facts we’ve confirmed. For most places some details are still unknown.',
      content: (
        <Group label="Unconfirmed details">
          <Choice on={!p.strict} onPress={() => set({ strict: false })} title="Show the place, marked “Not confirmed yet”" detail="Recommended while we fill in the details." />
          <Choice on={p.strict} onPress={() => set({ strict: true })} title="Hide it until it’s confirmed" />
        </Group>
      ),
    },
  ];
  const last = step === steps.length - 1;
  const s = steps[step];

  if (step === 0) {
    const t0 = intro.current ? INTRO_MS : 0;
    // With reduced motion the words come in almost together, so what follows doesn't wait.
    const afterTitle = reduced ? 120 : t0 + 80 + INTRO_TITLE.split(' ').length * WORD_STEP;
    return (
      <View style={{ flex: 1, backgroundColor: color.paper }}>
        <IntroBackdrop instant={!intro.current} />

        {/* The wordmark holds the stage, then lifts away as the screen arrives. */}
        {intro.current && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              alignItems: 'center',
              justifyContent: 'center',
              animationName: {
                '0%': { opacity: 0, transform: [{ scale: 0.94 }, { translateY: 0 }], ...blur(14) },
                '28%': { opacity: 1, transform: [{ scale: 1 }, { translateY: 0 }], ...blur(0) },
                '76%': { opacity: 1, transform: [{ scale: 1 }, { translateY: 0 }], ...blur(0) },
                '100%': { opacity: 0, transform: [{ scale: 1 }, { translateY: -18 }], ...blur(8) },
              },
              animationDuration: INTRO_MS + 100,
              animationDelay: 150,
              animationTimingFunction: CSS_EASE_OUT,
              animationFillMode: 'both',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12 }} accessibilityLabel="Sufra">
              <T style={{ fontFamily: font.extrabold, fontSize: 56, lineHeight: 64, letterSpacing: -2.4, color: color.maroon }}>sufra</T>
              <T style={{ fontFamily: font.arabic, fontSize: 36, lineHeight: 48, color: color.maroon }}>سفرة</T>
            </View>
          </Animated.View>
        )}

        <View style={{ flex: 1, paddingTop: insets.top + space.lg, paddingHorizontal: space.lg }}>
          <Rise delay={t0} distance={0}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
              <T style={{ fontFamily: font.extrabold, fontSize: 24, lineHeight: 28, letterSpacing: -0.9, color: color.maroon }}>sufra</T>
              <T style={{ fontFamily: font.arabic, fontSize: 16, lineHeight: 22, color: color.maroon }}>سفرة</T>
            </View>
          </Rise>
          <View style={{ flex: 1 }} />
          <Rise delay={t0}>
            <T v="eyebrow" style={{ color: color.maroon, marginBottom: space.sm }}>
              Your halal standard
            </T>
          </Rise>
          <BlurWords text={INTRO_TITLE} delay={t0 + 80} step={WORD_STEP} style={{ fontFamily: font.extrabold, fontSize: 40, lineHeight: 44, letterSpacing: -1.2, color: color.ink }} />
          <Rise delay={afterTitle + 60} style={{ marginTop: space.md }}>
            <T v="body" style={{ color: color.inkSoft }}>
              Tell us your standard once and Sufra only shows you places that fit it. It takes a minute, and you can change it any time.
            </T>
          </Rise>
        </View>

        <View style={{ paddingHorizontal: space.lg, paddingTop: space.xxl, paddingBottom: Math.max(insets.bottom, space.lg) }}>
          <Rise delay={afterTitle + 180}>
            <Button label="Set my standard" onPress={() => go(1)} />
          </Rise>
          {!editing && (
            <Rise delay={afterTitle + 260}>
              <Tap
                onPress={() => {
                  setPrefs(OPEN_PREFS);
                  router.replace('/');
                }}
                style={{ height: 44, marginTop: space.sm, alignItems: 'center', justifyContent: 'center' }}
              >
                <T v="smallStrong" style={{ color: color.inkSoft }}>
                  Skip for now
                </T>
              </Tap>
            </Rise>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.paper, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, height: 56 }}>
        <Tap onPress={() => (step > 1 || !editing ? go(step - 1) : leave())} accessibilityLabel="Back" style={{ width: 40, height: 40, marginLeft: -8, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronLeft" size={24} />
        </Tap>
        {/* Progress: each finished question fills its segment from the left. */}
        <View style={{ flex: 1, flexDirection: 'row', gap: 4 }} accessibilityLabel={`Question ${step} of ${steps.length - 1}`}>
          {steps.slice(1).map((_, k) => (
            <View key={k} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: color.line, overflow: 'hidden' }}>
              <Animated.View
                style={{
                  flex: 1,
                  backgroundColor: color.maroon,
                  transformOrigin: 'left',
                  transform: [{ scaleX: k + 1 <= step ? 1 : 0 }],
                  transitionProperty: 'transform',
                  transitionDuration: reduced ? 0 : duration.slide + 80,
                  transitionTimingFunction: CSS_EASE_OUT,
                }}
              />
            </View>
          ))}
        </View>
        {editing && (
          <Tap onPress={leave} accessibilityLabel="Close" style={{ width: 40, height: 40, marginRight: -8, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" size={22} />
          </Tap>
        )}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingTop: space.xxl, paddingBottom: space.xl }}>
        {/* Keyed by step so each question arrives fresh: title sharpens in, options follow. */}
        <View key={step}>
          <BlurWords text={s.title} step={35} ms={440} style={{ fontFamily: font.extrabold, fontSize: 26, lineHeight: 30, letterSpacing: -0.6, color: color.ink }} />
          {s.body && (
            <Rise delay={140} distance={6}>
              <T v="body" style={{ marginTop: space.md, color: color.inkSoft }}>
                {s.body}
              </T>
            </Rise>
          )}
          <Rise delay={200} distance={12}>
            <View style={{ marginTop: space.xl, gap: space.xl }}>{s.content}</View>
          </Rise>
        </View>
      </ScrollView>

      <View style={{ paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: Math.max(insets.bottom, space.lg), borderTopWidth: 1, borderTopColor: color.line }}>
        {/* The count rolls as answers change, so you can see what each choice costs. */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: space.md }} accessibilityLiveRegion="polite">
          <Ticker value={count.toLocaleString('en-US')} style={{ fontFamily: font.semibold, fontSize: 14, lineHeight: 20, color: color.ink }} />
          <T v="small"> of {restaurants.length.toLocaleString('en-US')} places fit so far</T>
        </View>
        <Button label={last ? 'Show me places' : 'Next'} disabled={s.canNext === false} onPress={() => (last ? finish() : go(step + 1))} />
      </View>
    </View>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View>
      <T v="eyebrow" style={{ marginBottom: space.sm }}>
        {label}
      </T>
      <View style={{ gap: space.sm }}>{children}</View>
    </View>
  );
}

function Choice({ on, onPress, title, detail, multi }: { on: boolean; onPress: () => void; title: string; detail?: string; multi?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <Tap
      haptic
      onPress={onPress}
      accessibilityLabel={title}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        minHeight: 56,
        paddingHorizontal: space.lg,
        paddingVertical: space.md,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: on ? color.maroon : color.lineStrong,
        backgroundColor: color.card,
      }}
    >
      {/* The mark: the rust fill pops in with a small overshoot when picked, and shrinks away when not. */}
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: multi ? 6 : 12,
          borderWidth: 1.5,
          borderColor: color.lineStrong,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Animated.View
          style={{
            position: 'absolute',
            left: -1.5,
            top: -1.5,
            width: 24,
            height: 24,
            borderRadius: multi ? 6 : 12,
            backgroundColor: color.maroon,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: on ? 1 : 0,
            transform: [{ scale: on ? 1 : reduced ? 1 : 0.4 }],
            transitionProperty: ['transform', 'opacity'],
            transitionDuration: [reduced ? 0 : duration.slide, duration.select],
            transitionTimingFunction: [on ? CSS_SETTLE : CSS_EASE_OUT, CSS_EASE_OUT],
          }}
        >
          <Icon name="check" size={16} color={color.white} strokeWidth={2.4} />
        </Animated.View>
      </View>
      <View style={{ flex: 1 }}>
        <T v="bodyStrong">{title}</T>
        {detail && <T v="small">{detail}</T>}
      </View>
    </Tap>
  );
}
