import { Image } from 'expo-image';
import { type ComponentRef, forwardRef, useImperativeHandle, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { AppIcon } from '@/components/ui/app-icon';
import { PhotoMasquee } from '@/components/ui/photo-masquee';
import { StickerTheme } from '@/components/ui/sticker-theme';
import {
  CARTE_FONDS,
  Fonts,
  Radius,
  STICKER_SLOTS,
  resolveCarteRadius,
  resolveCarteStickers,
  type CarteFormeId,
  type CarteThemeId,
  type PhotoFormeId,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { initials } from '@/lib/labels';
import type { CartePersonnalisation } from '@/types/anniversaire';

function layoutMessage(text: string, compact?: boolean) {
  const n = text.length;
  if (n > 360) {
    return {
      fontSize: compact ? 13 : 14.5,
      lineHeight: compact ? 19 : 22,
      photo: compact ? 64 : 84,
    };
  }
  if (n > 220) {
    return {
      fontSize: compact ? 13.5 : 15.5,
      lineHeight: compact ? 20 : 24,
      photo: compact ? 70 : 90,
    };
  }
  return {
    fontSize: compact ? 14 : 16,
    lineHeight: compact ? 21 : 25,
    photo: compact ? 74 : 94,
  };
}

export type CarteCaptureHandle = {
  capture: () => Promise<string | undefined>;
};

type Props = {
  prenom: string;
  nom?: string;
  message: string;
  photoUri?: string;
  personalisation?: CartePersonnalisation;
  onCustomize?: () => void;
  compact?: boolean;
  captureMode?: boolean;
};

export const CarteMessageAnniversaire = forwardRef<CarteCaptureHandle, Props>(
  function CarteMessageAnniversaire(
    { prenom, nom, message, photoUri, personalisation, onCustomize, compact, captureMode },
    ref,
  ) {
    const theme = useTheme();
    const cardRef = useRef<ComponentRef<typeof View>>(null);
    const isPerso =
      personalisation?.theme === 'perso' && Boolean(personalisation?.fondPersoUri);
    const themeId: CarteThemeId = isPerso
      ? 'perso'
      : personalisation?.theme && CARTE_FONDS.some((t) => t.id === personalisation.theme)
        ? personalisation.theme
        : 'fleurie';
    const fond =
      themeId === 'perso'
        ? {
            id: 'perso' as const,
            label: 'Ma photo',
            image: { uri: personalisation!.fondPersoUri! },
            text: '#1C1C1F',
            muted: '#4B4B53',
            accent: '#18181B',
          }
        : (CARTE_FONDS.find((t) => t.id === themeId) ?? CARTE_FONDS[0]);

    const showPhoto = personalisation?.showPhoto !== false;
    const cardPhoto = personalisation?.photoUri || photoUri;
    const hasPhoto = showPhoto && Boolean(cardPhoto);
    const displayMessage = personalisation?.messagePerso?.trim() || message;
    const titre =
      personalisation?.titre === undefined
        ? 'Joyeux anniversaire'
        : personalisation.titre.trim();
    const signature = personalisation?.signature?.trim() ?? '';
    const fullName = `${prenom}${nom ? ` ${nom}` : ''}`.trim();
    const stickers = resolveCarteStickers(themeId, personalisation?.stickers);
    const photoStickers = personalisation?.photoStickers ?? [];
    const photoForme: PhotoFormeId = personalisation?.photoForme ?? 'arrondi';
    const photoStickersForme: PhotoFormeId = personalisation?.photoStickersForme ?? 'arrondi';
    const carteForme: CarteFormeId = personalisation?.carteForme ?? 'rectangulaire';
    const cardRadius = resolveCarteRadius(carteForme);

    useImperativeHandle(ref, () => ({
      capture: async () => {
        try {
          if (!cardRef.current) return undefined;
          return await captureRef(cardRef, {
            format: 'png',
            quality: 1,
            result: 'tmpfile',
          });
        } catch {
          return undefined;
        }
      },
    }));

    const fallback = 'Que cette journée soit remplie de joie et de beaux souvenirs.';
    const body = displayMessage || fallback;
    const layout = layoutMessage(body, compact);
    const photoSize = layout.photo;
    const couleurTitre = personalisation?.couleurTitre || fond.accent;
    const couleurNom = personalisation?.couleurNom || fond.text;
    const couleurMessage = personalisation?.couleurMessage || fond.muted;
    const couleurSignature = personalisation?.couleurSignature || fond.accent;
    const titreGras = personalisation?.titreGras !== false;
    const messageGras = personalisation?.messageGras === true;

    return (
      <View>
        {!captureMode && onCustomize ? (
          <View style={styles.toolbar}>
            <Text style={[styles.toolbarTitle, { color: theme.textSecondary, fontFamily: Fonts.medium }]}>
              Aperçu de la carte
            </Text>
            <Pressable
              onPress={onCustomize}
              style={[
                styles.toolBtn,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}
              hitSlop={8}>
              <AppIcon name="edit" size={13} color={theme.text} />
              <Text style={[styles.toolLabel, { color: theme.text, fontFamily: Fonts.semibold }]}>
                Personnaliser
              </Text>
            </Pressable>
          </View>
        ) : null}

        <View
          ref={cardRef}
          collapsable={false}
          style={[
            styles.shot,
            {
              borderRadius: cardRadius,
              borderColor: theme.border,
            },
          ]}>
          <View
            style={[
              styles.card,
              compact ? styles.cardCompact : styles.cardFixed,
              { borderRadius: cardRadius },
            ]}>
            <Image source={fond.image} style={StyleSheet.absoluteFill} contentFit="cover" />
            <View style={styles.veil} />

            {STICKER_SLOTS.map((slot, index) => {
              const photoUriSlot = photoStickers[index];
              const stickerId = stickers[index];
              if (!photoUriSlot && !stickerId) return null;
              const size = compact ? 34 : 42;
              return (
                <View
                  key={`slot-${index}`}
                  pointerEvents="none"
                  style={[
                    styles.stickerSlot,
                    {
                      left: 'left' in slot ? slot.left : undefined,
                      right: 'right' in slot ? slot.right : undefined,
                      top: 'top' in slot ? slot.top : undefined,
                      bottom: 'bottom' in slot ? slot.bottom : undefined,
                      transform: [{ rotate: `${slot.rotate}deg` }],
                    },
                  ]}>
                  {photoUriSlot ? (
                    <PhotoMasquee
                      uri={photoUriSlot}
                      size={size + 8}
                      forme={photoStickersForme}
                      borderColor="#FFF"
                      borderWidth={2}
                    />
                  ) : stickerId ? (
                    <StickerTheme id={stickerId} size={size} />
                  ) : null}
                </View>
              );
            })}

            <View style={[styles.content, compact && styles.contentCompact]}>
              {titre ? (
                <Text
                  style={[
                    styles.title,
                    {
                      color: couleurTitre,
                      fontFamily: titreGras ? Fonts.bold : Fonts.medium,
                    },
                  ]}>
                  {titre}
                </Text>
              ) : null}

              {hasPhoto ? (
                <View style={styles.photoStage}>
                  <PhotoMasquee
                    uri={cardPhoto!}
                    size={photoSize}
                    forme={photoForme}
                    borderColor={fond.accent}
                    borderWidth={2}
                  />
                </View>
              ) : (
                <View
                  style={[
                    styles.monogramTile,
                    {
                      width: compact ? 52 : 64,
                      height: compact ? 52 : 64,
                      borderColor: `${fond.text}28`,
                      backgroundColor: 'rgba(255,255,255,0.75)',
                    },
                  ]}>
                  <Text
                    style={{
                      color: fond.text,
                      fontFamily: Fonts.bold,
                      fontSize: compact ? 18 : 22,
                    }}>
                    {initials(prenom, nom ?? '') || prenom.slice(0, 2).toUpperCase()}
                  </Text>
                </View>
              )}

              {fullName ? (
                <Text style={[styles.name, { color: couleurNom, fontFamily: Fonts.bold }]}>
                  {fullName}
                </Text>
              ) : null}

              <Text
                style={[
                  styles.message,
                  {
                    color: couleurMessage,
                    fontSize: layout.fontSize,
                    lineHeight: layout.lineHeight,
                    fontFamily: messageGras ? Fonts.semibold : Fonts.regular,
                  },
                ]}>
                {body}
              </Text>

              {signature ? (
                <Text
                  style={[
                    styles.signature,
                    { color: couleurSignature, fontFamily: Fonts.medium },
                  ]}>
                  — {signature}
                </Text>
              ) : null}
            </View>
          </View>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  toolbarTitle: {
    fontSize: 13,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  toolLabel: { fontSize: 12.5 },
  shot: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  card: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#FAF9F7',
  },
  cardFixed: {
    minHeight: 380,
  },
  cardCompact: {
    minHeight: 196,
  },
  veil: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 34,
    paddingVertical: 36,
    gap: 13,
    zIndex: 3,
  },
  contentCompact: {
    paddingHorizontal: 18,
    paddingVertical: 20,
    gap: 8,
  },
  title: {
    fontSize: 16,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  photoStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  monogramTile: {
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 24,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    alignSelf: 'stretch',
    paddingHorizontal: 4,
  },
  signature: {
    fontSize: 13.5,
    textAlign: 'center',
    marginTop: 4,
  },
  stickerSlot: {
    position: 'absolute',
    zIndex: 4,
  },
});
