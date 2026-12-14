import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeInRight,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { BonhommeFete } from '@/components/ui/bonhomme-fete';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { ConfettisBurst } from '@/components/ui/confettis-burst';
import { ModalConnexionWhatsApp } from '@/components/ui/modal-connexion-whatsapp';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { NOM_APP } from '@/lib/brand';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import { useAuthStore, type GenreUtilisateur } from '@/store/auth-store';

const TOTAL_STEPS = 4;

type FeatureRowProps = {
  icon: IconName;
  iconBg: string;
  iconColor: string;
  title: string;
  desc: string;
};

function FeatureRow({ icon, iconBg, iconColor, title, desc }: FeatureRowProps) {
  const theme = useTheme();
  return (
    <View style={styles.featureRow}>
      <View style={[styles.featureIcon, { backgroundColor: iconBg }]}>
        <AppIcon name={icon} size={16} color={iconColor} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <Text style={[styles.featureTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
          {title}
        </Text>
        <Text style={[styles.featureDesc, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
          {desc}
        </Text>
      </View>
    </View>
  );
}

export default function OnboardingScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const completeOnboarding = useAnniversaireStore((s) => s.completeOnboarding);
  const whatsapp = useAnniversaireStore((s) => s.preferences.whatsapp);
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [step, setStep] = useState(0);
  const [genre, setGenre] = useState<GenreUtilisateur>(user?.genre ?? 'femme');
  const [prenom, setPrenom] = useState(user?.prenom ?? 'Camille');
  const [confettiCount, setConfettiCount] = useState(0);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);

  const floatY = useSharedValue(0);
  const avatarPop = useSharedValue(1);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(
        withTiming(-4, {
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          reduceMotion: ReduceMotion.Never,
        }),
        withTiming(3, {
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          reduceMotion: ReduceMotion.Never,
        }),
      ),
      -1,
      true,
    );
  }, [floatY]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: avatarPop.value }],
  }));

  const selectGenre = (g: GenreUtilisateur) => {
    setGenre(g);
    updateProfile({ genre: g, photoUri: undefined });
    avatarPop.set(
      withSequence(
        withSpring(0.94, { damping: 12, stiffness: 380, reduceMotion: ReduceMotion.Never }),
        withSpring(1.04, { damping: 10, stiffness: 300, reduceMotion: ReduceMotion.Never }),
        withSpring(1, { damping: 14, stiffness: 260, reduceMotion: ReduceMotion.Never }),
      ),
    );
    setConfettiCount((c) => c + 1);
  };

  const finish = () => {
    const cleanPrenom = prenom.trim();
    updateProfile({
      genre,
      ...(cleanPrenom ? { prenom: cleanPrenom } : {}),
    });
    completeOnboarding();
    router.replace('/(tabs)');
  };

  const next = () => {
    if (step === 0) {
      const cleanPrenom = prenom.trim();
      updateProfile({
        genre,
        ...(cleanPrenom ? { prenom: cleanPrenom } : {}),
      });
    }
    if (step >= TOTAL_STEPS - 1) {
      setConfettiCount((c) => c + 1);
      setTimeout(finish, 260);
    } else {
      setStep((s) => s + 1);
    }
  };

  const back = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const waConnecte = !!whatsapp?.connecte;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: theme.background,
          paddingTop: insets.top + 14,
          paddingBottom: insets.bottom + 18,
        },
      ]}>
      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          <View
            style={[
              styles.brandMark,
              { backgroundColor: theme.primarySoft, borderColor: `${theme.primary}35` },
            ]}>
            <AppIcon name="cake" size={16} color={theme.primary} />
          </View>
          <Text style={[styles.brandName, { color: theme.text, fontFamily: Fonts.extraBold }]}>
            {NOM_APP}
          </Text>
        </View>

        <View style={styles.topRight}>
          <Text
            style={[
              styles.stepCounter,
              { color: theme.textSecondary, fontFamily: Fonts.semibold },
            ]}>
            {step + 1} / {TOTAL_STEPS}
          </Text>
          <Pressable onPress={finish} hitSlop={10}>
            <Text style={[styles.skipTop, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
              Passer
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.progressRow}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <Pressable
            key={i}
            onPress={() => setStep(i)}
            hitSlop={8}
            style={[
              styles.progressSeg,
              {
                backgroundColor: i <= step ? theme.primary : theme.border,
                opacity: i < step ? 0.55 : 1,
              },
            ]}
          />
        ))}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {step === 0 ? (
          <Animated.View
            key="step-0"
            entering={FadeInRight.duration(280).reduceMotion(ReduceMotion.Never)}
            style={styles.stepWrap}>
            <View
              style={[
                styles.heroCard,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <View style={[styles.kickerRow, { backgroundColor: theme.primarySoft }]}>
                <AppIcon name="cake" size={13} color={theme.primary} />
                <Text style={[styles.kickerText, { color: theme.primary, fontFamily: Fonts.bold }]}>
                  BIENVENUE SUR {NOM_APP.toUpperCase()}
                </Text>
              </View>

              <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.extraBold }]}>
                Choisissez votre avatar de fête
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                Faites-en un espace à votre image : votre compagnon festif vous suit dans toute l’application.
              </Text>

              <Animated.View style={[styles.genderGrid, popStyle]}>
                {(['femme', 'homme'] as const).map((g) => {
                  const active = genre === g;
                  return (
                    <Pressable
                      key={g}
                      onPress={() => selectGenre(g)}
                      style={[
                        styles.genderCard,
                        {
                          backgroundColor: active ? theme.primarySoft : theme.surfaceMuted,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}>
                      <View style={styles.genderCheckRow}>
                        <View
                          style={[
                            styles.checkBox,
                            {
                              backgroundColor: active ? theme.primary : theme.backgroundElement,
                              borderColor: active ? theme.primary : theme.border,
                            },
                          ]}>
                          {active ? (
                            <AppIcon name="check" size={11} color="#FFFFFF" strokeWidth={2.5} />
                          ) : null}
                        </View>
                      </View>
                      <BonhommeFete size={86} genre={g} animated={active} />
                      <Text
                        style={[
                          styles.genderLabel,
                          {
                            color: active ? theme.primary : theme.text,
                            fontFamily: active ? Fonts.bold : Fonts.semibold,
                          },
                        ]}>
                        {g === 'femme' ? 'Femme' : 'Homme'}
                      </Text>
                      <Text
                        style={[
                          styles.genderSub,
                          { color: theme.textSecondary, fontFamily: Fonts.regular },
                        ]}>
                        {active ? 'Sélectionné' : 'Choisir'}
                      </Text>
                    </Pressable>
                  );
                })}
              </Animated.View>

              <View style={styles.nameBox}>
                <Text style={[styles.nameLabel, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
                  Votre prénom
                </Text>
                <TextInput
                  value={prenom}
                  onChangeText={setPrenom}
                  placeholder="Camille ou Lucas"
                  placeholderTextColor={theme.textTertiary}
                  style={[
                    styles.nameInput,
                    {
                      backgroundColor: theme.surfaceMuted,
                      borderColor: theme.border,
                      color: theme.text,
                      fontFamily: Fonts.semibold,
                    },
                  ]}
                />
              </View>
            </View>
          </Animated.View>
        ) : null}

        {step === 1 ? (
          <Animated.View
            key="step-1"
            entering={FadeInRight.duration(280).reduceMotion(ReduceMotion.Never)}
            style={styles.stepWrap}>
            <View
              style={[
                styles.heroCard,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <View style={[styles.kickerRow, { backgroundColor: theme.goldSoft }]}>
                <AppIcon name="calendar" size={13} color={theme.accentGold} />
                <Text style={[styles.kickerText, { color: theme.accentGold, fontFamily: Fonts.bold }]}>
                  ZÉRO OUBLI · CALENDRIER CHIC
                </Text>
              </View>

              <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.extraBold }]}>
                Chaque date importante, toujours à l’œil
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                Retrouvez tous vos proches sur un agenda lumineux, avec des rappels doux avant le grand jour.
              </Text>

              <Animated.View
                style={[
                  styles.visualMock,
                  { backgroundColor: theme.primarySoft, borderColor: `${theme.primary}30` },
                  floatStyle,
                ]}>
                <View style={styles.mockTop}>
                  <View style={[styles.mockDateTag, { backgroundColor: theme.backgroundElement }]}>
                    <AppIcon name="cake" size={13} color={theme.primary} />
                    <Text style={[styles.mockDateText, { color: theme.primary, fontFamily: Fonts.bold }]}>
                      Aujourd’hui · 13 déc.
                    </Text>
                  </View>
                  <Text style={[styles.mockAge, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
                    J-0
                  </Text>
                </View>
                <View style={styles.mockPersonRow}>
                  <BonhommeFete size={40} genre={genre} animated={false} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.mockName, { color: theme.text, fontFamily: Fonts.bold }]}>
                      Claire Moreau · 30 ans
                    </Text>
                    <Text style={[styles.mockMeta, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                      Carte personnalisée et vœu déjà prêts
                    </Text>
                  </View>
                  <View style={[styles.mockIconChip, { backgroundColor: theme.backgroundElement }]}>
                    <AppIcon name="gift" size={15} color={theme.accentGold} />
                  </View>
                </View>
              </Animated.View>

              <View style={styles.featuresList}>
                <FeatureRow
                  icon="bell"
                  iconBg={theme.goldSoft}
                  iconColor={theme.accentGold}
                  title="Rappels progressifs"
                  desc="Alertes à J-7, J-3, J-1 et le matin du jour J."
                />
                <FeatureRow
                  icon="image"
                  iconBg={theme.primarySoft}
                  iconColor={theme.primary}
                  title="Cartes personnalisées"
                  desc="Ajoutez vos photos, stickers festifs et mots doux en quelques secondes."
                />
              </View>
            </View>
          </Animated.View>
        ) : null}

        {step === 2 ? (
          <Animated.View
            key="step-2"
            entering={FadeInRight.duration(280).reduceMotion(ReduceMotion.Never)}
            style={styles.stepWrap}>
            <View
              style={[
                styles.heroCard,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <View style={[styles.kickerRow, { backgroundColor: theme.successSoft }]}>
                <AppIcon name="send" size={13} color={theme.success} />
                <Text style={[styles.kickerText, { color: theme.success, fontFamily: Fonts.bold }]}>
                  WHATSAPP DIRECT · ZÉRO EFFORT
                </Text>
              </View>

              <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.extraBold }]}>
                Votre message part tout seul le jour J
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                Reliez votre WhatsApp une fois : vos vœux s’envoient directement dans le groupe ou à la personne à l’heure choisie.
              </Text>

              <Animated.View
                style={[
                  styles.visualMock,
                  { backgroundColor: theme.successSoft, borderColor: `${theme.success}35` },
                  floatStyle,
                ]}>
                <View style={styles.mockTop}>
                  <View style={[styles.mockDateTag, { backgroundColor: theme.backgroundElement }]}>
                    <AppIcon name="users" size={13} color={theme.success} />
                    <Text style={[styles.mockDateText, { color: theme.success, fontFamily: Fonts.bold }]}>
                      Groupe « Équipe Produit »
                    </Text>
                  </View>
                  <Text style={[styles.mockAge, { color: theme.success, fontFamily: Fonts.bold }]}>
                    08:00 · Auto
                  </Text>
                </View>
                <View
                  style={[
                    styles.waPreviewBubble,
                    { backgroundColor: theme.backgroundElement, borderColor: `${theme.success}25` },
                  ]}>
                  <Text style={[styles.waBubbleText, { color: theme.text, fontFamily: Fonts.regular }]}>
                    « Joyeux anniversaire Aminata ! Toute l’équipe te souhaite une très belle journée et une année lumineuse. »
                  </Text>
                </View>
              </Animated.View>

              <Pressable
                onPress={() => setShowWhatsAppModal(true)}
                style={[
                  styles.waQuickCard,
                  { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                ]}>
                <View
                  style={[
                    styles.featureIcon,
                    { backgroundColor: waConnecte ? theme.successSoft : theme.primarySoft },
                  ]}>
                  <AppIcon
                    name={waConnecte ? 'check' : 'message'}
                    size={15}
                    color={waConnecte ? theme.success : theme.primary}
                  />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.featureTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                    {waConnecte ? `WhatsApp relié (${whatsapp?.numero})` : 'Relier mon compte WhatsApp'}
                  </Text>
                  <Text style={[styles.featureDesc, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                    {waConnecte ? 'Appuyez pour voir vos groupes synchronisés' : 'Connexion rapide par code ou QR Code'}
                  </Text>
                </View>
                <AppIcon name="chevron-right" size={15} color={theme.textTertiary} />
              </Pressable>

              <View style={styles.featuresList}>
                <FeatureRow
                  icon="clock"
                  iconBg={theme.goldSoft}
                  iconColor={theme.accentGold}
                  title="Dès 00:01 ou au petit matin"
                  desc="Soyez toujours le premier à souhaiter un joyeux anniversaire."
                />
              </View>
            </View>
          </Animated.View>
        ) : null}

        {step === 3 ? (
          <Animated.View
            key="step-3"
            entering={FadeInRight.duration(280).reduceMotion(ReduceMotion.Never)}
            style={styles.stepWrap}>
            <View
              style={[
                styles.heroCard,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <View style={[styles.kickerRow, { backgroundColor: theme.goldSoft }]}>
                <AppIcon name="star" size={13} color={theme.accentGold} />
                <Text style={[styles.kickerText, { color: theme.accentGold, fontFamily: Fonts.bold }]}>
                  CERCLE & JUMEAUX DE DATE
                </Text>
              </View>

              <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.extraBold }]}>
                Prêt à fêter avec vos proches, {prenom.trim() || 'vous'} ?
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                Rencontrez vos jumeaux d’anniversaire, retrouvez vos amis et célébrez chaque date avec élégance.
              </Text>

              <Animated.View
                style={[
                  styles.visualMock,
                  { backgroundColor: theme.goldSoft, borderColor: `${theme.accentGold}40` },
                  floatStyle,
                ]}>
                <View style={styles.mockTop}>
                  <View style={[styles.mockDateTag, { backgroundColor: theme.backgroundElement }]}>
                    <AppIcon name="star" size={13} color={theme.accentGold} />
                    <Text style={[styles.mockDateText, { color: theme.accentGold, fontFamily: Fonts.bold }]}>
                      Match exact · 24 décembre
                    </Text>
                  </View>
                  <Text style={[styles.mockAge, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
                    2 profils
                  </Text>
                </View>
                <View style={styles.twinRow}>
                  <View style={[styles.twinChip, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
                    <BonhommeFete size={30} genre="homme" animated={false} />
                    <Text style={[styles.twinName, { color: theme.text, fontFamily: Fonts.semibold }]}>
                      Noah · Paris
                    </Text>
                  </View>
                  <View style={[styles.twinChip, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
                    <BonhommeFete size={30} genre="femme" animated={false} />
                    <Text style={[styles.twinName, { color: theme.text, fontFamily: Fonts.semibold }]}>
                      Inès · Lyon
                    </Text>
                  </View>
                </View>
              </Animated.View>

              <View style={styles.featuresList}>
                <FeatureRow
                  icon="users"
                  iconBg={theme.primarySoft}
                  iconColor={theme.primary}
                  title="Réseau d’anniversaires"
                  desc="Ajoutez vos proches en un clic dans votre calendrier."
                />
                <FeatureRow
                  icon="heart"
                  iconBg={theme.successSoft}
                  iconColor={theme.success}
                  title="Tout est déjà prêt"
                  desc="Nous avons préparé quelques exemples pour que vous puissiez tout tester tout de suite."
                />
              </View>
            </View>
          </Animated.View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerRow}>
          {step > 0 ? (
            <BoutonPrincipal
              label="Retour"
              variant="secondary"
              onPress={back}
              style={{ flex: 0.55 }}
            />
          ) : null}
          <BoutonPrincipal
            label={step === TOTAL_STEPS - 1 ? 'C’est parti !' : 'Continuer'}
            iconNode={
              <AppIcon
                name={step === TOTAL_STEPS - 1 ? 'cake' : 'chevron-right'}
                size={16}
                color={theme.primaryText}
              />
            }
            onPress={next}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      <ModalConnexionWhatsApp
        visible={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}
      />
      <ConfettisBurst trigger={confettiCount} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topHeader: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: { fontSize: 16.5, letterSpacing: -0.3 },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepCounter: { fontSize: 12.5, fontVariant: ['tabular-nums'] },
  skipTop: { fontSize: 13.5 },
  progressRow: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three + 2,
    flexDirection: 'row',
    gap: 6,
    marginTop: 14,
    marginBottom: 8,
  },
  progressSeg: { flex: 1, height: 4, borderRadius: 2 },
  scroll: { flex: 1, minHeight: 0 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three + 2,
    paddingVertical: 12,
  },
  stepWrap: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  heroCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three + 4,
    gap: 14,
  },
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  kickerText: { fontSize: 11, letterSpacing: 0.6 },
  title: { fontSize: 24, lineHeight: 30, letterSpacing: -0.6 },
  subtitle: { fontSize: 14.5, lineHeight: 21, marginTop: -4 },
  genderGrid: { flexDirection: 'row', gap: 10, marginTop: 2 },
  genderCard: {
    flex: 1,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    padding: 12,
    alignItems: 'center',
    gap: 7,
  },
  genderCheckRow: { width: '100%', alignItems: 'flex-end', marginBottom: -6 },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderLabel: { fontSize: 15, marginTop: 2 },
  genderSub: { fontSize: 11.5, marginTop: -4 },
  nameBox: { gap: 6, marginTop: 2 },
  nameLabel: { fontSize: 12.5 },
  nameInput: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    fontSize: 14.5,
  },
  visualMock: { borderRadius: Radius.md, borderWidth: 1, padding: 12, gap: 10 },
  mockTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mockDateTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  mockDateText: { fontSize: 12 },
  mockAge: { fontSize: 12, fontVariant: ['tabular-nums'] },
  mockPersonRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mockName: { fontSize: 14.5 },
  mockMeta: { fontSize: 12, marginTop: 1 },
  mockIconChip: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waPreviewBubble: {
    borderRadius: Radius.sm,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  waBubbleText: { fontSize: 13, lineHeight: 19 },
  waQuickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  twinRow: { flexDirection: 'row', gap: 8 },
  twinChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  twinName: { fontSize: 12.5, flexShrink: 1 },
  featuresList: { gap: 10, marginTop: 2 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  featureIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: { fontSize: 13.5 },
  featureDesc: { fontSize: 12.5, lineHeight: 18 },
  footer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three + 2,
    paddingTop: 8,
  },
  footerRow: { flexDirection: 'row', gap: 10 },
});
