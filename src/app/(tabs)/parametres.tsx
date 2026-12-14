import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { AppIcon } from '@/components/ui/app-icon';
import { BonhommeFete } from '@/components/ui/bonhomme-fete';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { ChampTexte } from '@/components/ui/champ-texte';
import {
  ModalConfirmation,
  type ConfirmationDialog,
} from '@/components/ui/modal-confirmation';
import { ModalConnexionWhatsApp } from '@/components/ui/modal-connexion-whatsapp';
import { PastilleQuota } from '@/components/ui/pastille-quota';
import { ACCENT_PALETTES, Fonts, Radius, Spacing } from '@/constants/theme';
import { MOCK_WHATSAPP_CONTACTS, MOCK_WHATSAPP_GROUPES } from '@/data/mock-whatsapp';
import { useTheme } from '@/hooks/use-theme';
import { NOM_APP, SLOGAN_APP } from '@/lib/brand';
import { HEURES_DEFAUT } from '@/lib/guides';
import { formatDateAnniv } from '@/lib/labels';
import { pickImageFromLibrary } from '@/lib/pick-image';
import { partageService } from '@/services/partageService';
import { useAuthStore } from '@/store/auth-store';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import type { AccentPaletteId } from '@/types/anniversaire';

export default function ParametresScreen() {
  const theme = useTheme();
  const preferences = useAnniversaireStore((s) => s.preferences);
  const updatePreferences = useAnniversaireStore((s) => s.updatePreferences);
  const toggleEnvoiAutoWhatsApp = useAnniversaireStore((s) => s.toggleEnvoiAutoWhatsApp);
  const clearData = useAnniversaireStore((s) => s.clearData);
  const exportData = useAnniversaireStore((s) => s.exportData);
  const resetOnboarding = useAnniversaireStore((s) => s.resetOnboarding);
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const logout = useAuthStore((s) => s.logout);

  const [editing, setEditing] = useState(false);
  const [prenom, setPrenom] = useState(user?.prenom ?? '');
  const [nom, setNom] = useState(user?.nom ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [jour, setJour] = useState(user?.jourNaissance ? String(user.jourNaissance) : '');
  const [mois, setMois] = useState(user?.moisNaissance ? String(user.moisNaissance) : '');
  const [annee, setAnnee] = useState(user?.anneeNaissance ? String(user.anneeNaissance) : '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [dialog, setDialog] = useState<ConfirmationDialog | null>(null);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);

  const wa = preferences.whatsapp;
  const waConnecte = !!wa?.connecte;

  const startEdit = () => {
    setPrenom(user?.prenom ?? '');
    setNom(user?.nom ?? '');
    setEmail(user?.email ?? '');
    setJour(user?.jourNaissance ? String(user.jourNaissance) : '');
    setMois(user?.moisNaissance ? String(user.moisNaissance) : '');
    setAnnee(user?.anneeNaissance ? String(user.anneeNaissance) : '');
    setBio(user?.bio ?? '');
    setEditing(true);
  };

  const themes = [
    { id: 'clair' as const, label: 'Clair' },
    { id: 'sombre' as const, label: 'Sombre' },
  ];

  const saveProfile = () => {
    const j = Number(jour);
    const m = Number(mois);
    if (!j || j < 1 || j > 31 || !m || m < 1 || m > 12) {
      setDialog({
        title: 'Date invalide',
        message: 'Indiquez un jour (1–31) et un mois (1–12) valides.',
      });
      return;
    }
    updateProfile({
      prenom: prenom.trim() || user?.prenom || '',
      nom: nom.trim(),
      email: email.trim() || user?.email || '',
      jourNaissance: j,
      moisNaissance: m,
      anneeNaissance: annee ? Number(annee) : undefined,
      bio: bio.trim() || undefined,
    });
    setEditing(false);
  };

  const changePhoto = async () => {
    const uri = await pickImageFromLibrary();
    if (uri) updateProfile({ photoUri: uri });
  };

  const doLogout = () => {
    setDialog({
      title: 'Se déconnecter ?',
      message: 'Vous reviendrez sur l’écran de connexion.',
      confirmLabel: 'Déconnexion',
      destructive: true,
      onConfirm: () => {
        logout();
        router.replace('/connexion');
      },
    });
  };

  return (
    <Screen
      title="Profil"
      subtitle="Compte personnel et préférences de l’application."
      tabSafe
      showProfile={false}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <View style={styles.profileHeader}>
            <Pressable
              onPress={changePhoto}
              accessibilityRole="button"
              accessibilityLabel="Changer la photo de profil"
              style={styles.avatarWrap}>
              {user?.photoUri ? (
                <Image
                  source={{ uri: user.photoUri }}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: Radius.md,
                    borderWidth: 1,
                    borderColor: theme.border,
                  }}
                  contentFit="cover"
                />
              ) : (
                <BonhommeFete size={64} />
              )}
              <View
                style={[
                  styles.cameraBadge,
                  { backgroundColor: theme.primary, borderColor: theme.backgroundElement },
                ]}>
                <AppIcon name="camera" size={11} color={theme.primaryText} />
              </View>
            </Pressable>

            <View style={styles.profileMeta}>
              <Text
                style={[styles.profileName, { color: theme.text, fontFamily: Fonts.bold }]}
                numberOfLines={1}>
                {user?.prenom} {user?.nom}
              </Text>
              <Text
                style={[styles.profileEmail, { color: theme.textSecondary, fontFamily: Fonts.regular }]}
                numberOfLines={1}>
                {user?.email}
              </Text>
              {user?.jourNaissance && user?.moisNaissance ? (
                <Text
                  style={{
                    color: theme.textSecondary,
                    fontSize: 12.5,
                    fontFamily: Fonts.medium,
                    marginTop: 2,
                  }}>
                  Né(e) le {formatDateAnniv(user.jourNaissance, user.moisNaissance)}
                  {user.anneeNaissance ? ` ${user.anneeNaissance}` : ''}
                </Text>
              ) : null}
            </View>

            {!editing ? (
              <Pressable
                onPress={startEdit}
                style={[
                  styles.editBtn,
                  { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                ]}>
                <AppIcon name="edit" size={14} color={theme.text} />
              </Pressable>
            ) : null}
          </View>

          {!editing && user?.bio ? (
            <Text
              style={{
                color: theme.textSecondary,
                fontSize: 13.5,
                lineHeight: 20,
                fontFamily: Fonts.regular,
                paddingTop: 10,
                borderTopWidth: 1,
                borderTopColor: theme.border,
              }}>
              {user.bio}
            </Text>
          ) : null}

          {!editing ? (
            <View style={[styles.avatarGenderBlock, { borderTopColor: theme.border }]}>
              <Text style={[styles.subLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
                Avatar de fête
              </Text>
              <View style={styles.twoCol}>
                {(['femme', 'homme'] as const).map((g) => {
                  const active = (user?.genre ?? 'femme') === g;
                  return (
                    <Pressable
                      key={g}
                      onPress={() => updateProfile({ genre: g, photoUri: undefined })}
                      style={[
                        styles.genderCard,
                        {
                          backgroundColor: active ? theme.primarySoft : theme.surfaceMuted,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}>
                      <BonhommeFete size={36} genre={g} animated={false} />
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
          ) : null}

          {editing ? (
            <View style={[styles.editForm, { borderTopColor: theme.border }]}>
              <View style={styles.twoCol}>
                <View style={{ flex: 1 }}>
                  <ChampTexte label="Prénom" value={prenom} onChangeText={setPrenom} />
                </View>
                <View style={{ flex: 1 }}>
                  <ChampTexte label="Nom" value={nom} onChangeText={setNom} />
                </View>
              </View>
              <ChampTexte
                label="Email"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <View style={styles.dateRow}>
                <View style={{ flex: 1 }}>
                  <ChampTexte
                    label="Jour"
                    placeholder="JJ"
                    keyboardType="number-pad"
                    maxLength={2}
                    value={jour}
                    onChangeText={setJour}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <ChampTexte
                    label="Mois"
                    placeholder="MM"
                    keyboardType="number-pad"
                    maxLength={2}
                    value={mois}
                    onChangeText={setMois}
                  />
                </View>
                <View style={{ flex: 1.2 }}>
                  <ChampTexte
                    label="Année"
                    placeholder="AAAA"
                    keyboardType="number-pad"
                    maxLength={4}
                    value={annee}
                    onChangeText={setAnnee}
                  />
                </View>
              </View>
              <ChampTexte
                label="Présentation"
                placeholder="Quelques mots sur vous"
                value={bio}
                onChangeText={setBio}
                multiline
              />
              <View style={styles.rowActions}>
                <BoutonPrincipal
                  label="Annuler"
                  variant="ghost"
                  size="sm"
                  onPress={() => setEditing(false)}
                  style={{ flex: 1 }}
                />
                <BoutonPrincipal label="Enregistrer" size="sm" onPress={saveProfile} style={{ flex: 1 }} />
              </View>
            </View>
          ) : null}
        </View>

        <Section title="WhatsApp Direct" theme={theme}>
          <Pressable
            onPress={() => setShowWhatsAppModal(true)}
            style={({ pressed }) => [styles.waRow, pressed && { opacity: 0.78 }]}>
            <View
              style={[
                styles.waBadgeIcon,
                {
                  backgroundColor: waConnecte ? theme.successSoft : theme.primarySoft,
                  borderColor: waConnecte ? `${theme.success}35` : `${theme.primary}35`,
                },
              ]}>
              <AppIcon
                name={waConnecte ? 'check' : 'message'}
                size={16}
                color={waConnecte ? theme.success : theme.primary}
              />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Text style={{ color: theme.text, fontSize: 14.5, fontFamily: Fonts.semibold }}>
                {waConnecte ? `Connecté · ${wa?.numero}` : 'Relier votre compte WhatsApp'}
              </Text>
              <Text
                numberOfLines={1}
                style={{ color: theme.textSecondary, fontSize: 12.5, fontFamily: Fonts.regular }}>
                {waConnecte
                  ? `${MOCK_WHATSAPP_GROUPES.length} groupes · ${MOCK_WHATSAPP_CONTACTS.length} contacts synchronisés`
                  : 'Pour envoyer vos vœux dans un groupe ou en privé le jour J'}
              </Text>
            </View>
            <Text
              style={{
                color: waConnecte ? theme.success : theme.primary,
                fontSize: 13,
                fontFamily: Fonts.semibold,
              }}>
              {waConnecte ? 'Gérer' : 'Connecter'}
            </Text>
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <Row
            label="Envoi automatique le jour J"
            subtitle="Part directement dans le groupe ou au contact sans action manuelle"
            theme={theme}
            right={
              <Switch
                value={waConnecte && (wa?.envoiAutoActif ?? true)}
                disabled={!waConnecte}
                onValueChange={toggleEnvoiAutoWhatsApp}
                trackColor={{ true: theme.success, false: theme.border }}
              />
            }
          />
        </Section>

        <Section title="Apparence" theme={theme}>
          <View style={styles.subGroup}>
            <Text style={[styles.subLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
              Thème
            </Text>
            <View
              style={[
                styles.segmentTrack,
                { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
              ]}>
              {themes.map((t) => {
                const active = preferences.theme === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => updatePreferences({ theme: t.id })}
                    style={[
                      styles.segmentItem,
                      active && {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.border,
                      },
                    ]}>
                    <Text
                      style={{
                        color: active ? theme.text : theme.textSecondary,
                        fontFamily: active ? Fonts.semibold : Fonts.medium,
                        fontSize: 13,
                      }}>
                      {t.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.subGroup}>
            <Text style={[styles.subLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
              Accentuation
            </Text>
            <View style={styles.rowWrap}>
              {ACCENT_PALETTES.map((p) => {
                const active = (preferences.accentPalette ?? 'corail') === p.id;
                const swatch = preferences.theme === 'sombre' ? p.primaryDark : p.primaryLight;
                return (
                  <Pressable
                    key={p.id}
                    onPress={() => updatePreferences({ accentPalette: p.id as AccentPaletteId })}
                    style={[
                      styles.paletteChip,
                      {
                        borderColor: active ? theme.primary : theme.border,
                        backgroundColor: active ? theme.surfaceMuted : theme.backgroundElement,
                      },
                    ]}>
                    <View style={[styles.paletteSquare, { backgroundColor: swatch }]} />
                    <Text
                      style={{
                        color: active ? theme.text : theme.textSecondary,
                        fontFamily: active ? Fonts.semibold : Fonts.medium,
                        fontSize: 13,
                      }}>
                      {p.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Section>

        <Section title="Notifications" theme={theme}>
          <Row
            label="Rappels d’anniversaire"
            subtitle="Alerte avant le jour J sur cet appareil"
            theme={theme}
            right={
              <Switch
                value={preferences.notificationsActivees}
                onValueChange={(v) => updatePreferences({ notificationsActivees: v })}
                trackColor={{ true: theme.primary, false: theme.border }}
              />
            }
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <View style={styles.subGroup}>
            <Text style={[styles.subLabel, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
              Heure par défaut
            </Text>
            <View style={styles.rowWrap}>
              {HEURES_DEFAUT.map((h) => {
                const active = preferences.heureDefaut === h;
                return (
                  <Pressable
                    key={h}
                    onPress={() => updatePreferences({ heureDefaut: h })}
                    style={[
                      styles.timeChip,
                      {
                        backgroundColor: active ? theme.primary : theme.surfaceMuted,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}>
                    <Text
                      style={{
                        color: active ? theme.primaryText : theme.text,
                        fontFamily: active ? Fonts.semibold : Fonts.medium,
                        fontSize: 13,
                        fontVariant: ['tabular-nums'],
                      }}>
                      {h}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Section>

        <Section title="Studio de vœux" theme={theme}>
          <PastilleQuota />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <Row
            label="Inclure des emojis"
            subtitle="Ajoutés aux suggestions générées"
            theme={theme}
            right={
              <Switch
                value={preferences.emojis}
                onValueChange={(v) => updatePreferences({ emojis: v })}
                trackColor={{ true: theme.primary, false: theme.border }}
              />
            }
          />
        </Section>

        <Section title="Données & session" theme={theme}>
          <ActionRow
            label="Exporter mes données"
            icon="share"
            theme={theme}
            onPress={() => partageService.partagerMessage(exportData(), `Export ${NOM_APP}`)}
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <ActionRow
            label="Aperçu de l’écran de bienvenue"
            icon="cake"
            theme={theme}
            onPress={() => {
              resetOnboarding();
              router.push('/onboarding');
            }}
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <ActionRow
            label="Effacer les données locales"
            icon="x"
            theme={theme}
            destructive
            onPress={() =>
              setDialog({
                title: 'Effacer les données ?',
                message: 'Toutes les fiches locales seront supprimées. Vous pourrez recharger des exemples depuis l’accueil.',
                confirmLabel: 'Effacer',
                destructive: true,
                onConfirm: clearData,
              })
            }
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <ActionRow
            label="Se déconnecter"
            icon="logout"
            theme={theme}
            destructive
            onPress={doLogout}
          />
        </Section>

        <Text
          style={{
            color: theme.textTertiary,
            textAlign: 'center',
            fontSize: 12,
            fontFamily: Fonts.regular,
            marginTop: 4,
          }}>
          {NOM_APP} · {SLOGAN_APP}
        </Text>
      </ScrollView>

      <ModalConfirmation
        visible={!!dialog}
        title={dialog?.title ?? ''}
        message={dialog?.message ?? ''}
        confirmLabel={dialog?.confirmLabel}
        cancelLabel={dialog?.cancelLabel}
        destructive={dialog?.destructive}
        onClose={() => setDialog(null)}
        onConfirm={dialog?.onConfirm}
      />

      <ModalConnexionWhatsApp
        visible={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}
      />
    </Screen>
  );
}

function Section({
  title,
  children,
  theme,
}: {
  title: string;
  children: React.ReactNode;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={styles.sectionBlock}>
      <Text style={[styles.sectionHeader, { color: theme.textSecondary, fontFamily: Fonts.semibold }]}>
        {title}
      </Text>
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}>
        {children}
      </View>
    </View>
  );
}

function Row({
  label,
  subtitle,
  right,
  theme,
}: {
  label: string;
  subtitle?: string;
  right: React.ReactNode;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: theme.text, fontSize: 14.5, fontFamily: Fonts.medium }}>{label}</Text>
        {subtitle ? (
          <Text style={{ color: theme.textSecondary, fontSize: 12.5, fontFamily: Fonts.regular }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

function ActionRow({
  label,
  icon,
  theme,
  destructive,
  onPress,
}: {
  label: string;
  icon: 'share' | 'cake' | 'x' | 'logout';
  theme: ReturnType<typeof useTheme>;
  destructive?: boolean;
  onPress: () => void;
}) {
  const color = destructive ? theme.danger : theme.text;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.actionRow, pressed && { opacity: 0.7 }]}>
      <AppIcon name={icon} size={16} color={color} />
      <Text style={{ color, fontSize: 14.5, fontFamily: Fonts.medium, flex: 1 }}>{label}</Text>
      <AppIcon name="chevron-right" size={15} color={theme.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { gap: 11, paddingBottom: Spacing.five },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 10,
  },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  profileMeta: { flex: 1, gap: 2, minWidth: 0 },
  profileName: { fontSize: 18, letterSpacing: -0.3 },
  profileEmail: { fontSize: 13 },
  avatarWrap: { position: 'relative' },
  cameraBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 22,
    height: 22,
    borderRadius: Radius.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editForm: {
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  dateRow: { flexDirection: 'row', gap: 8 },
  rowActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  sectionBlock: { gap: 8 },
  sectionHeader: { fontSize: 12.5, paddingLeft: 2 },
  sectionCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 12,
  },
  subGroup: { gap: 8 },
  subLabel: { fontSize: 13 },
  divider: { height: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  segmentTrack: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  paletteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  paletteSquare: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  timeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  waRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  waBadgeIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarGenderBlock: {
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 8,
  },
  genderCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
});
