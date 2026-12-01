import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { prefsSummary, useStore } from '../data/store';
import { color, font, radius, space } from '../theme';
import { FeedCard } from './FeedCard';
import { Icon } from './Icon';
import { PlaceRow } from './PlaceRow';
import { RecapBanner } from './RecapBanner';
import { Avatar, Button, Divider, Switch, T, Tap } from './ui';

export function Profile({ userId, back }: { userId: string; back?: boolean }) {
  const insets = useSafeAreaInsets();
  const { user, ratings, follows, me, toggleFollow, restaurant, reset, canSee, privacyOf, requests } = useStore();
  const u = user(userId);
  const isMe = userId === me.id;
  const following = (follows[me.id] ?? []).includes(userId);
  const requested = (requests ?? []).includes(userId);
  const locked = !canSee(userId);
  const isPrivate = privacyOf(userId).private;

  const theirs = useMemo(() => ratings.filter((r) => r.userId === userId), [ratings, userId]);
  const ranked = [...theirs].sort((a, b) => b.score - a.score);
  const recent = [...theirs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const followers = Object.entries(follows).filter(([, xs]) => xs.includes(userId)).length;
  const followingCount = (follows[userId] ?? []).length;

  // Top cuisine, for a one-line "taste" summary.
  const topCuisine = useMemo(() => {
    const c = new Map<string, number>();
    theirs.forEach((r) => {
      const k = restaurant(r.restaurantId).cuisine;
      c.set(k, (c.get(k) ?? 0) + 1);
    });
    return [...c.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  }, [theirs, restaurant]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.paper }} contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingBottom: space.xxxl }}>
      {back && (
        <Tap onPress={() => router.back()} style={{ paddingHorizontal: space.md, paddingVertical: space.sm, alignSelf: 'flex-start' }} accessibilityLabel="Back">
          <Icon name="chevronLeft" size={26} />
        </Tap>
      )}

      <View style={{ paddingHorizontal: space.lg, paddingTop: back ? 0 : space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <Avatar user={u} size={72} />
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: font.extrabold, fontSize: 22, lineHeight: 26, letterSpacing: -0.3 }}>{u.name}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              {isPrivate && <Icon name="lock" size={13} color={color.inkSoft} />}
              <T v="small">
                @{u.handle} · {u.school} {u.year ?? ''}
              </T>
            </View>
          </View>
        </View>
        {u.bio ? (
          <T v="body" style={{ marginTop: space.md }}>
            {u.bio}
          </T>
        ) : null}

        <View style={{ flexDirection: 'row', marginTop: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: color.line, backgroundColor: color.card }}>
          {[
            { n: new Set(theirs.map((r) => r.restaurantId)).size, l: 'Been' },
            { n: followers, l: 'Followers' },
            { n: followingCount, l: 'Following' },
          ].map((s, i) => (
            <View key={s.l} style={{ flex: 1, alignItems: 'center', paddingVertical: space.md, borderLeftWidth: i ? 1 : 0, borderLeftColor: color.line }}>
              <T style={{ fontFamily: font.displayBold, fontSize: 24, color: color.ink }}>{s.n}</T>
              <T v="caption">{s.l}</T>
            </View>
          ))}
        </View>

        {!locked && topCuisine ? (
          <T v="small" style={{ marginTop: space.md }}>
            Eats the most <T v="smallStrong">{topCuisine}</T>
          </T>
        ) : null}

        {isMe && <StandardCard />}
        {isMe && <PrivacyCard />}
        {isMe && <RecapBanner style={{ marginTop: space.lg }} />}

        {!isMe && (
          <Button
            label={following ? 'Following' : requested ? 'Requested' : isPrivate ? 'Request to follow' : 'Follow'}
            kind={following || requested ? 'secondary' : 'primary'}
            onPress={() => toggleFollow(userId)}
            style={{ marginTop: space.lg }}
          />
        )}

        {locked && (
          <View style={{ alignItems: 'center', marginTop: space.xl, padding: space.xl, borderRadius: radius.lg, borderWidth: 1, borderColor: color.line }}>
            <Icon name="lock" size={24} color={color.inkSoft} />
            <T v="heading" style={{ marginTop: space.sm }}>
              This profile is private
            </T>
            <T v="small" style={{ textAlign: 'center', marginTop: space.xs }}>
              {requested
                ? `Request sent. Once ${u.name.split(' ')[0]} approves it, you’ll see their ratings and lists.`
                : `Follow ${u.name.split(' ')[0]} to see their ratings and lists. Their scores still count toward each place’s average, without their name.`}
            </T>
          </View>
        )}
      </View>

      {!locked && ranked.length > 0 && (
        <View style={{ marginTop: space.xl }}>
          <T v="eyebrow" style={{ paddingHorizontal: space.lg, marginBottom: space.xs }}>
            {isMe ? 'Your top spots' : `${u.name.split(' ')[0]}’s top spots`}
          </T>
          {ranked.slice(0, 5).map((r, i) => (
            <View key={r.id}>
              {i > 0 && <Divider inset={space.lg + 22 + space.md} />}
              <PlaceRow place={restaurant(r.restaurantId)} rank={i + 1} score={r.score} showFriends={false} />
            </View>
          ))}
        </View>
      )}

      {!locked && recent.length > 0 && (
        <View style={{ marginTop: space.xl }}>
          <T v="eyebrow" style={{ paddingHorizontal: space.lg }}>
            Recent
          </T>
          {recent.map((r, i) => (
            <View key={r.id}>
              {i > 0 && <Divider inset={space.lg + 36 + space.md} />}
              <FeedCard rating={r} />
            </View>
          ))}
        </View>
      )}

      {isMe && (
        <View style={{ paddingHorizontal: space.lg, marginTop: space.xxl, gap: space.sm }}>
          <Divider />
          <T v="caption" style={{ marginTop: space.md }}>
            Restaurants are real LA spots with sourced halal info. People, ratings and reviews are demo content for the MTC demo.
          </T>
          <T v="caption" style={{ color: color.maroon, fontFamily: font.semibold }} onPress={reset}>
            Reset demo data
          </T>
        </View>
      )}
    </ScrollView>
  );
}

function StandardCard() {
  const { prefs } = useStore();
  return (
    <View style={{ marginTop: space.lg, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: color.line, backgroundColor: color.card }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <Icon name="shield" size={18} color={color.maroon} />
        <T v="bodyStrong" style={{ flex: 1 }}>
          Your halal standard
        </T>
        <Tap onPress={() => router.push({ pathname: '/welcome', params: { edit: '1' } })} style={{ paddingHorizontal: space.sm, paddingVertical: 4 }}>
          <T v="smallStrong" style={{ color: color.maroon }}>
            Edit
          </T>
        </Tap>
      </View>
      <T v="small" style={{ marginTop: 4 }}>
        {prefs ? prefsSummary(prefs) : 'Not set yet. Places aren\u2019t tailored to you.'}
      </T>
    </View>
  );
}

function PrivacyCard() {
  const { privacy, setPrivacy } = useStore();
  const p = privacy ?? { private: false, hideFromEveryone: false };
  return (
    <View style={{ marginTop: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: color.line, backgroundColor: color.card }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.lg }}>
        <Icon name="lock" size={18} color={color.maroon} />
        <T v="bodyStrong">Privacy</T>
      </View>
      <Toggle
        title="Private profile"
        detail="Only followers you approve see your ratings and lists. Your scores still count toward each place’s average, without your name."
        value={p.private}
        onChange={(v) => setPrivacy({ private: v })}
      />
      <Toggle
        title="Show my ratings in Everyone"
        detail={p.private ? 'Off while your profile is private.' : 'When this is off, only your followers see your posts.'}
        value={!p.private && !p.hideFromEveryone}
        disabled={p.private}
        onChange={(v) => setPrivacy({ hideFromEveryone: !v })}
        last
      />
    </View>
  );
}

function Toggle({ title, detail, value, onChange, disabled, last }: { title: string; detail: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean; last?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, paddingBottom: last ? space.lg : space.md }}>
      <View style={{ flex: 1, opacity: disabled ? 0.5 : 1 }}>
        <T v="smallStrong">{title}</T>
        <T v="caption" style={{ marginTop: 2 }}>
          {detail}
        </T>
      </View>
      <Switch value={value} onChange={onChange} disabled={disabled} label={title} />
    </View>
  );
}
