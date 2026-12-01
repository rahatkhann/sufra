// Community halal checks on a restaurant page: who last confirmed the place is still halal,
// how they know, and how long ago. Older checks fade, because what someone saw six months ago
// is worth less than what someone saw last week. Flags never change a listing; they ask the
// Sufra team to re-check it, and the page says so.
import { router } from 'expo-router';
import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { FLAG_LABELS, HOW_LABELS, checksFor, freshness, timeAgo, useStore, type Freshness } from '../data/store';
import type { HalalCheck } from '../data/types';
import { color, font, PAD, radius, space } from '../theme';
import { Icon } from './Icon';
import { Avatar, Photo, T, Tap } from './ui';

const FADE: Record<Freshness['level'], number> = { fresh: 1, aging: 0.8, stale: 0.55 };
const BARS: Record<Freshness['level'], number> = { fresh: 3, aging: 2, stale: 1 };

const ago = (iso: string) => {
  const t = timeAgo(iso);
  return t === 'now' ? 'just now' : /^\d/.test(t) ? `${t} ago` : t;
};

/** Three short bars: full when someone checked this month, one when it's been over six months. */
function Meter({ fresh }: { fresh?: Freshness }) {
  const n = fresh ? BARS[fresh.level] : 0;
  return (
    <View style={{ flexDirection: 'row', gap: 3, alignItems: 'flex-end' }} accessible accessibilityLabel={fresh?.label ?? 'Not checked yet'}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ width: 5, height: 8 + i * 4, borderRadius: 2, backgroundColor: i < n ? color.maroon : color.lineStrong }} />
      ))}
    </View>
  );
}

/** A banner for the top of a restaurant page when someone flagged a change nobody has re-checked yet. */
export function FlagBanner({ placeId, style }: { placeId: string; style?: StyleProp<ViewStyle> }) {
  const { checks, user, me } = useStore();
  const { openFlags } = checksFor(checks ?? [], placeId);
  if (!openFlags.length) return null;
  const f = openFlags[0];
  return (
    <View style={[{ flexDirection: 'row', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.maroon, backgroundColor: color.white }, style]}>
      <Icon name="flag" size={18} color={color.maroon} strokeWidth={2} />
      <View style={{ flex: 1 }}>
        <T v="smallStrong" style={{ color: color.maroon }}>
          {openFlags.length === 1 ? 'Someone flagged a change' : `${openFlags.length} people flagged a change`}
        </T>
        <T v="small" style={{ color: color.ink }}>
          {FLAG_LABELS[f.flag ?? 'other']} · {f.userId === me.id ? 'you' : user(f.userId).name.split(' ')[0]}, {ago(f.createdAt)}
        </T>
        <T v="small">The listing stays as it is until the Sufra team re-checks it.</T>
      </View>
    </View>
  );
}

export function CommunityChecks({ placeId }: { placeId: string }) {
  const { checks, user } = useStore();
  const [all, setAll] = useState(false);
  const { list, lastConfirm } = checksFor(checks ?? [], placeId);
  const fresh = lastConfirm ? freshness(lastConfirm.createdAt) : undefined;
  const shown = all ? list : list.slice(0, 3);

  return (
    <View style={{ paddingHorizontal: PAD }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: color.sunken }}>
        <Meter fresh={fresh} />
        <View style={{ flex: 1 }}>
          <T v="smallStrong">{fresh ? fresh.label : 'No one has checked yet'}</T>
          <T v="small">
            {lastConfirm
              ? `${user(lastConfirm.userId).name.split(' ')[0]} confirmed it ${ago(lastConfirm.createdAt)}`
              : 'Next time you’re there, ask and let everyone know.'}
          </T>
        </View>
      </View>

      {shown.map((c) => (
        <CheckRow key={c.id} check={c} />
      ))}
      {list.length > 3 && (
        <Tap onPress={() => setAll((v) => !v)} style={{ height: 44, justifyContent: 'center' }}>
          <T v="smallStrong" style={{ color: color.maroon }}>
            {all ? 'Show less' : `See all ${list.length} checks`}
          </T>
        </Tap>
      )}

      <Tap
        haptic
        onPress={() => router.push({ pathname: '/check', params: { id: placeId } })}
        style={{ flexDirection: 'row', gap: space.sm, height: 44, marginTop: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.lineStrong, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="shield" size={17} color={color.ink} />
        <T style={{ fontFamily: font.semibold, fontSize: 15 }}>Check this place</T>
      </Tap>
    </View>
  );
}

function CheckRow({ check }: { check: HalalCheck }) {
  const { user, me } = useStore();
  const u = user(check.userId);
  const f = freshness(check.createdAt);
  const name = check.userId === me.id ? 'You' : u.name.split(' ')[0];
  const head = check.kind === 'confirm' ? `${name} confirmed it’s still halal` : `${name} flagged: ${FLAG_LABELS[check.flag ?? 'other'].toLowerCase()}`;
  const how = (check.how ?? []).map((h) => HOW_LABELS[h]).join(' · ');
  return (
    <View style={{ flexDirection: 'row', gap: space.md, paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: color.line, opacity: FADE[f.level] }}>
      <Avatar user={u} size={32} />
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {check.kind === 'flag' && <Icon name="flag" size={14} color={color.maroon} strokeWidth={2} />}
          <T style={{ flex: 1, fontFamily: font.bold, fontSize: 14, lineHeight: 19, color: check.kind === 'flag' ? color.maroon : color.ink }}>{head}</T>
        </View>
        <T v="caption" style={{ marginTop: 2 }}>
          {[how, ago(check.createdAt), f.level === 'stale' && f.label].filter(Boolean).join(' · ')}
        </T>
        {check.note ? <T style={{ marginTop: 4, fontSize: 14, lineHeight: 20 }}>{check.note}</T> : null}
        {check.photoUri ? (
          <View style={{ marginTop: space.sm }}>
            <Photo uri={check.photoUri} width={72} height={72} alt={`Photo from ${u.name}'s check`} />
          </View>
        ) : null}
      </View>
    </View>
  );
}
