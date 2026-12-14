import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { BonhommeFete } from '@/components/ui/bonhomme-fete';
import { useTheme } from '@/hooks/use-theme';
import { useAuthStore } from '@/store/auth-store';

/** Accès rapide au profil dans l’en-tête avec tête de bonhomme de fête. */
export function BoutonProfil() {
  const user = useAuthStore((s) => s.user);
  const theme = useTheme();

  return (
    <Pressable
      onPress={() => router.push('/parametres')}
      style={({ pressed }) => [styles.profile, pressed && { opacity: 0.78 }]}
      accessibilityRole="button"
      accessibilityLabel={user ? 'Mon profil' : 'Profil'}>
      {user?.photoUri ? (
        <Image
          source={{ uri: user.photoUri }}
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: theme.border,
          }}
          contentFit="cover"
        />
      ) : (
        <BonhommeFete size={40} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  profile: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
