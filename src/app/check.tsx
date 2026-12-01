import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../components/Icon';
import { PillSwitch } from '../components/motion';
import { useToast } from '../components/Toast';
import { Button, Chip, T, Tap } from '../components/ui';
import { FLAG_LABELS, HOW_LABELS, useStore } from '../data/store';
import type { CheckFlag, CheckHow } from '../data/types';
import { color, font, radius, space } from '../theme';

type Kind = 'confirm' | 'flag';

/**
 * Check a place: say it's still halal (and how you know), or flag that something changed.
 * A check shows with your name and the date. A flag doesn't edit the listing; it asks the
 * Sufra team to re-check it.
 */
export default function Check() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { restaurant, addCheck } = useStore();
  const toast = useToast();
  const place = restaurant(id);
  const [kind, setKind] = useState<Kind>('confirm');
  const [how, setHow] = useState<CheckHow[]>([]);
  const [flag, setFlag] = useState<CheckFlag | undefined>();
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();

  const ready = kind === 'confirm' ? how.length > 0 : flag != null;

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };

  const submit = () => {
    if (!ready) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addCheck({ restaurantId: id, kind, how: kind === 'confirm' ? how : undefined, flag: kind === 'flag' ? flag : undefined, note: note.trim() || undefined, photoUri: photo });
    toast(kind === 'confirm' ? { title: 'Thanks for checking', sub: `${place.name} · checked today` } : { title: 'Sent to the Sufra team', sub: `They’ll re-check ${place.name}` });
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: color.paper }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingTop: Platform.OS === 'ios' ? space.lg : insets.top + space.md, paddingBottom: space.md }}>
        <Tap onPress={() => router.back()} accessibilityLabel="Close">
          <Icon name="close" size={22} />
        </Tap>
        <T v="heading" numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>
          Check {place.name}
        </T>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.huge }} keyboardShouldPersistTaps="handled">
        <T v="small">Checks show with your name and today’s date, so everyone can see how recent the halal info is.</T>

        <PillSwitch
          options={[
            { key: 'confirm', label: 'Still halal' },
            { key: 'flag', label: 'Something changed' },
          ]}
          value={kind}
          onChange={setKind}
          height={40}
          style={{ marginTop: space.lg }}
        />

        {kind === 'confirm' ? (
          <>
            <T v="eyebrow" style={{ marginTop: space.xl, marginBottom: space.sm }}>
              How do you know?
            </T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {(Object.keys(HOW_LABELS) as CheckHow[]).map((h) => (
                <Chip key={h} label={HOW_LABELS[h]} active={how.includes(h)} onPress={() => setHow((xs) => (xs.includes(h) ? xs.filter((x) => x !== h) : [...xs, h]))} />
              ))}
            </View>
          </>
        ) : (
          <>
            <T v="eyebrow" style={{ marginTop: space.xl, marginBottom: space.sm }}>
              What changed?
            </T>
            <View style={{ gap: space.sm }}>
              {(Object.keys(FLAG_LABELS) as CheckFlag[]).map((f) => {
                const on = flag === f;
                return (
                  <Tap
                    key={f}
                    haptic
                    onPress={() => setFlag(f)}
                    selected={on}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48, paddingHorizontal: space.lg, borderRadius: radius.md, borderWidth: 1, borderColor: on ? color.ink : color.lineStrong, backgroundColor: color.card }}
                  >
                    <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: on ? 6 : 1.5, borderColor: on ? color.maroon : color.lineStrong }} />
                    <T v="body" style={{ flex: 1 }}>
                      {FLAG_LABELS[f]}
                    </T>
                  </Tap>
                );
              })}
            </View>
            <T v="caption" style={{ marginTop: space.sm }}>
              A flag doesn’t change the listing. It asks the Sufra team to call the restaurant and re-check.
            </T>
          </>
        )}

        <T v="eyebrow" style={{ marginTop: space.xl, marginBottom: space.sm }}>
          Notes
        </T>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={kind === 'confirm' ? 'What did they tell you?' : 'What did you see?'}
          placeholderTextColor={color.muted}
          multiline
          style={{ minHeight: 88, padding: space.md, borderRadius: radius.md, backgroundColor: color.sunken, fontFamily: font.body, fontSize: 16, lineHeight: 22, color: color.ink, textAlignVertical: 'top' }}
        />

        <Tap
          onPress={pickPhoto}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.lineStrong, borderStyle: photo ? 'solid' : 'dashed' }}
        >
          {photo ? (
            <Image source={{ uri: photo }} style={{ width: 56, height: 56, borderRadius: radius.sm }} />
          ) : (
            <View style={{ width: 56, height: 56, borderRadius: radius.sm, backgroundColor: color.sunken, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="camera" size={22} color={color.inkSoft} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <T v="bodyStrong">{photo ? 'Photo added' : 'Add a photo of the certificate'}</T>
            <T v="small">{photo ? 'Tap to change it' : 'Or the halal sign. Optional.'}</T>
          </View>
        </Tap>

        <Button label={kind === 'confirm' ? 'Post check' : 'Send flag'} onPress={submit} disabled={!ready} style={{ marginTop: space.xl }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
