import { Image } from 'expo-image';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/app-icon';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { CarteMessageAnniversaire } from '@/components/ui/carte-message-anniversaire';
import { FondPersoThumb, ModalPaywallCarte } from '@/components/ui/modal-paywall-carte';
import { FormeApercu, PhotoMasquee } from '@/components/ui/photo-masquee';
import { StickerTheme } from '@/components/ui/sticker-theme';
import {
  CARTE_FONDS,
  CARTE_FORMES,
  CARTE_STICKERS,
  CARTE_TEXT_COLORS,
  EMOJIS_CARTE,
  Fonts,
  MaxContentWidth,
  PHOTO_FORMES,
  Radius,
  Spacing,
  STICKER_SLOTS,
  type CarteFormeId,
  type CarteStickerId,
  type CarteThemeId,
  type PhotoFormeId,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { NOM_APP } from '@/lib/brand';
import { pickImageFromLibrary } from '@/lib/pick-image';
import {
  FONDS_PAR_PACK,
  FONDS_PERSO_OFFERTS,
  PRIX_PACK_FCFA,
  peutAjouterFondPerso,
} from '@/lib/quota-cartes';
import { useAnniversaireStore } from '@/store/anniversaire-store';
import type { CartePersonnalisation, Personne } from '@/types/anniversaire';

type Props = {
  visible: boolean;
  personne: Personne;
  message: string;
  onClose: () => void;
  onSave: (carte: CartePersonnalisation) => void;
};

const MAX_STICKERS = 4;
type Onglet = 'fond' | 'stickers' | 'photos' | 'message';

function emptyPhotoSlots(): (string | null)[] {
  return Array.from({ length: STICKER_SLOTS.length }, () => null);
}

function buildInitial(personne: Personne, message: string): CartePersonnalisation {
  const base =
    personne.carte ?? {
      theme: 'fleurie' as const,
      messagePerso: message,
      photoUri: personne.photoUri,
      showPhoto: true,
    };
  const photos = base.photoStickers?.length
    ? [...base.photoStickers, ...emptyPhotoSlots()].slice(0, MAX_STICKERS)
    : emptyPhotoSlots();
  return {
    ...base,
    messagePerso: base.messagePerso ?? message,
    photoUri: base.photoUri ?? personne.photoUri,
    carteForme: base.carteForme ?? 'rectangulaire',
    photoForme: base.photoForme ?? 'arrondi',
    photoStickersForme: base.photoStickersForme ?? 'arrondi',
    stickers: base.stickers ?? [],
    photoStickers: photos,
    titre: base.titre,
    signature: base.signature ?? '',
    couleurTitre: base.couleurTitre,
    couleurNom: base.couleurNom,
    couleurMessage: base.couleurMessage,
    couleurSignature: base.couleurSignature,
    titreGras: base.titreGras,
    messageGras: base.messageGras,
  };
}

function ColorRow({
  value,
  onChange,
}: {
  value?: string;
  onChange: (color: string) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.colorRow}>
      {CARTE_TEXT_COLORS.map((c) => {
        const hex = c.hex;
        const on = value === hex;
        return (
          <Pressable
            key={c.id}
            onPress={() => onChange(hex)}
            accessibilityLabel={c.label}
            style={[
              styles.colorDot,
              {
                backgroundColor: hex,
                borderColor: on ? theme.primary : hex === '#FFFFFF' ? theme.borderStrong : hex,
              },
              on && styles.colorDotOn,
            ]}
          />
        );
      })}
    </View>
  );
}

function EmojiRow({ onPick }: { onPick: (emoji: string) => void }) {
  const theme = useTheme();
  return (
    <View style={styles.emojiWrap}>
      {EMOJIS_CARTE.map((e) => (
        <Pressable
          key={e}
          onPress={() => onPick(e)}
          style={[styles.emojiChip, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
          <Text style={styles.emoji}>{e}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ModalPersonnaliserCarte({
  visible,
  personne,
  message,
  onClose,
  onSave,
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const prefs = useAnniversaireStore((s) => s.preferences);
  const acheterFondPerso = useAnniversaireStore((s) => s.acheterFondPerso);
  const ajouterFondPersoUri = useAnniversaireStore((s) => s.ajouterFondPersoUri);

  const [draft, setDraft] = useState<CartePersonnalisation>(() =>
    buildInitial(personne, message),
  );
  const [onglet, setOnglet] = useState<Onglet>('fond');
  const [showPreview, setShowPreview] = useState(true);
  const [paywallFond, setPaywallFond] = useState(false);
  const [wasVisible, setWasVisible] = useState(visible);

  if (visible && !wasVisible) {
    setWasVisible(true);
    setDraft(buildInitial(personne, message));
    setOnglet('fond');
    setShowPreview(true);
  } else if (!visible && wasVisible) {
    setWasVisible(false);
  }

  const pickPhoto = async () => {
    const uri = await pickImageFromLibrary();
    if (uri) setDraft((d) => ({ ...d, photoUri: uri, showPhoto: true }));
  };

  const selectedStickers = draft.stickers ?? [];
  const photoSlots = draft.photoStickers ?? emptyPhotoSlots();
  const fondsPerso = prefs.fondsPersoUris ?? [];
  const peutAjouterFond = peutAjouterFondPerso(fondsPerso.length, prefs.fondsPersoDebloques);

  const toggleSticker = (id: CarteStickerId) => {
    setDraft((d) => {
      const current = d.stickers ?? [];
      if (current.includes(id)) {
        return { ...d, stickers: current.filter((s) => s !== id) };
      }
      if (current.length >= MAX_STICKERS) return d;
      return { ...d, stickers: [...current, id] };
    });
  };

  const applyThemePack = (themeId: Exclude<CarteThemeId, 'perso'>) => {
    setDraft((d) => ({
      ...d,
      theme: themeId,
      fondPersoUri: undefined,
    }));
  };

  const insertEmoji = (field: 'messagePerso' | 'signature', emoji: string) => {
    setDraft((d) => ({
      ...d,
      [field]: `${d[field] ?? ''}${emoji}`,
    }));
  };

  const applyFondPerso = (uri: string) => {
    setDraft((d) => ({
      ...d,
      theme: 'perso',
      fondPersoUri: uri,
    }));
  };

  const demanderNouveauFond = async () => {
    if (!peutAjouterFond) {
      setPaywallFond(true);
      return;
    }
    const uri = await pickImageFromLibrary();
    if (!uri) return;
    ajouterFondPersoUri(uri);
    applyFondPerso(uri);
  };

  const setPhotoSlot = async (index: number) => {
    const uri = await pickImageFromLibrary();
    if (!uri) return;
    setDraft((d) => {
      const next = [...(d.photoStickers ?? emptyPhotoSlots())];
      next[index] = uri;
      return { ...d, photoStickers: next.slice(0, MAX_STICKERS) };
    });
  };

  const clearPhotoSlot = (index: number) => {
    setDraft((d) => {
      const next = [...(d.photoStickers ?? emptyPhotoSlots())];
      next[index] = null;
      return { ...d, photoStickers: next };
    });
  };

  const tabs: { id: Onglet; label: string }[] = [
    { id: 'fond', label: 'Fond' },
    { id: 'stickers', label: 'Stickers' },
    { id: 'photos', label: 'Photos' },
    { id: 'message', label: 'Texte' },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoid}>
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: theme.background,
                borderColor: theme.border,
              },
            ]}>
            <View
              style={[
                styles.sheetHeader,
                {
                  backgroundColor: theme.backgroundElement,
                  borderBottomColor: theme.border,
                },
              ]}>
              <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.bold }]}>
                Personnaliser la carte
              </Text>
              <View style={styles.headerRight}>
                <Pressable
                  onPress={() => setShowPreview((v) => !v)}
                  style={[
                    styles.previewToggle,
                    { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                  ]}>
                  <AppIcon
                    name={showPreview ? 'eye-off' : 'eye'}
                    size={13}
                    color={theme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.previewToggleText,
                      { color: theme.text, fontFamily: Fonts.semibold },
                    ]}>
                    {showPreview ? 'Masquer' : 'Aperçu'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={onClose}
                  hitSlop={10}
                  style={[
                    styles.closeBtn,
                    { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                  ]}>
                  <AppIcon name="x" size={16} color={theme.text} />
                </Pressable>
              </View>
            </View>

            <ScrollView
              style={styles.mainScroll}
              contentContainerStyle={styles.mainScrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled>
              {showPreview ? (
                <View style={styles.previewBox} pointerEvents="none">
                  <CarteMessageAnniversaire
                    prenom={personne.prenom}
                    nom={personne.nom}
                    message={draft.messagePerso || message}
                    photoUri={draft.photoUri || personne.photoUri}
                    personalisation={draft}
                    compact
                  />
                </View>
              ) : null}

              <View
                style={[
                  styles.tabs,
                  { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                ]}>
                {tabs.map((t) => {
                  const on = onglet === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => setOnglet(t.id)}
                      style={[
                        styles.tab,
                        on && {
                          backgroundColor: theme.backgroundElement,
                          borderColor: theme.border,
                        },
                      ]}>
                      <Text
                        style={{
                          color: on ? theme.primary : theme.textSecondary,
                          fontFamily: on ? Fonts.bold : Fonts.medium,
                          fontSize: 12.5,
                        }}>
                        {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View
                style={[
                  styles.panelCard,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                ]}>
                {onglet === 'fond' ? (
                  <View style={{ gap: Spacing.three }}>
                    <View style={{ gap: 8 }}>
                      <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                        Forme du cadre
                      </Text>
                      <View style={styles.formeGrid}>
                        {CARTE_FORMES.map((f) => {
                          const on = (draft.carteForme ?? 'rectangulaire') === f.id;
                          return (
                            <Pressable
                              key={f.id}
                              onPress={() =>
                                setDraft((d) => ({ ...d, carteForme: f.id as CarteFormeId }))
                              }
                              style={[
                                styles.carteFormeChip,
                                {
                                  borderColor: on ? theme.primary : theme.border,
                                  backgroundColor: on ? theme.primarySoft : theme.surfaceMuted,
                                },
                              ]}>
                              <View
                                style={[
                                  styles.carteFormeApercu,
                                  {
                                    borderRadius: Math.min(f.radius, 12),
                                    borderColor: on ? theme.primary : theme.textSecondary,
                                    backgroundColor: on ? theme.primary : 'transparent',
                                  },
                                ]}
                              />
                              <Text
                                numberOfLines={1}
                                style={{
                                  color: on ? theme.primary : theme.text,
                                  fontFamily: on ? Fonts.semibold : Fonts.medium,
                                  fontSize: 12.5,
                                  flexShrink: 1,
                                }}>
                                {f.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View style={{ gap: 8 }}>
                      <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                        Fond de carte
                      </Text>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.themes}>
                        {CARTE_FONDS.map((t) => {
                          const on = draft.theme === t.id;
                          return (
                            <Pressable
                              key={t.id}
                              onPress={() => applyThemePack(t.id)}
                              style={[
                                styles.themeChip,
                                {
                                  borderColor: on ? theme.primary : theme.border,
                                  backgroundColor: on ? theme.primarySoft : theme.surfaceMuted,
                                },
                              ]}>
                              <Image source={t.image} style={styles.themeThumb} contentFit="cover" />
                              <Text
                                style={{
                                  color: on ? theme.primary : theme.text,
                                  fontFamily: Fonts.semibold,
                                  fontSize: 12,
                                }}>
                                {t.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                        {fondsPerso.map((uri) => {
                          const on = draft.theme === 'perso' && draft.fondPersoUri === uri;
                          return (
                            <Pressable
                              key={uri}
                              onPress={() => applyFondPerso(uri)}
                              style={[
                                styles.themeChip,
                                {
                                  borderColor: on ? theme.primary : theme.border,
                                  backgroundColor: on ? theme.primarySoft : theme.surfaceMuted,
                                },
                              ]}>
                              <FondPersoThumb uri={uri} size={86} />
                              <Text
                                style={{
                                  color: theme.text,
                                  fontFamily: Fonts.semibold,
                                  fontSize: 12,
                                }}>
                                Ma photo
                              </Text>
                            </Pressable>
                          );
                        })}
                        <Pressable
                          onPress={demanderNouveauFond}
                          style={[
                            styles.themeChip,
                            styles.addChip,
                            { borderColor: theme.border, backgroundColor: theme.surfaceMuted },
                          ]}>
                          <AppIcon name="camera" size={20} color={theme.primary} />
                          <Text
                            style={{
                              color: theme.primary,
                              fontFamily: Fonts.bold,
                              fontSize: 12,
                            }}>
                            {peutAjouterFond ? 'Ma photo' : `${PRIX_PACK_FCFA} F`}
                          </Text>
                        </Pressable>
                      </ScrollView>
                      <Text
                        style={{
                          color: theme.textSecondary,
                          fontSize: 12,
                          lineHeight: 17,
                          fontFamily: Fonts.regular,
                        }}>
                        {CARTE_FONDS.length} cartes {NOM_APP} incluses + {FONDS_PERSO_OFFERTS} fond photo offert.
                      </Text>
                      {!peutAjouterFond ? (
                        <BoutonPrincipal
                          label={`${PRIX_PACK_FCFA} FCFA — ${FONDS_PAR_PACK} fonds photo`}
                          variant="secondary"
                          size="sm"
                          onPress={() => setPaywallFond(true)}
                        />
                      ) : null}
                    </View>
                  </View>
                ) : null}

                {onglet === 'stickers' ? (
                  <View style={{ gap: Spacing.two + 4 }}>
                    <View style={styles.stickerHeader}>
                      <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                        Stickers aux coins
                      </Text>
                      <Text
                        style={{
                          color: theme.textSecondary,
                          fontSize: 12,
                          fontFamily: Fonts.semibold,
                          fontVariant: ['tabular-nums'],
                        }}>
                        {selectedStickers.length}/{MAX_STICKERS}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: theme.textSecondary,
                        fontSize: 12.5,
                        fontFamily: Fonts.regular,
                      }}>
                      Sélectionnez jusqu’à {MAX_STICKERS} motifs festifs pour habiller les coins.
                    </Text>
                    <View style={styles.stickerGrid}>
                      {CARTE_STICKERS.map((s) => {
                        const on = selectedStickers.includes(s.id);
                        return (
                          <Pressable
                            key={s.id}
                            onPress={() => toggleSticker(s.id)}
                            style={[
                              styles.stickerChip,
                              {
                                borderColor: on ? theme.primary : theme.border,
                                backgroundColor: on ? theme.primarySoft : theme.surfaceMuted,
                              },
                            ]}>
                            <StickerTheme id={s.id} size={38} />
                            <Text
                              style={{
                                color: on ? theme.primary : theme.text,
                                fontFamily: on ? Fonts.semibold : Fonts.medium,
                                fontSize: 11.5,
                              }}>
                              {s.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                {onglet === 'photos' ? (
                  <View style={{ gap: Spacing.three }}>
                    <View style={styles.photoRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                          Photo centrale
                        </Text>
                        <Text
                          style={{
                            color: theme.textSecondary,
                            fontSize: 12.5,
                            fontFamily: Fonts.regular,
                            marginTop: 2,
                          }}>
                          Afficher le portrait au centre de la carte.
                        </Text>
                      </View>
                      <Switch
                        value={draft.showPhoto}
                        onValueChange={(v) => setDraft((d) => ({ ...d, showPhoto: v }))}
                        trackColor={{ true: theme.primary, false: theme.borderStrong }}
                      />
                    </View>

                    {draft.showPhoto ? (
                      <View style={{ gap: 10 }}>
                        <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                          Forme du portrait
                        </Text>
                        <View style={styles.formeGrid}>
                          {PHOTO_FORMES.map((f) => {
                            const on = (draft.photoForme ?? 'arrondi') === f.id;
                            return (
                              <Pressable
                                key={`centre-${f.id}`}
                                onPress={() =>
                                  setDraft((d) => ({ ...d, photoForme: f.id as PhotoFormeId }))
                                }
                                style={[
                                  styles.formeChip,
                                  {
                                    borderColor: on ? theme.primary : theme.border,
                                    backgroundColor: on ? theme.primarySoft : theme.surfaceMuted,
                                  },
                                ]}>
                                <FormeApercu
                                  forme={f.id}
                                  size={24}
                                  color={on ? theme.primary : theme.textSecondary}
                                />
                                <Text
                                  style={{
                                    color: on ? theme.primary : theme.text,
                                    fontFamily: Fonts.medium,
                                    fontSize: 11,
                                  }}>
                                  {f.label}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                        <View style={styles.photoActions}>
                          {draft.photoUri ? (
                            <PhotoMasquee
                              uri={draft.photoUri}
                              size={76}
                              forme={draft.photoForme ?? 'arrondi'}
                              borderColor={theme.primary}
                              borderWidth={2}
                            />
                          ) : null}
                          <BoutonPrincipal
                            label={draft.photoUri ? 'Changer la photo' : 'Importer une photo'}
                            iconNode={<AppIcon name="camera" size={15} color={theme.primaryText} />}
                            size="sm"
                            onPress={pickPhoto}
                          />
                        </View>
                      </View>
                    ) : null}

                    <View style={{ gap: 8 }}>
                      <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                        Photos aux 4 coins
                      </Text>
                      <View style={styles.photoSlots}>
                        {photoSlots.map((uri, index) => (
                          <View
                            key={`slot-${index}`}
                            style={[
                              styles.photoSlot,
                              { borderColor: theme.border, backgroundColor: theme.surfaceMuted },
                            ]}>
                            {uri ? (
                              <>
                                <Image source={{ uri }} style={styles.slotImg} contentFit="cover" />
                                <Pressable
                                  onPress={() => clearPhotoSlot(index)}
                                  style={[styles.slotClear, { backgroundColor: theme.primary }]}>
                                  <AppIcon name="x" size={12} color={theme.primaryText} />
                                </Pressable>
                              </>
                            ) : (
                              <Pressable onPress={() => setPhotoSlot(index)} style={styles.slotEmpty}>
                                <AppIcon name="camera" size={18} color={theme.primary} />
                                <Text
                                  style={{
                                    color: theme.textSecondary,
                                    fontSize: 11,
                                    fontFamily: Fonts.semibold,
                                  }}>
                                  Coin {index + 1}
                                </Text>
                              </Pressable>
                            )}
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                ) : null}

                {onglet === 'message' ? (
                  <View style={{ gap: Spacing.three }}>
                    <View style={{ gap: 8 }}>
                      <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                        Titre de la carte
                      </Text>
                      <TextInput
                        value={draft.titre ?? 'Joyeux anniversaire'}
                        onChangeText={(text) => setDraft((d) => ({ ...d, titre: text }))}
                        placeholder="Joyeux anniversaire"
                        placeholderTextColor={theme.textTertiary}
                        style={[
                          styles.inputSingle,
                          {
                            backgroundColor: theme.input,
                            borderColor: theme.border,
                            color: theme.text,
                            fontFamily: Fonts.regular,
                          },
                        ]}
                      />
                      <ColorRow
                        value={draft.couleurTitre}
                        onChange={(couleurTitre) => setDraft((d) => ({ ...d, couleurTitre }))}
                      />
                      <Pressable
                        onPress={() =>
                          setDraft((d) => ({ ...d, titreGras: d.titreGras === false }))
                        }
                        style={[
                          styles.toggleChip,
                          {
                            borderColor: draft.titreGras !== false ? theme.primary : theme.border,
                            backgroundColor:
                              draft.titreGras !== false ? theme.primarySoft : theme.surfaceMuted,
                          },
                        ]}>
                        <Text
                          style={{
                            color: draft.titreGras !== false ? theme.primary : theme.text,
                            fontFamily: draft.titreGras !== false ? Fonts.bold : Fonts.medium,
                            fontSize: 12.5,
                          }}>
                          Titre en gras
                        </Text>
                      </Pressable>
                    </View>

                    <View style={{ gap: 8 }}>
                      <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                        Message
                      </Text>
                      <TextInput
                        multiline
                        value={draft.messagePerso ?? ''}
                        onChangeText={(text) => setDraft((d) => ({ ...d, messagePerso: text }))}
                        placeholder={message || 'Écrivez votre message'}
                        placeholderTextColor={theme.textTertiary}
                        style={[
                          styles.input,
                          {
                            backgroundColor: theme.input,
                            borderColor: theme.border,
                            color: theme.text,
                            fontFamily: Fonts.regular,
                          },
                        ]}
                      />
                      <EmojiRow onPick={(e) => insertEmoji('messagePerso', e)} />
                      <ColorRow
                        value={draft.couleurMessage}
                        onChange={(couleurMessage) => setDraft((d) => ({ ...d, couleurMessage }))}
                      />
                      <Pressable
                        onPress={() => setDraft((d) => ({ ...d, messageGras: !d.messageGras }))}
                        style={[
                          styles.toggleChip,
                          {
                            borderColor: draft.messageGras ? theme.primary : theme.border,
                            backgroundColor: draft.messageGras
                              ? theme.primarySoft
                              : theme.surfaceMuted,
                          },
                        ]}>
                        <Text
                          style={{
                            color: draft.messageGras ? theme.primary : theme.text,
                            fontFamily: draft.messageGras ? Fonts.bold : Fonts.medium,
                            fontSize: 12.5,
                          }}>
                          Message en gras
                        </Text>
                      </Pressable>
                    </View>

                    <View style={{ gap: 8 }}>
                      <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                        Couleur du prénom
                      </Text>
                      <ColorRow
                        value={draft.couleurNom}
                        onChange={(couleurNom) => setDraft((d) => ({ ...d, couleurNom }))}
                      />
                    </View>

                    <View style={{ gap: 8 }}>
                      <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.bold }]}>
                        Signature (optionnelle)
                      </Text>
                      <TextInput
                        value={draft.signature ?? ''}
                        onChangeText={(text) => setDraft((d) => ({ ...d, signature: text }))}
                        placeholder="Avec amitié, Camille"
                        placeholderTextColor={theme.textTertiary}
                        style={[
                          styles.inputSingle,
                          {
                            backgroundColor: theme.input,
                            borderColor: theme.border,
                            color: theme.text,
                            fontFamily: Fonts.regular,
                          },
                        ]}
                      />
                      <EmojiRow onPick={(e) => insertEmoji('signature', e)} />
                      <ColorRow
                        value={draft.couleurSignature}
                        onChange={(couleurSignature) =>
                          setDraft((d) => ({ ...d, couleurSignature }))
                        }
                      />
                    </View>
                  </View>
                ) : null}
              </View>
            </ScrollView>

            <View
              style={[
                styles.footer,
                {
                  backgroundColor: theme.backgroundElement,
                  borderTopColor: theme.border,
                  paddingBottom: Math.max(insets.bottom, 12),
                },
              ]}>
              <BoutonPrincipal
                label="Enregistrer la carte"
                iconNode={<AppIcon name="check" size={16} color={theme.primaryText} />}
                onPress={() => {
                  onSave(draft);
                  onClose();
                }}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>

      <ModalPaywallCarte
        visible={paywallFond}
        mode="fond"
        onClose={() => setPaywallFond(false)}
        onPayer={async () => {
          acheterFondPerso();
          setPaywallFond(false);
          const uri = await pickImageFromLibrary();
          if (!uri) return;
          ajouterFondPersoUri(uri);
          applyFondPerso(uri);
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  avoid: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    height: '94%',
  },
  sheet: {
    flex: 1,
    minHeight: 0,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  title: { fontSize: 16.5, letterSpacing: -0.3, flexShrink: 1 },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  previewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: 32,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  previewToggleText: { fontSize: 12 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainScroll: {
    flex: 1,
    minHeight: 0,
  },
  mainScrollContent: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  previewBox: {
    width: '100%',
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  panelCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
  },
  footer: {
    paddingHorizontal: Spacing.three,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  label: { fontSize: 13.5, letterSpacing: -0.1 },
  themes: { gap: 8, paddingVertical: 2 },
  themeChip: {
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
    width: 104,
  },
  addChip: {
    justifyContent: 'center',
    minHeight: 98,
  },
  themeThumb: {
    width: 86,
    height: 64,
    borderRadius: Radius.sm,
  },
  stickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stickerChip: {
    width: '31%',
    minWidth: 92,
    flexGrow: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  photoSlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photoSlot: {
    width: '48%',
    aspectRatio: 1.2,
    borderRadius: Radius.md,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  slotImg: { width: '100%', height: '100%' },
  slotEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  slotClear: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.three - 2,
    minHeight: 100,
    fontSize: 14.5,
    lineHeight: 21,
    textAlignVertical: 'top',
  },
  inputSingle: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three - 2,
    paddingVertical: 10,
    fontSize: 14.5,
    minHeight: 44,
  },
  toggleChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorDot: {
    width: 26,
    height: 26,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
  },
  colorDotOn: {
    transform: [{ scale: 1.12 }],
  },
  emojiWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  emojiChip: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 17 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  photoActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  formeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  formeChip: {
    width: '31%',
    minWidth: 90,
    flexGrow: 1,
    alignItems: 'center',
    gap: 5,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  carteFormeChip: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  carteFormeApercu: {
    width: 24,
    height: 32,
    borderWidth: 1.5,
  },
});
