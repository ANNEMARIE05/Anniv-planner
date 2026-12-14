import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { initials } from '@/lib/labels';
import { useAnniversaireStore } from '@/store/anniversaire-store';

type Props = {
  prenom: string;
  nom: string;
  photoUri?: string;
  size?: number;
  fallback?: 'initials' | 'mascotte';
};

const LIGHT_TONES = [
  { bg: '#EBEBEF', text: '#27272A' },
  { bg: '#E6E8EE', text: '#243044' },
  { bg: '#EAEAE7', text: '#2E2D2A' },
  { bg: '#E8ECEA', text: '#22362D' },
] as const;

const DARK_TONES = [
  { bg: '#232329', text: '#E4E4E8' },
  { bg: '#1F2430', text: '#D6DFEE' },
  { bg: '#262522', text: '#E2E0D8' },
  { bg: '#1E2723', text: '#CFE3D9' },
] as const;

function pickToneIndex(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return Math.abs(hash) % LIGHT_TONES.length;
}

/** Avatar monogramme rectiligne et sobre, ou photo recadrée aux angles subtils. */
export function AvatarPersonne({
  prenom,
  nom,
  photoUri,
  size = 44,
}: Props) {
  const theme = useTheme();
  const mode = useAnniversaireStore((s) => s.preferences.theme);
  const radius = Math.max(6, Math.min(10, Math.round(size * 0.16)));
  const fontSize = Math.round(size * 0.34);

  if (photoUri) {
    return (
      <Image
        source={{ uri: photoUri }}
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          borderWidth: 1,
          borderColor: theme.border,
        }}
        contentFit="cover"
      />
    );
  }

  const label = initials(prenom, nom) || prenom.slice(0, 2).toUpperCase() || 'S';
  const tones = mode === 'sombre' ? DARK_TONES : LIGHT_TONES;
  const tone = tones[pickToneIndex(`${prenom}${nom}`)];

  return (
    <View
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: tone.bg,
          borderColor: theme.border,
        },
      ]}>
      <Text
        style={{
          color: tone.text,
          fontFamily: Fonts.semibold,
          fontSize,
          letterSpacing: 0.3,
        }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
