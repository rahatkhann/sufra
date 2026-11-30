import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Animated from 'react-native-reanimated';

import { HalalTags } from '../components/Halal';
import { Icon } from '../components/Icon';
import { Ticker } from '../components/motion';
import { PlaceRow } from '../components/PlaceRow';
import { ScoreSlider } from '../components/ScoreSlider';
import { useToast } from '../components/Toast';
import { Button, Divider, T, Tap } from '../components/ui';
import { matchesQuery, rankOf, useStore } from '../data/store';
import { CSS_EASE_OUT, blur, duration } from '../motion';
import { color, font, radius, space } from '../theme';

function verdict(s: number) {
  if (s >= 5) return 'Go now. Bring people.';
  if (s >= 4.5) return 'Really, really good';
  if (s >= 4) return 'Good, would go back';
  if (s >= 3) return 'Fine. It did the job';
  if (s >= 2) return 'Wouldn’t rush back';
  return 'Skip it';
}

export default function Rate() {
  const params = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const { restaurants, restaurant, rate, ratings, me } = useStore();
  const toast = useToast();
  const [placeId, setPlaceId] = useState<string | undefined>(params.id);
  const existing = placeId ? ratings.find((r) => r.userId === me.id && r.restaurantId === placeId) : undefined;

  const [q, setQ] = useState('');
  const [score, setScore] = useState<number | undefined>(existing?.score);
  const [dish, setDish] = useState(existing?.dish ?? '');
  const [review, setReview] = useState(existing?.review ?? '');
  const [photo, setPhoto] = useState<string | undefined>(existing?.photoUri);

  const matches = useMemo(() => restaurants.filter((r) => matchesQuery(r, q)), [restaurants, q]);

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: true, aspect: [4, 3] });
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };

  const submit = () => {
    if (!placeId || score == null) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const posted = rate({ restaurantId: placeId, score, dish: dish.trim() || undefined, review: review.trim() || undefined, photoUri: photo });
    // Confirm it landed, and where it sits in your list, as the sheet closes.
    const rank = rankOf([posted, ...ratings.filter((r) => !(r.userId === me.id && r.restaurantId === placeId))], me.id, placeId);
    const name = restaurant(placeId).name;
    toast({
      score,
      title: existing ? 'Rating updated' : 'Posted to your friends',
      sub: rank ? `${name} · #${rank.rank} of your ${rank.total}` : name,
      onPress: () => router.push(`/post/${posted.id}`),
    });
    router.back();
  };

  const place = placeId ? restaurant(placeId) : undefined;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: color.paper }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingTop: Platform.OS === 'ios' ? space.lg : insets.top + space.md, paddingBottom: space.md }}>
        <Tap onPress={() => router.back()} accessibilityLabel="Close">
          <Icon name="close" size={22} />
        </Tap>
        <T v="heading" style={{ flex: 1, textAlign: 'center' }}>
          {place ? (existing ? 'Update rating' : 'Rate') : 'Where did you eat?'}
        </T>
        <View style={{ width: 22 }} />
      </View>
      <Divider />

      {!place ? (
        <View style={{ flex: 1 }}>
          <View style={{ margin: space.lg, flexDirection: 'row', alignItems: 'center', gap: space.sm, height: 44, paddingHorizontal: space.md, borderRadius: radius.md, backgroundColor: color.sunken }}>
            <Icon name="search" size={18} color={color.muted} />
            <TextInput
              autoFocus
              value={q}
              onChangeText={setQ}
              placeholder="Restaurant, cuisine or dish"
              placeholderTextColor={color.muted}
              style={{ flex: 1, fontFamily: font.body, fontSize: 16, color: color.ink, height: 44, outlineWidth: 0 }}
            />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">
            {matches.map((r, i) => (
              <View key={r.id}>
                {i > 0 && <Divider inset={space.lg} />}
                <Tap onPress={() => setPlaceId(r.id)}>
                  <View pointerEvents="none">
                    <PlaceRow place={r} showFriends={false} />
                  </View>
                </Tap>
              </View>
            ))}
          </ScrollView>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: insets.bottom + 100 }} keyboardShouldPersistTaps="handled">
          <T style={{ fontFamily: font.extrabold, fontSize: 20, lineHeight: 24 }}>{place.name}</T>
          <T v="small" style={{ marginTop: 4, marginBottom: space.md }}>
            {place.cuisine} · {place.neighborhood}
          </T>
          <HalalTags halal={place.halal} />

          {/* score: the number rolls as you drag, the line under it says what it means */}
          <View style={{ alignItems: 'center', marginTop: space.xxl, height: 104, justifyContent: 'center' }}>
            {score != null ? (
              <Ticker value={score.toFixed(1)} style={{ fontFamily: font.extrabold, fontSize: 64, lineHeight: 70, letterSpacing: -1.5, color: color.maroon }} />
            ) : (
              <T style={{ fontFamily: font.extrabold, fontSize: 64, lineHeight: 70, color: color.line }}>–</T>
            )}
            <Animated.Text
              key={score != null ? verdict(score) : 'none'}
              style={[
                { fontFamily: font.semibold, fontSize: 15, lineHeight: 22, marginTop: 2, color: score != null ? color.ink : color.muted },
                score != null && {
                  animationName: { from: { opacity: 0, transform: [{ translateY: 4 }], ...blur(4) }, to: { opacity: 1, transform: [{ translateY: 0 }], ...blur(0) } },
                  animationDuration: duration.enter,
                  animationTimingFunction: CSS_EASE_OUT,
                },
              ]}
            >
              {score != null ? verdict(score) : 'How was it? Drag or tap the bar.'}
            </Animated.Text>
          </View>

          {/* Room above the track for the bubble that rides on the thumb. */}
          <View style={{ marginTop: space.huge }}>
            <ScoreSlider value={score} onChange={setScore} />
          </View>

          {/* details */}
          <T v="eyebrow" style={{ marginTop: space.xxl, marginBottom: space.sm }}>
            What did you get?
          </T>
          <TextInput
            value={dish}
            onChangeText={setDish}
            placeholder={place.dishes[0]}
            placeholderTextColor={color.muted}
            style={inputStyle}
          />

          <T v="eyebrow" style={{ marginTop: space.lg, marginBottom: space.sm }}>
            Notes for your friends
          </T>
          <TextInput
            value={review}
            onChangeText={setReview}
            placeholder="What should they order? Anything to know before going?"
            placeholderTextColor={color.muted}
            multiline
            style={[inputStyle, { height: 110, paddingTop: 12, textAlignVertical: 'top' }]}
          />

          <Tap onPress={pickPhoto} style={{ marginTop: space.lg }}>
            {photo ? (
              <Image source={{ uri: photo }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md }} contentFit="cover" />
            ) : (
              <View style={{ height: 76, borderRadius: radius.md, borderWidth: 1, borderStyle: 'dashed', borderColor: color.lineStrong, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm }}>
                <Icon name="camera" size={20} color={color.inkSoft} />
                <T v="smallStrong" style={{ color: color.inkSoft }}>
                  Add a photo
                </T>
              </View>
            )}
          </Tap>
        </ScrollView>
      )}

      {place && (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: space.lg, paddingBottom: Math.max(insets.bottom, space.lg), backgroundColor: color.paper, borderTopWidth: 1, borderTopColor: color.line }}>
          <Button label={score == null ? 'Pick a score' : existing ? 'Update' : 'Post to your friends'} onPress={submit} disabled={score == null} />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const inputStyle = {
  minHeight: 46,
  borderRadius: radius.md,
  borderWidth: 1,
  borderColor: color.lineStrong,
  backgroundColor: color.card,
  paddingHorizontal: space.md,
  fontFamily: font.body,
  fontSize: 16,
  color: color.ink,
  outlineWidth: 0,
} as const;
