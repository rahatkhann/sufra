import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../../components/Icon';
import { Pop, Ticker } from '../../components/motion';
import { Avatar, AvatarStack, Button, Score, T, Tap, dot } from '../../components/ui';
import { checkPrefs, combinePrefs, fmtMiles, milesFrom, prefsShort, TRUST_OPTIONS, useStore } from '../../data/store';
import type { HalalPrefs, Restaurant } from '../../data/types';
import { color, font, PAD, radius, space } from '../../theme';

/** A dinner is local: only places within this distance of campus. */
const NEAR_MI = 30;
const MAX_PICKS = 3;
const PAGE = 12;

type Option = { place: Restaurant; status: 'meets' | 'unknown'; unknown: string[]; been: string[]; groupAvg?: number; miles: number };

/**
 * Plan a group dinner. Pick who's coming; the strictest standard in the group wins, so every
 * place listed works for everyone. Then pick two or three and start a vote.
 */
export default function PlanDinner() {
  const insets = useSafeAreaInsets();
  const { me, follows, user, restaurants, ratings, standardOf, startPlan, plans } = useStore();
  const friends = (follows[me.id] ?? []).map(user);
  const [coming, setComing] = useState<string[]>([]);
  const [picks, setPicks] = useState<string[]>([]);
  const [limit, setLimit] = useState(PAGE);

  const members = [me.id, ...coming];
  const standards = members.map((id) => ({ id, p: standardOf(id) }));
  const combined = useMemo(() => combinePrefs(standards.map((s) => s.p)), [coming.join(','), standards.map((s) => JSON.stringify(s.p)).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const options = useMemo(() => {
    const out: Option[] = [];
    for (const place of restaurants) {
      const miles = milesFrom(place);
      if (miles > NEAR_MI) continue;
      const c = checkPrefs(place, combined);
      if (c.status === 'fails' || (c.status === 'unknown' && combined.strict)) continue;
      const theirs = ratings.filter((r) => r.restaurantId === place.id && members.includes(r.userId));
      out.push({
        place,
        status: c.status,
        unknown: c.unknown,
        been: [...new Set(theirs.map((r) => r.userId))],
        groupAvg: theirs.length ? theirs.reduce((s, r) => s + r.score, 0) / theirs.length : undefined,
        miles,
      });
    }
    // Confirmed fits first, then the places your group already knows and likes, then nearest.
    return out.sort((a, b) => (a.status === b.status ? 0 : a.status === 'meets' ? -1 : 1) || b.been.length - a.been.length || (b.groupAvg ?? 0) - (a.groupAvg ?? 0) || a.miles - b.miles);
  }, [restaurants, ratings, combined, members.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleFriend = (id: string) => {
    setComing((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));
    setPicks([]);
    setLimit(PAGE);
  };
  const togglePick = (id: string) => setPicks((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : xs.length >= MAX_PICKS ? xs : [...xs, id]));

  const start = () => {
    const plan = startPlan(coming, picks);
    router.replace(`/plan/${plan.id}`);
  };

  const strictest = prefsShort(combined);
  const trustAll = combined.trust.length === TRUST_OPTIONS.length;

  return (
    <View style={{ flex: 1, backgroundColor: color.paper }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: insets.top, paddingHorizontal: space.sm, height: insets.top + 56 }}>
        <Tap onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityLabel="Back" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronLeft" size={24} />
        </Tap>
        <T style={{ fontFamily: font.extrabold, fontSize: 20, letterSpacing: -0.4 }}>Group dinner</T>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 140 + insets.bottom }}>
        <T v="small" style={{ paddingHorizontal: PAD }}>
          Pick who’s coming. The strictest halal standard in the group wins, so every place below works for everyone.
        </T>

        {plans?.length ? (
          <View style={{ marginTop: space.lg, marginHorizontal: PAD, borderRadius: radius.md, borderWidth: 1, borderColor: color.line }}>
            {plans.slice(0, 3).map((p, i) => {
              const names = p.memberIds.filter((m) => m !== me.id).map((m) => user(m).name.split(' ')[0]);
              return (
                <Tap key={p.id} onPress={() => router.push(`/plan/${p.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderTopWidth: i ? 1 : 0, borderTopColor: color.line }}>
                  <Icon name="users" size={18} color={color.maroon} />
                  <View style={{ flex: 1 }}>
                    <T v="smallStrong" numberOfLines={1}>Dinner with {names.join(', ')}</T>
                    <T v="caption">{Object.keys(p.votes).length} of {p.memberIds.length} voted</T>
                  </View>
                  <Icon name="chevronRight" size={16} color={color.inkSoft} />
                </Tap>
              );
            })}
          </View>
        ) : null}

        <T v="eyebrow" style={{ paddingHorizontal: PAD, marginTop: space.xl }}>
          Who’s coming
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: space.md }} contentContainerStyle={{ paddingHorizontal: PAD, gap: space.lg }}>
          {friends.map((f) => {
            const on = coming.includes(f.id);
            return (
              <Tap key={f.id} haptic selected={on} onPress={() => toggleFriend(f.id)} accessibilityLabel={f.name} style={{ alignItems: 'center', width: 60 }}>
                <View style={{ padding: 2, borderRadius: 30, borderWidth: 2, borderColor: on ? color.maroon : 'transparent' }}>
                  <Avatar user={f} size={48} />
                  {on && (
                    <View style={{ position: 'absolute', right: -4, bottom: -4 }}>
                      <Pop trigger={on}>
                        <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: color.maroon, borderWidth: 2, borderColor: color.white, alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="check" size={12} color={color.white} strokeWidth={3} />
                        </View>
                      </Pop>
                    </View>
                  )}
                </View>
                <T numberOfLines={1} style={{ marginTop: 6, fontSize: 13, fontFamily: on ? font.semibold : font.body, color: on ? color.ink : color.inkSoft }}>
                  {f.name.split(' ')[0]}
                </T>
              </Tap>
            );
          })}
        </ScrollView>

        {/* Everyone's standard, then what it adds up to. */}
        <View style={{ marginHorizontal: PAD, marginTop: space.xl, borderRadius: radius.md, borderWidth: 1, borderColor: color.line, overflow: 'hidden' }}>
          {standards.map((s, i) => (
            <StandardLine key={s.id} userId={s.id} p={s.p} first={i === 0} />
          ))}
          <View style={{ padding: space.md, backgroundColor: color.sunken, flexDirection: 'row', gap: space.sm }}>
            <Icon name="shield" size={16} color={color.maroon} />
            <T v="small" style={{ flex: 1, color: color.ink }}>
              <T v="smallStrong">Strictest wins: </T>
              {strictest.length ? strictest.join(', ') : 'any halal works for everyone'}
              {trustAll ? '' : ` · only ${TRUST_OPTIONS.filter((t) => combined.trust.includes(t.key)).map((t) => t.label).join(', ')}`}
            </T>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, paddingHorizontal: PAD, marginTop: space.xl }}>
          <Ticker value={String(options.length)} style={{ fontFamily: font.extrabold, fontSize: 24, lineHeight: 30, color: color.maroon }} />
          <T v="bodyStrong">{options.length === 1 ? 'place works' : 'places work'} for {members.length === 1 ? 'you' : members.length === 2 ? 'both of you' : `all ${members.length} of you`}</T>
        </View>
        <T v="caption" style={{ paddingHorizontal: PAD, marginTop: 2 }}>
          Within {NEAR_MI} miles of campus. Pick 2 or 3 to vote on.
        </T>

        <View style={{ marginTop: space.sm }}>
          {options.slice(0, limit).map((o, i) => (
            <OptionRow key={o.place.id} o={o} solo={members.length === 1} first={i === 0} picked={picks.includes(o.place.id)} full={picks.length >= MAX_PICKS} onPick={() => togglePick(o.place.id)} />
          ))}
        </View>
        {options.length > limit && (
          <Tap onPress={() => setLimit((l) => l + PAGE)} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <T v="smallStrong" style={{ color: color.maroon }}>
              Show more
            </T>
          </Tap>
        )}
        {options.length === 0 && (
          <T v="small" style={{ paddingHorizontal: PAD, paddingVertical: space.lg }}>
            Nothing nearby fits everyone’s standard yet. Try a smaller group.
          </T>
        )}
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: PAD, paddingTop: space.md, paddingBottom: insets.bottom + space.md, backgroundColor: color.white, borderTopWidth: 1, borderTopColor: color.line }}>
        <Button
          label={coming.length === 0 ? 'Pick who’s coming' : picks.length < 2 ? `Pick ${2 - picks.length} more ${picks.length === 1 ? 'place' : 'places'}` : `Start a vote · ${picks.length} places`}
          onPress={start}
          disabled={coming.length === 0 || picks.length < 2}
        />
      </View>
    </View>
  );
}

function StandardLine({ userId, p, first }: { userId: string; p: HalalPrefs; first?: boolean }) {
  const { user, me } = useStore();
  const u = user(userId);
  const reqs = prefsShort(p);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.md, paddingVertical: 10, borderTopWidth: first ? 0 : 1, borderTopColor: color.line }}>
      <Avatar user={u} size={28} />
      <T v="smallStrong" style={{ width: 72 }} numberOfLines={1}>
        {userId === me.id ? 'You' : u.name.split(' ')[0]}
      </T>
      <T v="small" style={{ flex: 1 }} numberOfLines={2}>
        {reqs.length ? reqs.join(', ') : 'Any halal'}
      </T>
    </View>
  );
}

function OptionRow({ o, solo, first, picked, full, onPick }: { o: Option; solo: boolean; first?: boolean; picked: boolean; full: boolean; onPick: () => void }) {
  const { user, me } = useStore();
  const beenUsers = o.been.map(user);
  const beenText = o.been.length === 0 ? undefined : o.been.length === 1 ? `${o.been[0] === me.id ? 'You’ve' : `${beenUsers[0].name.split(' ')[0]} has`} been` : `${o.been.length} of you have been`;
  return (
    <View>
      {!first && <View style={{ height: 1, marginLeft: PAD, backgroundColor: color.line }} />}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: PAD, paddingVertical: space.md }}>
        <Tap onPress={() => router.push(`/restaurant/${o.place.id}`)} style={{ flex: 1 }}>
          <T v="heading" numberOfLines={1}>
            {o.place.name}
          </T>
          <T v="small" numberOfLines={1} style={{ marginTop: 2 }}>
            {dot(o.place.cuisine, o.place.neighborhood, fmtMiles(o.miles))}
          </T>
          <T v="caption" numberOfLines={1} style={{ marginTop: 4, color: o.status === 'meets' ? color.ink : color.inkSoft }}>
            {o.status === 'meets' ? (solo ? 'Fits your standard' : 'Fits everyone') : `Fits, but not confirmed: ${o.unknown.join(', ').toLowerCase()}`}
          </T>
          {beenText && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
              {beenUsers.length === 1 ? <Avatar user={beenUsers[0]} size={18} /> : <AvatarStack users={beenUsers} size={18} />}
              <T v="caption">{beenText}</T>
            </View>
          )}
        </Tap>
        {o.groupAvg != null && <Score value={o.groupAvg} size="sm" />}
        <Tap
          haptic
          selected={picked}
          onPress={onPick}
          accessibilityLabel={picked ? `Remove ${o.place.name} from the vote` : `Add ${o.place.name} to the vote`}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: !picked && full ? 0.35 : 1 }}
        >
          <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: picked ? 0 : 1.5, borderColor: color.lineStrong, backgroundColor: picked ? color.maroon : color.white, alignItems: 'center', justifyContent: 'center' }}>
            {picked && (
              <Pop trigger={picked}>
                <Icon name="check" size={14} color={color.white} strokeWidth={3} />
              </Pop>
            )}
          </View>
        </Tap>
      </View>
    </View>
  );
}
