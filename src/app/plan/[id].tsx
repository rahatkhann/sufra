import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Share, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../../components/Icon';
import { Pop } from '../../components/motion';
import { Avatar, Button, T, Tap, dot } from '../../components/ui';
import { combinePrefs, fmtMiles, milesFrom, prefsShort, useStore } from '../../data/store';
import { CSS_SETTLE, duration } from '../../motion';
import { color, font, PAD, radius, space } from '../../theme';

/** A group dinner vote: two or three places that fit everyone, one vote each. */
export default function PlanVote() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { plans, me, user, restaurant, vote, standardOf } = useStore();
  const plan = (plans ?? []).find((p) => p.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/plan'));

  if (!plan) {
    return (
      <View style={{ flex: 1, backgroundColor: color.paper, paddingTop: insets.top + space.xl, paddingHorizontal: PAD }}>
        <T v="heading">This vote is gone</T>
        <Button label="Plan a new dinner" onPress={() => router.replace('/plan')} style={{ marginTop: space.lg }} />
      </View>
    );
  }

  const others = plan.memberIds.filter((m) => m !== me.id);
  const names = others.map((m) => user(m).name.split(' ')[0]);
  const withLine = names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  const mine = plan.votes[me.id];
  const counts = plan.placeIds.map((p) => Object.values(plan.votes).filter((v) => v === p).length);
  const waiting = plan.memberIds.filter((m) => !plan.votes[m]);
  const strictest = prefsShort(combinePrefs(plan.memberIds.map(standardOf)));
  const places = plan.placeIds.map(restaurant);

  const share = () =>
    Share.share({ message: `Dinner vote on Sufra: ${places.map((p) => p.name).join(', or ')}? All of them fit everyone’s halal standard.` }).catch(() => {});

  return (
    <View style={{ flex: 1, backgroundColor: color.paper }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: insets.top, paddingHorizontal: space.sm, height: insets.top + 56 }}>
        <Tap onPress={back} accessibilityLabel="Back" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronLeft" size={24} />
        </Tap>
        <T style={{ fontFamily: font.extrabold, fontSize: 20, letterSpacing: -0.4, flex: 1 }}>Dinner vote</T>
        <Tap onPress={share} accessibilityLabel="Share the vote" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="share" size={20} />
        </Tap>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: PAD, paddingBottom: insets.bottom + space.xxxl }}>
        <T style={{ fontFamily: font.extrabold, fontSize: 26, lineHeight: 30, letterSpacing: -0.5 }}>With {withLine}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space.sm }}>
          <Icon name="shield" size={14} color={color.maroon} />
          <T v="small" style={{ flex: 1 }}>
            Every option fits everyone{strictest.length ? `: ${strictest.join(', ')}` : ''}.
          </T>
        </View>

        <View style={{ gap: space.md, marginTop: space.xl }}>
          {places.map((p, i) => {
            const on = mine === p.id;
            const part = plan.memberIds.length ? counts[i] / plan.memberIds.length : 0;
            return (
              <Tap
                key={p.id}
                haptic
                selected={on}
                onPress={() => vote(plan.id, p.id)}
                accessibilityLabel={`Vote for ${p.name}, ${counts[i]} ${counts[i] === 1 ? 'vote' : 'votes'}`}
                style={{ padding: space.lg, borderRadius: radius.lg, borderWidth: on ? 2 : 1, borderColor: on ? color.maroon : color.line, backgroundColor: color.card }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                  <View style={{ flex: 1 }}>
                    <T v="heading" numberOfLines={1}>{p.name}</T>
                    <T v="small" numberOfLines={1}>{dot(p.cuisine, p.neighborhood, fmtMiles(milesFrom(p)))}</T>
                  </View>
                  <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: on ? 0 : 1.5, borderColor: color.lineStrong, backgroundColor: on ? color.maroon : color.white, alignItems: 'center', justifyContent: 'center' }}>
                    {on && (
                      <Pop trigger={on}>
                        <Icon name="check" size={15} color={color.white} strokeWidth={3} />
                      </Pop>
                    )}
                  </View>
                </View>
                {/* The bar grows to its share of the group's votes. */}
                <View style={{ height: 6, marginTop: space.md, borderRadius: 3, backgroundColor: color.sunken, overflow: 'hidden' }}>
                  <Animated.View
                    style={{
                      height: 6,
                      width: '100%',
                      borderRadius: 3,
                      backgroundColor: color.maroon,
                      transformOrigin: 'left',
                      transform: [{ scaleX: part }],
                      transitionProperty: 'transform',
                      transitionDuration: reduced ? 0 : duration.slide,
                      transitionTimingFunction: CSS_SETTLE,
                    }}
                  />
                </View>
                <T v="caption" style={{ marginTop: 6 }}>
                  {counts[i]} {counts[i] === 1 ? 'vote' : 'votes'}
                  {on ? ' · yours' : ''}
                </T>
              </Tap>
            );
          })}
        </View>

        <T v="eyebrow" style={{ marginTop: space.xl }}>
          {waiting.length ? 'Waiting on' : 'Everyone voted'}
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.sm }}>
          {(waiting.length ? waiting : plan.memberIds).map((m) => (
            <View key={m} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Avatar user={user(m)} size={24} />
              <T v="small">{m === me.id ? 'You' : user(m).name.split(' ')[0]}</T>
            </View>
          ))}
        </View>

        <Button label="Share the vote" kind="secondary" onPress={share} style={{ marginTop: space.xl }} />
        <T v="caption" style={{ marginTop: space.md }}>
          In this demo only your vote counts. Once Sufra is live, friends vote from their own phones.
        </T>
      </ScrollView>
    </View>
  );
}
