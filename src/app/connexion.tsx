import { Link, Redirect, router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/app-icon';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { ChampTexte } from '@/components/ui/champ-texte';
import { FadeIn } from '@/components/ui/fade-in';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { NOM_APP, SLOGAN_APP } from '@/lib/brand';
import { AUTH } from '@/lib/guides';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { useAuthStore } from '@/store/auth-store';

export default function ConnexionScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const loginDemo = useAuthStore((s) => s.loginDemo);
  const onboardingDone = useAnniversaireStore((s) => s.onboardingDone);
  const [email, setEmail] = useState('camille.laurent@souhait.app');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Redirect href={onboardingDone ? '/(tabs)' : '/onboarding'} />;
  }

  const submit = async () => {
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.replace(onboardingDone ? '/(tabs)' : '/onboarding');
  };

  const openDemo = () => {
    loginDemo();
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.background, paddingTop: insets.top + 16 }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 28 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <FadeIn style={styles.shell}>
          <View style={styles.brandRow}>
            <View style={[styles.brandMark, { backgroundColor: theme.surfaceInverse }]}>
              <Text style={[styles.brandLetter, { color: theme.textInverse, fontFamily: Fonts.extraBold }]}>
                S
              </Text>
            </View>
            <View>
              <Text style={[styles.brandName, { color: theme.text, fontFamily: Fonts.bold }]}>
                {NOM_APP}
              </Text>
              <Text style={[styles.slogan, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                {SLOGAN_APP}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <View style={{ gap: 4 }}>
              <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.extraBold }]}>
                Connexion
              </Text>
              <Text style={[styles.lead, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                {AUTH.connexion}
              </Text>
            </View>

            <ChampTexte
              label="Email"
              placeholder="vous@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              value={email}
              onChangeText={setEmail}
            />

            <ChampTexte
              label="Mot de passe"
              placeholder="Votre mot de passe"
              secureTextEntry={!showPassword}
              autoComplete="password"
              value={password}
              onChangeText={setPassword}
              rightElement={
                <Pressable
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={8}
                  accessibilityLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
                  <AppIcon
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={16}
                    color={theme.textSecondary}
                  />
                </Pressable>
              }
            />

            {error ? (
              <View style={[styles.errorBox, { backgroundColor: theme.dangerSoft, borderColor: theme.danger }]}>
                <Text style={[styles.errorText, { color: theme.danger, fontFamily: Fonts.medium }]}>
                  {error}
                </Text>
              </View>
            ) : null}

            <View style={{ gap: Spacing.two }}>
              <BoutonPrincipal
                label={loading ? 'Connexion…' : 'Se connecter'}
                onPress={submit}
                disabled={loading}
              />
              <BoutonPrincipal
                label="Accès rapide (compte démo)"
                variant="secondary"
                onPress={openDemo}
              />
            </View>
          </View>

          <Text style={[styles.switch, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
            Pas encore de compte ?{' '}
            <Link href="/inscription" style={{ color: theme.primary, fontFamily: Fonts.semibold }}>
              Créer un compte
            </Link>
          </Text>
        </FadeIn>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three + 2,
    paddingTop: Spacing.three,
  },
  shell: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    gap: Spacing.three + 2,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLetter: { fontSize: 18 },
  brandName: { fontSize: 17, letterSpacing: -0.3 },
  slogan: { fontSize: 12.5 },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  title: { fontSize: 24, letterSpacing: -0.6 },
  lead: { fontSize: 14, lineHeight: 20 },
  errorBox: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorText: { fontSize: 13 },
  switch: { textAlign: 'center', fontSize: 14 },
});
