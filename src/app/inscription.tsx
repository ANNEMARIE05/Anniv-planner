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

import { BonhommeFete } from '@/components/ui/bonhomme-fete';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { ChampTexte } from '@/components/ui/champ-texte';
import { FadeIn } from '@/components/ui/fade-in';
import { SelecteurDate } from '@/components/ui/selecteur-date';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { NOM_APP, SLOGAN_APP } from '@/lib/brand';
import { AUTH, REGLAGES } from '@/lib/guides';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { useAuthStore, type GenreUtilisateur } from '@/store/auth-store';

export default function InscriptionScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const register = useAuthStore((s) => s.register);
  const onboardingDone = useAnniversaireStore((s) => s.onboardingDone);
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [genre, setGenre] = useState<GenreUtilisateur>('femme');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const today = new Date();
  const [jour, setJour] = useState(today.getDate());
  const [mois, setMois] = useState(today.getMonth() + 1);
  const [annee, setAnnee] = useState(1998);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Redirect href={onboardingDone ? '/(tabs)' : '/onboarding'} />;
  }

  const submit = async () => {
    setError('');
    setLoading(true);
    const result = await register({
      prenom,
      nom,
      genre,
      email,
      password,
      jourNaissance: jour,
      moisNaissance: mois,
      anneeNaissance: annee,
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.replace(onboardingDone ? '/(tabs)' : '/onboarding');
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
                Créer un compte
              </Text>
              <Text style={[styles.lead, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                {AUTH.inscription}
              </Text>
            </View>

            <View style={styles.genreWrap}>
              <Text style={[styles.genreLabel, { color: theme.text, fontFamily: Fonts.semibold }]}>
                Votre avatar de fête
              </Text>
              <View style={styles.twoCol}>
                {(['femme', 'homme'] as const).map((g) => {
                  const active = genre === g;
                  return (
                    <Pressable
                      key={g}
                      onPress={() => setGenre(g)}
                      style={[
                        styles.genreCard,
                        {
                          backgroundColor: active ? theme.primarySoft : theme.surfaceMuted,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}>
                      <BonhommeFete size={44} genre={g} animated={active} />
                      <Text
                        style={{
                          color: active ? theme.primary : theme.text,
                          fontFamily: active ? Fonts.bold : Fonts.medium,
                          fontSize: 13.5,
                        }}>
                        {g === 'femme' ? 'Femme' : 'Homme'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <ChampTexte label="Prénom" placeholder="Camille" value={prenom} onChangeText={setPrenom} />
              </View>
              <View style={{ flex: 1 }}>
                <ChampTexte label="Nom" placeholder="Laurent" value={nom} onChangeText={setNom} />
              </View>
            </View>

            <SelecteurDate
              label="Date de naissance"
              hint={REGLAGES.naissance}
              value={{ jour, mois, annee }}
              onChange={(v) => {
                setJour(v.jour);
                setMois(v.mois);
                if (v.annee) setAnnee(v.annee);
              }}
            />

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
              placeholder="Au moins 6 caractères"
              secureTextEntry
              autoComplete="password-new"
              value={password}
              onChangeText={setPassword}
            />

            {error ? (
              <View style={[styles.errorBox, { backgroundColor: theme.dangerSoft, borderColor: theme.danger }]}>
                <Text style={[styles.errorText, { color: theme.danger, fontFamily: Fonts.medium }]}>
                  {error}
                </Text>
              </View>
            ) : null}

            <BoutonPrincipal
              label={loading ? 'Création…' : 'Créer mon compte'}
              onPress={submit}
              disabled={loading}
            />
          </View>

          <Text style={[styles.switch, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
            Déjà un compte ?{' '}
            <Link href="/connexion" style={{ color: theme.primary, fontFamily: Fonts.semibold }}>
              Se connecter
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
    paddingTop: Spacing.two,
  },
  shell: {
    width: '100%',
    maxWidth: 480,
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
  genreWrap: { gap: 8 },
  genreLabel: { fontSize: 13 },
  genreCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
  twoCol: { flexDirection: 'row', gap: Spacing.two },
  errorBox: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorText: { fontSize: 13 },
  switch: { textAlign: 'center', fontSize: 14 },
});
